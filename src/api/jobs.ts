import FetchClient from './fetchClient';
import type { CreatePostDto, JobExtractionResult } from '../interfaces';

const api = new FetchClient('posts');

let pendingCount = 0;
const results: JobExtractionResult[] = [];

function broadcastToPopup(message: any): void {
  chrome.runtime.sendMessage(message).catch(() => {});
}

export const sendPosts = async (posts: CreatePostDto[]): Promise<JobExtractionResult[]> => {
  pendingCount += posts.length;
  broadcastToPopup({ type: 'POSTS_PENDING', count: pendingCount });

  const data = await api.post<{ results?: JobExtractionResult[] }>(undefined, { posts });
  const dataResults = data.results || (data as unknown as JobExtractionResult[]);
  return dataResults;
};

export const handlePostResult = (result: JobExtractionResult): void => {
  pendingCount = Math.max(0, pendingCount - 1);
  results.push(result);
  broadcastToPopup({ type: 'POST_RESULT', result });
  broadcastToPopup({ type: 'POSTS_PENDING', count: pendingCount });
};

export const getState = (): { pendingCount: number; results: JobExtractionResult[] } => {
  return { pendingCount, results: [...results] };
};
