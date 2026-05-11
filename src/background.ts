console.log("Extension loaded!");

const API_BASE_URL = 'http://localhost:3001';

let pendingCount = 0;
let results: any[] = [];

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log("Message received:", message);

  if (message.type === "LOG") {
    console.log("[CONTENT]", message.data);
  }

  if (message.type === "SEND_POSTS") {
    pendingCount += message.posts.length;
    broadcastToPopup({ type: 'POSTS_PENDING', count: pendingCount });

    sendPostsToAPI(message.posts)
      .then(response => sendResponse({ success: true, data: response }))
      .catch(error => sendResponse({ success: false, error: error.message }));

    return true;
  }

  if (message.type === "POST_RESULT") {
    pendingCount = Math.max(0, pendingCount - 1);
    results.push(message.result);
    broadcastToPopup({ type: 'POST_RESULT', result: message.result });
    broadcastToPopup({ type: 'POSTS_PENDING', count: pendingCount });
  }

  if (message.type === "POPUP_OPEN") {
    sendResponse({ pendingCount, results });
  }
});

function broadcastToPopup(message: any): void {
  chrome.runtime.sendMessage(message).catch(() => {
    // Popup might not be open
  });
}

async function sendPostsToAPI(posts: any[]): Promise<any> {
  try {
    console.log('[Background] Sending posts to API:', posts);

    const response = await fetch(`${API_BASE_URL}/posts`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ posts })
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const data = await response.json();
    return data.results || data;
  } catch (error) {
    console.error('[Background] API request failed:', error);
    throw error;
  }
}