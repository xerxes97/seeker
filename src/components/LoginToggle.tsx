import type { UserInfo } from '../interfaces';

interface LoginToggleProps {
  loggedIn: boolean;
  userInfo?: UserInfo;
  onToggle: () => void;
}

const LoginToggle = ({ loggedIn, userInfo, onToggle }: LoginToggleProps) => (
  <span className="login-toggle" onClick={onToggle}>
    {loggedIn ? `👤 ${userInfo?.name ?? ''}` : '🔑 Login'}
  </span>
);

export default LoginToggle;
