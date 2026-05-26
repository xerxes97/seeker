import { useState } from 'react';
import type { UserInfo } from '../interfaces';

interface LoginFormProps {
  onLogin: (userInfo: UserInfo) => void;
}

const sendLoginMessage = (email: string, password: string): Promise<{ success: boolean; userInfo?: UserInfo; error?: string }> => {
  console.log("Sending login message:", { email, password });
  return new Promise((resolve) => {
    chrome.runtime.sendMessage(
      { type: 'LOGIN', email, password },
      (response) => {
        console.log("Response received L:", response);
        if (chrome.runtime.lastError) {
          console.log("Error received L:", chrome.runtime.lastError);
          resolve({ success: false, error: chrome.runtime.lastError.message });
          return;
        }
        resolve(response);
      }
    );
  });
};

const LoginForm = ({onLogin}: LoginFormProps) => {

  const [loading, setLoading] = useState(false);

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
  console.log("Calling sendLoginMessage Response...", event.target);
  event.preventDefault();
  setLoading(true);
  const infoFrom = event.target as HTMLFormElement;
  const email = infoFrom.email.value;
  const password = infoFrom.password.value;

  if (!email || !password) {
    return { error: 'Credenciales inválidas' };
  }

  console.log("Calling sendLoginMessage Response...");
  const response = await sendLoginMessage(email, password);
  console.log("Response received: LLL", response);

  if (!response.success) {
    console.log("Error received: LLL", response.error);
    setLoading(false);
    return { error: response.error || 'Error de autenticación' };
  }
  
  //TODO: userInfo should be validated - always comes from backend
  onLogin(response.userInfo!);
  setLoading(false);
}

  return (
    <form onSubmit={onSubmit} id="login-form" className="visible">
      <input type="email" name="email" placeholder="juan123@gmail.com" required />
      <input type="password" name="password" placeholder="Contraseña" required />
      <SubmitButton loading={loading} />
    </form>
  );
};

const SubmitButton = ({loading}: {loading: boolean}) => {
  return (
    <button type="submit" disabled={loading}>
      {loading ? 'Loading...' : 'Login'}
    </button>
  );
};

export default LoginForm;
