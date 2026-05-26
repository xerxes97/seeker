import { detectPostContainers, extractText, extractImages } from './extractor';
import { filterPosts } from './filter';
import type { CreatePostDto, JobExtractionResult } from './interfaces';
import { showOverlay, highlightJobPost, highlightNonJobPost, highlightPendingPost, removeHighlight, clearAllOverlays } from './ui';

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

const processedPosts = new Set<string>();
const pendingPosts = new Set<string>();
const observerCallbacks: MutationObserver[] = [];
const postBatch: { postId: string; domNode: HTMLElement; data: CreatePostDto }[] = [];

let debounceTimer: ReturnType<typeof setTimeout> | null = null;
let batchTimer: ReturnType<typeof setTimeout> | null = null;
let isInitialized = false;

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
    if (processedPosts.has(postId) || pendingPosts.has(postId)) {
      return;
    }

    const text = extractText(domNode);
    if (!text || text.length < 20) {
      return;
    }

    if (!filterPosts(text)) {
      return;
    }

    const images: string[] = [];
    const postData: CreatePostDto = { postId, text, images };

    postBatch.push({ postId, domNode, data: postData });
    pendingPosts.add(postId);
    highlightPendingPost(domNode);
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
  console.log('[JobDetector] Sending batch to API:', postsData);

  const results = await sendPosts(postsData);

  if (!results) {
    console.error('[JobDetector] API request failed');
    batchToSend.forEach(({ postId, domNode }) => {
      removeHighlight(domNode);
      pendingPosts.delete(postId);
    });
    return;
  }

  const resultMap = new Map<string, JobExtractionResult>();
  results.forEach(result => {
    resultMap.set(result.postId, result);
  });

  batchToSend.forEach(({ postId, domNode }) => {
    const result = resultMap.get(postId);

    if (result) {
      removeHighlight(domNode);

      if (result.is_job === true) {
        highlightJobPost(domNode);
        showOverlay(postId, domNode, result);
        console.log('[JobDetector] Job detected:', postId, result.position);
      } else {
        console.log('[JobDetector] Not a job:', postId);
      }

      chrome.runtime.sendMessage({
        type: 'POST_RESULT',
        result: {
          postId: result.postId,
          is_job: result.is_job,
          position: result.position,
          score: result.score
        }
      });
    }

    processedPosts.add(postId);
    pendingPosts.delete(postId);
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
    processedPosts.clear();
    pendingPosts.clear();
    postBatch.length = 0;
    clearAllOverlays();
    scanPosts();
  });
};

const sendPosts = (posts: CreatePostDto[]): Promise<JobExtractionResult[]> => {
  return new Promise((resolve, reject) => {
    chrome.runtime.sendMessage(
      { type: 'SEND_POSTS', posts },
      (response) => {
        if (chrome.runtime.lastError) {
          reject(new Error(chrome.runtime.lastError.message));
          return;
        }
        if (response?.success) {
          resolve(response.data);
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
  processedPosts.clear();
  pendingPosts.clear();
  postBatch.length = 0;
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

window.addEventListener('beforeunload', cleanup);

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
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