"use strict";
(() => {
  // src/extractor.ts
  var extractPostId = (domNode) => {
    if (!domNode)
      return null;
    const dataAttribute = domNode.getAttribute("componentkey");
    if (dataAttribute)
      return `linkedin-${dataAttribute}`;
    const feedUpdate = domNode.querySelector("[data-id]");
    if (feedUpdate)
      return `linkedin-${feedUpdate.getAttribute("data-id")}`;
    const link = domNode.querySelector('a[href*="/feed/update/"]');
    if (link) {
      const href = link.getAttribute("href") || "";
      const match = href.match(/urn:li:activity:(\w+)/) || href.match(/(\w{21})/);
      if (match)
        return match[1];
    }
    return `post-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  };
  var extractText = (domNode) => {
    var _a, _b;
    if (!domNode)
      return "";
    const selectors = [
      ".feed-shared-update-v2__description",
      ".feed-shared-text",
      ".feed-shared-update-v2__original-update-text-container",
      '[data-test-id="feed-shared-update-v2__commentary"]',
      ".update-components-text",
      ".feed-shared-inline-text"
    ];
    for (const selector of selectors) {
      const element = domNode.querySelector(selector);
      if (element) {
        return ((_a = element.textContent) == null ? void 0 : _a.trim()) || "";
      }
    }
    const paragraphs = domNode.querySelectorAll("p");
    if (paragraphs.length > 0) {
      return Array.from(paragraphs).map((p) => {
        var _a2;
        return (_a2 = p.textContent) == null ? void 0 : _a2.trim();
      }).filter((t) => !!t).join(" ");
    }
    return ((_b = domNode.textContent) == null ? void 0 : _b.trim()) || "";
  };
  var extractImages = (domNode) => {
    if (!domNode)
      return [];
    const images = [];
    const imgElements = domNode.querySelectorAll("img");
    imgElements.forEach((img) => {
      const src = img.src || img.dataset.src;
      if (src && !src.includes("data:image") && !src.includes("sp-default")) {
        images.push(src);
      }
    });
    const figures = domNode.querySelectorAll("figure img");
    figures.forEach((img) => {
      var _a;
      const src = img.src || ((_a = img.dataset) == null ? void 0 : _a.src);
      if (src && !src.includes("data:image") && !src.includes("sp-default")) {
        images.push(src);
      }
    });
    const backgrounds = domNode.querySelectorAll("*");
    backgrounds.forEach((el) => {
      const style = window.getComputedStyle(el);
      const bgImage = style.backgroundImage;
      if (bgImage && bgImage !== "none" && !bgImage.includes("data:image")) {
        const match = bgImage.match(/url\["?([^"')]+)"?\]/);
        if (match && match[1]) {
          images.push(match[1]);
        }
      }
    });
    return [...new Set(images)];
  };
  var detectPostContainers = () => {
    const selectors = [
      '[role="listitem"]'
    ];
    console.log("[JobDetector] Detecting post containers...");
    const posts = [];
    const seenIds = /* @__PURE__ */ new Set();
    for (const selector of selectors) {
      const elements = document.querySelectorAll(selector);
      console.log(`[JobDetector] Found ${elements.length} elements with selector: ${selector}`);
      elements.forEach((el) => {
        const postId = extractPostId(el);
        if (postId && !seenIds.has(postId)) {
          seenIds.add(postId);
          posts.push({
            postId,
            domNode: el
          });
        }
      });
    }
    return posts;
  };

  // src/filter.ts
  var KEYWORDS = [
    "hiring",
    "job",
    "vacancy",
    "we are looking",
    "opening",
    "job opportunity",
    "join our team",
    "we're hiring",
    "career opportunity",
    "remote work",
    "full-time",
    "part-time",
    "empleo",
    "vacante",
    "buscamos",
    "contratando",
    "b\xFAsqueda"
  ];
  var filterPosts = (text) => {
    const lowerText = text.toLowerCase();
    return KEYWORDS.some((keyword) => lowerText.includes(keyword.toLowerCase()));
  };
  var extractKeywords = (text) => {
    const lowerText = text.toLowerCase();
    return KEYWORDS.filter((keyword) => lowerText.includes(keyword.toLowerCase()));
  };

  // src/api.ts
  var sendPostToAPI = async (postData) => {
    try {
      console.log({
        postId: postData.postId,
        text: postData.text,
        images: postData.images
      });
      return {
        isJobOffer: true,
        confidence: 0.8,
        data: {
          position: "Detected Position",
          company: "Company",
          location: "Remote",
          skills: ["JavaScript", "TypeScript"]
        },
        score: 0.75,
        missingSkills: ["React", "Node.js"]
      };
    } catch (error) {
      console.error("[JobDetector] API request failed:", error);
      return null;
    }
  };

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
  var highlightPost = (domNode) => {
    domNode.classList.add("job-detector-highlighted");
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

  // src/contentScript.ts
  var CONFIG = {
    debounceDelay: 500,
    scanInterval: 3e3,
    retryDelay: 5e3
  };
  var processedPosts = /* @__PURE__ */ new Set();
  var pendingPosts = /* @__PURE__ */ new Set();
  var observerCallbacks = [];
  var debounceTimer = null;
  var isInitialized = false;
  var init = async () => {
    if (isInitialized)
      return;
    isInitialized = true;
    console.log("[JobDetector] Initializing...");
    scanPosts();
    setupMutationObserver();
    setInterval(() => {
      scanPosts();
    }, CONFIG.scanInterval);
  };
  var scanPosts = () => {
    const posts = detectPostContainers();
    console.log("[JobDetector] Found posts:", posts.length);
    posts.forEach(({ postId, domNode }) => {
      if (processedPosts.has(postId) || pendingPosts.has(postId)) {
        console.log("[JobDetector] Already processed:", postId);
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
      console.log("[JobDetector] Keywords found:", keywords);
      processPost(postId, domNode, text, keywords);
    });
  };
  var processPost = async (postId, domNode, text, keywords) => {
    var _a;
    pendingPosts.add(postId);
    const images = extractImages(domNode);
    const postData = { postId, text, images };
    console.log("[JobDetector] Sending to API:", postData);
    const result = await sendPostToAPI(postData);
    if (result == null ? void 0 : result.isJobOffer) {
      processedPosts.add(postId);
      highlightPost(domNode);
      showOverlay(postId, domNode, result);
      console.log("[JobDetector] Job offer detected:", postId, (_a = result.data) == null ? void 0 : _a.position);
    } else {
      processedPosts.add(postId);
    }
    const mockResult = {
      isJobOffer: true,
      confidence: 0.8,
      score: 0.75,
      data: {
        position: "Detected Position",
        company: "Company",
        location: "Remote",
        skills: []
      },
      missingSkills: ["Skills to acquire"]
    };
    processedPosts.add(postId);
    highlightPost(domNode);
    showOverlay(postId, domNode, mockResult);
    console.log("[JobDetector] Local mode - job detected:", postId);
    pendingPosts.delete(postId);
  };
  var setupMutationObserver = () => {
    const observer = new MutationObserver((mutations) => {
      const hasRelevantChanges = mutations.some((mutation) => {
        return mutation.addedNodes.length > 0 || mutation.type === "attributes";
      });
      if (!hasRelevantChanges)
        return;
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
    globalThis.addEventListener("job-detector-reset", () => {
      processedPosts.clear();
      pendingPosts.clear();
      clearAllOverlays();
      scanPosts();
    });
  };
  var cleanup = () => {
    observerCallbacks.forEach((cb) => cb.disconnect());
    observerCallbacks.length = 0;
    clearAllOverlays();
    processedPosts.clear();
    pendingPosts.clear();
  };
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
  window.addEventListener("beforeunload", cleanup);
})();
