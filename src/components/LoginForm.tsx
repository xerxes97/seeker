import { useState } from 'react';

interface LoginFormProps {
  onLogin: (email: string) => void;
}

const LoginForm = ({ onLogin }: LoginFormProps) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showError, setShowError] = useState(false);

  const handleSubmit = () => {
    if (!email || !password) {
      setShowError(true);
      return;
    }
    setShowError(false);
    onLogin(email);
  };

  return (
    <div id="login-form" className="visible">
      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <button onClick={handleSubmit}>Login</button>
      {showError && <div className="error">Credenciales inválidas</div>}
    </div>
  );
};

export default LoginForm;
