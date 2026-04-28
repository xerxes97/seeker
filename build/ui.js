"use strict";
(() => {
  // src/ui.ts
  var uiOverlays = {};
  var escapeHtml = (text) => {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  };
  var createOverlay = (postId, data) => {
    var _a, _b;
    const overlay = document.createElement("div");
    overlay.className = "job-detector-overlay";
    overlay.dataset.postId = postId;
    const position = ((_a = data.data) == null ? void 0 : _a.position) || "Unknown Position";
    const company = ((_b = data.data) == null ? void 0 : _b.company) || "Unknown Company";
    const score = Math.round((data.score || data.confidence || 0) * 100);
    const missingSkills = data.missingSkills || [];
    const skillsHtml = missingSkills.length > 0 ? `<div class="job-detector-missing">Missing: ${missingSkills.slice(0, 3).join(", ")}</div>` : "";
    overlay.innerHTML = `
    <div class="job-detector-collapsed">
      <span class="job-detector-icon">\u{1F4BC}</span>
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
    const expandBtn = overlay.querySelector(".job-detector-expand-btn");
    if (expandBtn) {
      expandBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        overlay.classList.toggle("job-detector-expanded");
        if (expandBtn.textContent === "!") {
          expandBtn.textContent = "\u25B2";
        } else {
          expandBtn.textContent = "!";
        }
      });
    }
    return overlay;
  };
  var showOverlay = (postId, domNode, data) => {
    if (uiOverlays[postId]) {
      return;
    }
    const overlay = createOverlay(postId, data);
    domNode.appendChild(overlay);
    uiOverlays[postId] = overlay;
    setTimeout(() => {
      overlay.classList.add("job-detector-visible");
    }, 50);
  };
  var hideOverlay = (postId) => {
    const overlay = uiOverlays[postId];
    if (overlay) {
      overlay.remove();
      delete uiOverlays[postId];
    }
  };
  var highlightPost = (domNode) => {
    domNode.classList.add("job-detector-highlighted");
  };
  var removeHighlight = (domNode) => {
    domNode.classList.remove("job-detector-highlighted");
  };
  var clearAllOverlays = () => {
    Object.values(uiOverlays).forEach((overlay) => {
      overlay.remove();
    });
    Object.keys(uiOverlays).forEach((key) => {
      delete uiOverlays[key];
    });
    document.querySelectorAll(".job-detector-highlighted").forEach((el) => {
      el.classList.remove("job-detector-highlighted");
    });
  };
})();
