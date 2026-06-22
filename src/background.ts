import { login } from './api/auth';
import { sendPosts, handlePostResult, getState } from './api/jobs';
import { sendPost } from './api/jobs_v2';

console.log("Extension loaded!");

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: 'reevaluate',
    title: 'Reevaluar',
    contexts: ['all'],
    documentUrlPatterns: ['*://*.linkedin.com/*'],
  });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === 'reevaluate' && tab?.id) {
    chrome.tabs.sendMessage(tab.id, { type: 'REEVALUATE' }).catch(() => {});
  }
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log("Message received:", message);

  if (message.type === "LOG") {
    console.log("[CONTENT]", message.data);
  }

  if (message.type === "LOGIN") {
    console.log("Login message received:", message);
    login({ email: message.email, password: message.password })
      .then(response => sendResponse(response))
      .catch(error => sendResponse({ success: false, error: error.message }));
    return true;
  }

  if (message.type === "SEND_POSTS") {
    sendPosts(message.posts)
      .then(response => sendResponse({ success: true, data: response }))
      .catch(error => sendResponse({ success: false, error: error.message }));
    return true;
  }

  if (message.type === "POST_RESULT") {
    handlePostResult(message.result);
  }

  if (message.type === "POPUP_OPEN") {
    getState().then(state => sendResponse(state));
    return true;
  }

  if (message.type === "SEND_POST_V2") {
    sendPost(message.posts)
      .then(() => sendResponse({ success: true }))
      .catch(error => sendResponse({ success: false, error: error.message }));
    return true;
  }

  if (message.type === "REEVALUATE_POST") {
    console.log("[REEVALUATE_POST]", message.post);
  }
});
