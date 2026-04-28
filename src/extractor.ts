export interface PostData {
  postId: string;
  domNode: HTMLElement;
}

export interface ExtractedPost {
  postId: string;
  text: string;
  images: string[];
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

export const extractText = (domNode: HTMLElement | null): string => {
  if (!domNode) return '';

  const selectors = [
    '.feed-shared-update-v2__description',
    '.feed-shared-text',
    '.feed-shared-update-v2__original-update-text-container',
    '[data-test-id="feed-shared-update-v2__commentary"]',
    '.update-components-text',
    '.feed-shared-inline-text'
  ];

  for (const selector of selectors) {
    const element = domNode.querySelector(selector);
    if (element) {
      return element.textContent?.trim() || '';
    }
  }

  const paragraphs = domNode.querySelectorAll('p');
  if (paragraphs.length > 0) {
    return Array.from(paragraphs)
      .map(p => p.textContent?.trim())
      .filter((t): t is string => !!t)
      .join(' ');
  }

  return domNode.textContent?.trim() || '';
};

export const extractImages = (domNode: HTMLElement | null): string[] => {
  if (!domNode) return [];

  const images: string[] = [];
  const imgElements = domNode.querySelectorAll('img');

  imgElements.forEach(img => {
    const src = (img as HTMLImageElement).src || img.dataset.src;
    if (src && !src.includes('data:image') && !src.includes('sp-default')) {
      images.push(src);
    }
  });

  const figures = domNode.querySelectorAll('figure img');
  figures.forEach(img => {
    const src = (img as HTMLImageElement).src || (img as any).dataset?.src;
    if (src && !src.includes('data:image') && !src.includes('sp-default')) {
      images.push(src);
    }
  });

  const backgrounds = domNode.querySelectorAll('*');
  backgrounds.forEach(el => {
    const style = window.getComputedStyle(el);
    const bgImage = style.backgroundImage;
    if (bgImage && bgImage !== 'none' && !bgImage.includes('data:image')) {
      const match = bgImage.match(/url\["?([^"')]+)"?\]/);
      if (match && match[1]) {
        images.push(match[1]);
      }
    }
  });

  return [...new Set(images)];
};

export const detectPostContainers = (): PostData[] => {
  //TODO: controlar este parametro para que no sea tan restrictivo
  const selectors = [
    '[role="listitem"]',
  ];

  console.log('[JobDetector] Detecting post containers...');
  const posts: PostData[] = [];
  const seenIds = new Set<string>();

  for (const selector of selectors) {
    const elements = document.querySelectorAll(selector);
    console.log(`[JobDetector] Found ${elements.length} elements with selector: ${selector}`);
    elements.forEach(el => {
      const postId = extractPostId(el as HTMLElement);
      if (postId && !seenIds.has(postId)) {
        seenIds.add(postId);
        posts.push({
          postId,
          domNode: el as HTMLElement
        });
      }
    });
  }

  return posts;
};