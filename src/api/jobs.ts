import FetchClient from './fetchClient';
import type { CreatePostDto, JobExtractionResult } from '../interfaces';

const api = new FetchClient('posts');

let pendingCount = 0;
let foundCount = 0;
const results: JobExtractionResult[] = [];

function updateBadge(): void {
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

function broadcastToPopup(message: any): void {
  chrome.runtime.sendMessage(message).catch(() => {});
}

export const sendPosts = async (posts: CreatePostDto[]): Promise<JobExtractionResult[]> => {
  if (pendingCount === 0) {
    foundCount = 0;
  }
  pendingCount += posts.length;
  updateBadge();
  broadcastToPopup({ type: 'POSTS_PENDING', count: pendingCount });

  const data = await api.post<{ results?: JobExtractionResult[] }>(undefined, { posts });
  const dataResults = data.results || (data as unknown as JobExtractionResult[]);
  return dataResults;
};

export const handlePostResult = (result: JobExtractionResult): void => {
  pendingCount = Math.max(0, pendingCount - 1);
  results.push(result);
  if (result.is_job) {
    foundCount += 1;
  }
  updateBadge();
  broadcastToPopup({ type: 'POST_RESULT', result });
  broadcastToPopup({ type: 'POSTS_PENDING', count: pendingCount });
};

export const getState = (): { pendingCount: number; results: JobExtractionResult[] } => {
  return { pendingCount, results: [...results] };
};
