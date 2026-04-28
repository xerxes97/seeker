import { detectPostContainers, extractText, extractImages } from './extractor';
import { filterPosts, extractKeywords } from './filter';
import { sendPostToAPI, type ApiResponse, type ApiPostPayload } from './api';
import { showOverlay, highlightPost, clearAllOverlays } from './ui';

interface Config {
  debounceDelay: number;
  scanInterval: number;
  retryDelay: number;
}

const CONFIG: Config = {
  debounceDelay: 500,
  scanInterval: 3000,
  retryDelay: 5000
};

const processedPosts = new Set<string>();
const pendingPosts = new Set<string>();
const observerCallbacks: MutationObserver[] = [];

let debounceTimer: ReturnType<typeof setTimeout> | null = null;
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
      console.log('[JobDetector] Already processed:', postId);
      return;
    }

    const text = extractText(domNode);
    if (!text || text.length < 20) {
      return;
    }

    if (!filterPosts(text)) {
      return;
    }

    const keywords = extractKeywords(text);
    console.log('[JobDetector] Keywords found:', keywords);

    processPost(postId, domNode, text, keywords);
  });
};

const processPost = async (postId: string, domNode: HTMLElement, text: string, keywords: string[]): Promise<void> => {
  pendingPosts.add(postId);

  // const images = extractImages(domNode);
  // TODO: Implement image extraction - retrieve all the images like the profile pictures
  const images: string[] = [];
  const postData: ApiPostPayload = { postId, text, images };
  console.log('[JobDetector] Sending to API:', postData);

  const result = await sendPostToAPI(postData);

  if (result?.isJobOffer) {
    processedPosts.add(postId);
    highlightPost(domNode);
    showOverlay(postId, domNode, result);
    console.log('[JobDetector] Job offer detected:', postId, result.data?.position);
  } else {
    processedPosts.add(postId);
  }
    const mockResult: ApiResponse = {
      isJobOffer: true,
      confidence: 0.8,
      score: 0.75,
      data: {
        position: 'Detected Position',
        company: 'Company',
        location: 'Remote',
        skills: []
      },
      missingSkills: ['Skills to acquire']
    };

    processedPosts.add(postId);
    highlightPost(domNode);
    showOverlay(postId, domNode, mockResult);
    console.log('[JobDetector] Local mode - job detected:', postId);

  pendingPosts.delete(postId);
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
    clearAllOverlays();
    scanPosts();
  });
};

const cleanup = (): void => {
  observerCallbacks.forEach(cb => cb.disconnect());
  observerCallbacks.length = 0;
  clearAllOverlays();
  processedPosts.clear();
  pendingPosts.clear();
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

window.addEventListener('beforeunload', cleanup);