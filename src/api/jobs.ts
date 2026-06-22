import FetchClient from './fetchClient';
import type { CreatePostDto, JobExtractionResult } from '../interfaces';
import { SessionStore } from '../utils/storage';

const api = new FetchClient('posts');

interface JobState {
  pendingCount: number;
  foundCount: number;
  results: JobExtractionResult[];
}

const store = new SessionStore<JobState>('jobDetectorState', {
  pendingCount: 0,
  foundCount: 0,
  results: [],
});

function updateBadge(): void {
  const { pendingCount, foundCount } = store.data;
  if (pendingCount > 0) {
    chrome.action.setBadgeText({ text: String(pendingCount) });
    chrome.action.setBadgeBackgroundColor({ color: '#f59e0b' });
  } else if (foundCount > 0) {
    chrome.action.setBadgeText({ text: String(foundCount) });
    chrome.action.setBadgeBackgroundColor({ color: '#10b981' });
  } else {
    chrome.action.setBadgeText({ text: '' });
  }
}

store.onReady(updateBadge);

function broadcastToPopup(message: any): void {
  chrome.runtime.sendMessage(message).catch(() => {});
}

export const sendPosts = async (posts: CreatePostDto[]): Promise<JobExtractionResult[]> => {
  await store.awaitReady();

  store.update((draft) => {
    if (draft.pendingCount === 0) {
      draft.foundCount = 0;
    }
    draft.pendingCount += posts.length;
  });

  updateBadge();
  broadcastToPopup({ type: 'POSTS_PENDING', count: store.data.pendingCount });

  const data = await api.post<{ results?: JobExtractionResult[] }>(undefined, { posts });
  const dataResults = data.results || (data as unknown as JobExtractionResult[]);
  return dataResults;
};

export const handlePostResult = (result: JobExtractionResult): void => {
  store.update((draft) => {
    draft.pendingCount = Math.max(0, draft.pendingCount - 1);
    draft.results.push(result);
    if (result.is_job) {
      draft.foundCount += 1;
    }
  });

  updateBadge();
  broadcastToPopup({ type: 'POST_RESULT', result });
  broadcastToPopup({ type: 'POSTS_PENDING', count: store.data.pendingCount });
};

export const getState = async (): Promise<{ pendingCount: number; results: JobExtractionResult[] }> => {
  await store.awaitReady();
  return { pendingCount: store.data.pendingCount, results: [...store.data.results] };
};

export const resetState = (): void => {
  store.reset({ pendingCount: 0, foundCount: 0, results: [] });
  updateBadge();
  broadcastToPopup({ type: 'POSTS_PENDING', count: 0 });
};
