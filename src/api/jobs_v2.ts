import FetchClient from './fetchClient';
import type { ExtractedPost } from '../extractor_v2';

const api = new FetchClient('posts', 'v2');

export const sendPost = async (posts: ExtractedPost[]): Promise<void> => {
  await api.post(undefined, { posts });
};
