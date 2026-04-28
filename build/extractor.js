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
})();
