import { useState, useEffect } from 'react';
import PendingBar from './components/PendingBar';
import LoginForm from './components/LoginForm';
import ResultsList from './components/ResultsList';

interface PostResult {
  postId: string;
  position: string | null;
  is_job: boolean;
}

const App = () => {
  const [pendingCount, setPendingCount] = useState(0);
  const [results, setResults] = useState<PostResult[]>([]);
  const [showLogin, setShowLogin] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);
  const [userEmail, setUserEmail] = useState('');

  useEffect(() => {
    chrome.storage.local.get(['loggedIn', 'userEmail'], (data) => {
      if (data.loggedIn) {
        setLoggedIn(true);
        setUserEmail(data.userEmail);
      }
    });

    chrome.runtime.onMessage.addListener((message) => {
      if (message.type === 'POSTS_PENDING') {
        setPendingCount(message.count);
      }
      if (message.type === 'POST_RESULT') {
        if (message.result.is_job) {
          setResults((prev) => [message.result, ...prev]);
        }
        setPendingCount((prev) => Math.max(0, prev - 1));
      }
    });

    chrome.runtime.sendMessage({ type: 'POPUP_OPEN' }, (response) => {
      if (response?.pendingCount !== undefined) {
        setPendingCount(response.pendingCount);
      }
      if (response?.results) {
        setResults(response.results.filter((r: PostResult) => r.is_job).reverse());
      }
    });
  }, []);

  const handleLogin = (email: string) => {
    chrome.storage.local.set({ loggedIn: true, userEmail: email }, () => {
      setLoggedIn(true);
      setUserEmail(email);
      setShowLogin(false);
    });
  };

  const scrollToPost = (postId: string) => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]?.id) {
        chrome.tabs.sendMessage(tabs[0].id, { type: 'SCROLL_TO_POST', postId });
      }
    });
  };

  return (
    <>
      <PendingBar
        count={pendingCount}
        loggedIn={loggedIn}
        userEmail={userEmail}
        onToggleLogin={() => setShowLogin(!showLogin)}
      />
      {showLogin && <LoginForm onLogin={handleLogin} />}
      <ResultsList results={results} onSelect={scrollToPost} />
    </>
  );
};

export default App;
