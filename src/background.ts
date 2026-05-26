import { login } from './api/auth';
import { sendPosts, handlePostResult, getState } from './api/jobs';

console.log("Extension loaded!");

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
    sendResponse(getState());
  }
});
