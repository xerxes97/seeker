import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import type { UserInfo } from '../interfaces';

interface LoginFormProps {
  onLogin: (userInfo: UserInfo) => void;
}

const sendLoginMessage = (username: string, password: string): Promise<{ success: boolean; userInfo?: UserInfo; error?: string }> => {
  return new Promise((resolve) => {
    chrome.runtime.sendMessage(
      { type: 'LOGIN', username, password },
      (response) => {
        if (chrome.runtime.lastError) {
          resolve({ success: false, error: chrome.runtime.lastError.message });
          return;
        }
        resolve(response);
      }
    );
  });
};

const LoginForm = ({ onLogin }: LoginFormProps) => {
  const [state, formAction] = useActionState(
    async (_prev: { error: string | null }, formData: FormData) => {
      const username = formData.get('username') as string;
      const password = formData.get('password') as string;

      if (!username || !password) {
        return { error: 'Credenciales inválidas' };
      }

      const response = await sendLoginMessage(username, password);

      if (!response.success) {
        return { error: response.error || 'Error de autenticación' };
      }

      onLogin(response.userInfo!);
      return { error: null };
    },
    { error: null }
  );

  return (
    <form action={formAction} id="login-form" className="visible">
      <input type="text" name="username" placeholder="Usuario" required />
      <input type="password" name="password" placeholder="Contraseña" required />
      <SubmitButton />
      {state.error && <div className="error">{state.error}</div>}
    </form>
  );
};

const SubmitButton = () => {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending}>
      {pending ? 'Ingresando...' : 'Login'}
    </button>
  );
};

export default LoginForm;
