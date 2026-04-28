"use strict";
(() => {
  // src/background.ts
  console.log("Extension loaded!");
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    console.log("Message received:", message);
    if (message.type === "LOG") {
      console.log("[CONTENT]", message.data);
    }
  });
})();
