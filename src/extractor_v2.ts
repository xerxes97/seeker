import { filterPosts } from './filter';
import { highlightPendingPost } from './ui';

const processedPosts = new Set<string>();
const pendingPosts = new Set<string>();

export interface PostData {
  postId: string;
  domNode: HTMLElement;
  text: string;
  images: string[];
}

export interface ExtractedPost {
  postId: string;
  author: string | null;
  authorProfile: string | null;
  content: string | null;
  images: string[];
  publishedAt: string | null;
}

export const extractPostId = (domNode: HTMLElement | null): string | null => {
  if (!domNode) return null;

  const dataAttribute = domNode.getAttribute('componentkey');
  if (dataAttribute) return `linkedin-${dataAttribute}`;

  const feedUpdate = domNode.querySelector('[data-id]');
  if (feedUpdate) return `linkedin-${feedUpdate.getAttribute('data-id')}`;

  const link = domNode.querySelector('a[href*="/feed/update/"]');
  if (link) {
    const href = link.getAttribute('href') || '';
    const match = href.match(/urn:li:activity:(\w+)/) || href.match(/(\w{21})/);
    if (match) return match[1];
  }

  return `post-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

export const detectPostContainers = (): PostData[] => {
  const selectors = ['[role="listitem"]'];

  console.log('[JobDetector] Detecting post containers...');
  const posts: PostData[] = [];
  const seenIds = new Set<string>();
  debugger;

  for (const selector of selectors) {
    const elements = document.querySelectorAll(selector);
    console.log(`[JobDetector] Found ${elements.length} elements with selector: ${selector}`);
    elements.forEach(el => {
      console.log('[JobDetector] Element:', el);

      const postId = extractPostId(el as HTMLElement);
      if (!postId || seenIds.has(postId)) return;
      seenIds.add(postId);

      if (processedPosts.has(postId) || pendingPosts.has(postId)) return;

      const domNode = el as HTMLElement;
      const text = extractContent(domNode) ?? domNode.textContent?.trim() ?? '';
      if (!text || text.length < 20) return;
      if (!filterPosts(text)) return;

      pendingPosts.add(postId);
      highlightPendingPost(domNode);

      posts.push({
        postId,
        domNode,
        text,
        images: extractImages(domNode)
      });
    });
  }

  return posts;
};

export const markPostProcessed = (postId: string): void => {
  processedPosts.add(postId);
};

export const removePendingPost = (postId: string): void => {
  pendingPosts.delete(postId);
};

export const clearProcessedState = (): void => {
  processedPosts.clear();
  pendingPosts.clear();
};

export const extractFullPost = (domNode: HTMLElement): ExtractedPost => ({
  postId: extractPostId(domNode) ?? `post-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
  author: extractAuthor(domNode),
  authorProfile: extractAuthorProfile(domNode),
  content: extractContent(domNode),
  images: extractImages(domNode),
  publishedAt: extractPublishedAt(domNode),
});

export const extractAuthor = (domNode: HTMLElement | null): string | null => {
  if (!domNode) return null;

  const span = domNode.querySelector('a[href*="/in/"] span');
  return span?.textContent?.trim() ?? null;
};

export const extractAuthorProfile = (domNode: HTMLElement | null): string | null => {
  if (!domNode) return null;

  const link = domNode.querySelector<HTMLAnchorElement>('a[href*="/in/"]');
  return link?.href ?? null;
};

export const extractContent = (domNode: HTMLElement | null): string | null => {
  if (!domNode) return null;

  const el = domNode.querySelector('[data-testid="expandable-text-box"]');
  return el?.textContent?.replace(/\s*…\s*más$/i, '')?.trim() ?? null;
};

export const extractImages = (domNode: HTMLElement | null): string[] => {
  if (!domNode) return [];

  const imgs = domNode.querySelectorAll<HTMLImageElement>('img[alt="Ver imagen"]');
  return Array.from(imgs).map(img => img.src);
};

export const extractPublishedAt = (domNode: HTMLElement | null): string | null => {
  if (!domNode) return null;

  const span = [...domNode.querySelectorAll('p span')].find(span =>
    /\d+\s*(s|min|h|d|sem|mes|a)/i.test(span.textContent ?? '')
  );

  return span?.textContent?.split('•')[0]?.trim() ?? null;
};
