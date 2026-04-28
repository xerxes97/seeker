import type { ApiResponse } from './api';

interface OverlayMap {
  [postId: string]: HTMLElement;
}

const uiOverlays: OverlayMap = {};

const escapeHtml = (text: string): string => {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
};

export const createOverlay = (postId: string, data: ApiResponse): HTMLElement => {
  const overlay = document.createElement('div');
  overlay.className = 'job-detector-overlay';
  overlay.dataset.postId = postId;

  const position = data.data?.position || 'Unknown Position';
  const company = data.data?.company || 'Unknown Company';
  const score = Math.round((data.score || data.confidence || 0) * 100);
  const missingSkills = data.missingSkills || [];

  const skillsHtml = missingSkills.length > 0
    ? `<div class="job-detector-missing">Missing: ${missingSkills.slice(0, 3).join(', ')}</div>`
    : '';

  overlay.innerHTML = `
    <div class="job-detector-collapsed">
      <span class="job-detector-icon">💼</span>
      <span class="job-detector-badge">JOB MATCH</span>
      <span class="job-detector-score-text">${score}%</span>
      <span class="job-detector-expand-btn">!</span>
    </div>
    <div class="job-detector-expanded-content">
      <div class="job-detector-title">${escapeHtml(position)}</div>
      <div class="job-detector-company">@ ${escapeHtml(company)}</div>
      <div class="job-detector-score">
        <div class="job-detector-score-bar">
          <div class="job-detector-score-fill" style="width: ${score}%"></div>
        </div>
      </div>
      ${skillsHtml}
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

export const showOverlay = (postId: string, domNode: HTMLElement, data: ApiResponse): void => {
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

export const highlightPost = (domNode: HTMLElement): void => {
  domNode.classList.add('job-detector-highlighted');
};

export const removeHighlight = (domNode: HTMLElement): void => {
  domNode.classList.remove('job-detector-highlighted');
};

export const clearAllOverlays = (): void => {
  Object.values(uiOverlays).forEach(overlay => {
    overlay.remove();
  });

  Object.keys(uiOverlays).forEach(key => {
    delete uiOverlays[key];
  });

  document.querySelectorAll('.job-detector-highlighted').forEach(el => {
    el.classList.remove('job-detector-highlighted');
  });
};