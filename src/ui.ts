import type { JobExtractionResult } from './interfaces';

interface OverlayMap {
  [postId: string]: HTMLElement;
}

const uiOverlays: OverlayMap = {};

const escapeHtml = (text: string): string => {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
};

export const createOverlay = (postId: string, data: JobExtractionResult): HTMLElement => {
  const overlay = document.createElement('div');
  overlay.className = 'job-detector-overlay';
  overlay.dataset.postId = postId;

  const position = data.position || 'Unknown Position';
  const company = data.company || 'Unknown Company';
  const location = data.location || '';
  const modality = data.modality || '';
  const technologies = data.technologies || [];

  // Score quemado - se integrará con la API más adelante
  const score = 75;

  const techHtml = technologies.length > 0
    ? `<div class="job-detector-tech">${technologies.slice(0, 5).join(', ')}</div>`
    : '';

  const locationHtml = location ? `<div class="job-detector-location">📍 ${escapeHtml(location)}</div>` : '';
  const modalityHtml = modality ? `<div class="job-detector-modality">${escapeHtml(modality)}</div>` : '';

  overlay.innerHTML = `
    <div class="job-detector-collapsed">
      <span class="job-detector-icon">💼</span>
      <span class="job-detector-badge">JOB</span>
      <span class="job-detector-score-text">${score}%</span>
      <span class="job-detector-expand-btn">!</span>
    </div>
    <div class="job-detector-expanded-content">
      <div class="job-detector-title">${escapeHtml(position)}</div>
      <div class="job-detector-company">@ ${escapeHtml(company)}</div>
      ${locationHtml}
      ${modalityHtml}
      <div class="job-detector-score">
        <div class="job-detector-score-bar">
          <div class="job-detector-score-fill" style="width: ${score}%"></div>
        </div>
      </div>
      ${techHtml}
    </div>
  `;

  const expandBtn = overlay.querySelector('.job-detector-expand-btn');
  if (expandBtn) {
    expandBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      overlay.classList.toggle('job-detector-expanded');
      if (expandBtn.textContent === '!') {
        expandBtn.textContent = '▲';
      } else {
        expandBtn.textContent = '!';
      }
    });
  }

  return overlay;
};

export const showOverlay = (postId: string, domNode: HTMLElement, data: JobExtractionResult): void => {
  if (uiOverlays[postId]) {
    return;
  }

  const overlay = createOverlay(postId, data);
  domNode.appendChild(overlay);
  uiOverlays[postId] = overlay;

  setTimeout(() => {
    overlay.classList.add('job-detector-visible');
  }, 50);
};

export const hideOverlay = (postId: string): void => {
  const overlay = uiOverlays[postId];
  if (overlay) {
    overlay.remove();
    delete uiOverlays[postId];
  }
};

export const highlightJobPost = (domNode: HTMLElement): void => {
  domNode.classList.add('job-detector-highlighted');
};

export const highlightNonJobPost = (domNode: HTMLElement): void => {
  domNode.classList.add('job-detector-highlighted-red');
};

export const highlightPendingPost = (domNode: HTMLElement): void => {
  domNode.classList.add('job-detector-highlighted-orange');
};

export const removeHighlight = (domNode: HTMLElement): void => {
  domNode.classList.remove('job-detector-highlighted', 'job-detector-highlighted-red', 'job-detector-highlighted-orange');
};

export const clearAllOverlays = (): void => {
  Object.values(uiOverlays).forEach(overlay => {
    overlay.remove();
  });

  Object.keys(uiOverlays).forEach(key => {
    delete uiOverlays[key];
  });

  document.querySelectorAll('.job-detector-highlighted, .job-detector-highlighted-red, .job-detector-highlighted-orange').forEach(el => {
    el.classList.remove('job-detector-highlighted', 'job-detector-highlighted-red', 'job-detector-highlighted-orange');
  });
};