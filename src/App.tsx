import { useState, useEffect } from 'react';
import PendingBar from './components/PendingBar';
import LoginForm from './components/LoginForm';
import ResultsList from './components/ResultsList';
import type { UserInfo, JobExtractionResult } from './interfaces';

const App = () => {
  const [pendingCount, setPendingCount] = useState(0);
  const [results, setResults] = useState<JobExtractionResult[]>([]);
  const [showLogin, setShowLogin] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);
  const [userInfo, setUserInfo] = useState<UserInfo | undefined>(undefined);

  useEffect(() => {
    chrome.storage.local.get(['loggedIn', 'userInfo', 'token'], (data) => {
      console.log("Data received: ", data);
      if (data) {
        setLoggedIn(true);
        setUserInfo(data.userInfo as UserInfo);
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
        setResults(response.results.filter((r: JobExtractionResult) => r.is_job).reverse());
      }
    });
  }, []);

  const handleLogin = (info: UserInfo) => {
    setLoggedIn(true);
    setUserInfo(info);
    setShowLogin(false);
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
        userInfo={userInfo}
        onToggleLogin={() => setShowLogin(userInfo ? false : !showLogin)}
      />
      {showLogin && <LoginForm onLogin={handleLogin} />}
      <ResultsList results={results} onSelect={scrollToPost} />
    </>
  );
};

export default App;
