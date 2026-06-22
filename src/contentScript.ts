import { extractText, extractPostId } from './extractor';
import { detectPostContainers, extractFullPost, markPostProcessed, removePendingPost, clearProcessedState } from './extractor_v2';
import type { ExtractedPost } from './extractor_v2';
import { removeHighlight, clearAllOverlays } from './ui';

interface Config {
  debounceDelay: number;
  scanInterval: number;
  batchDelay: number;
}

const CONFIG: Config = {
  debounceDelay: 500,
  scanInterval: 3000,
  batchDelay: 1000
};

const observerCallbacks: MutationObserver[] = [];
const postBatch: { postId: string; domNode: HTMLElement; data: ExtractedPost }[] = [];

let debounceTimer: ReturnType<typeof setTimeout> | null = null;
let batchTimer: ReturnType<typeof setTimeout> | null = null;
let isInitialized = false;
let contextPostElement: HTMLElement | null = null;

const init = async (): Promise<void> => {
  if (isInitialized) return;
  isInitialized = true;

  console.log('[JobDetector] Initializing...');

  scanPosts();

  setupMutationObserver();

  setInterval(() => {
    scanPosts();
  }, CONFIG.scanInterval);
};

const scanPosts = (): void => {
  const posts = detectPostContainers();
  console.log('[JobDetector] Found posts:', posts.length);

  posts.forEach(({ postId, domNode }) => {
    const postData = extractFullPost(domNode);
    postBatch.push({ postId, domNode, data: postData });
  });

  if (postBatch.length > 0) {
    scheduleBatchSend();
  }
};

const scheduleBatchSend = (): void => {
  if (batchTimer) {
    clearTimeout(batchTimer);
  }

  batchTimer = setTimeout(() => {
    sendBatchToAPI();
  }, CONFIG.batchDelay);
};

const sendBatchToAPI = async (): Promise<void> => {
  if (postBatch.length === 0) return;

  const batchToSend = [...postBatch];
  postBatch.length = 0;

  const postsData = batchToSend.map(item => item.data);
  console.log('[JobDetector] Sending batch to API v2:', postsData);

  try {
    await sendPosts(postsData);
  } catch {
    console.error('[JobDetector] API request failed');
    batchToSend.forEach(({ postId, domNode }) => {
      removeHighlight(domNode);
      removePendingPost(postId);
    });
    return;
  }

  batchToSend.forEach(({ postId, domNode }) => {
    markPostProcessed(postId);
    removePendingPost(postId);
    removeHighlight(domNode);
  });
};

const setupMutationObserver = (): void => {
  const observer = new MutationObserver((mutations) => {
    const hasRelevantChanges = mutations.some(mutation => {
      return mutation.addedNodes.length > 0 ||
        mutation.type === 'attributes';
    });

    if (!hasRelevantChanges) return;

    if (debounceTimer) {
      clearTimeout(debounceTimer);
    }
    debounceTimer = setTimeout(() => {
      scanPosts();
    }, CONFIG.debounceDelay);
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true
  });

  observerCallbacks.push(observer);

  globalThis.addEventListener('job-detector-reset', () => {
    clearProcessedState();
    postBatch.length = 0;
    clearAllOverlays();
    scanPosts();
  });
};

const sendPosts = (posts: ExtractedPost[]): Promise<void> => {
  return new Promise((resolve, reject) => {
    chrome.runtime.sendMessage(
      { type: 'SEND_POST_V2', posts },
      (response) => {
        if (chrome.runtime.lastError) {
          reject(new Error(chrome.runtime.lastError.message));
          return;
        }
        if (response?.success) {
          resolve();
          console.log("Response received:", response);
        } else {
          console.log("Response failed:", response);
          reject(new Error(response?.error || 'Unknown error'));
        }
      }
    );
  });
};

const cleanup = (): void => {
  observerCallbacks.forEach(cb => cb.disconnect());
  observerCallbacks.length = 0;
  clearAllOverlays();
  clearProcessedState();
  postBatch.length = 0;
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

window.addEventListener('beforeunload', cleanup);

document.addEventListener('contextmenu', (e) => {
  contextPostElement = (e.target as HTMLElement).closest('[role="listitem"]');
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'REEVALUATE') {
    const post = contextPostElement;
    contextPostElement = null;

    if (!post) {
      console.log('[REEVALUATE] No post found');
      return;
    }

    const postId = extractPostId(post);
    const text = extractText(post);

    chrome.runtime.sendMessage({
      type: 'REEVALUATE_POST',
      post: { postId, text },
    });
  }

  if (message.type === 'SCROLL_TO_POST') {
    const { postId } = message;
    const postElement = document.querySelector(`[data-post-id="${postId}"], [id*="${postId}"]`);

    if (postElement) {
      postElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
      (postElement as HTMLElement).style.outline = '3px solid #4f46e5';
      setTimeout(() => {
        (postElement as HTMLElement).style.outline = '';
      }, 2000);
    }
  }
});