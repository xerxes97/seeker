interface LoginToggleProps {
  loggedIn: boolean;
  userEmail?: string;
  onToggle: () => void;
}

const LoginToggle = ({ loggedIn, userEmail, onToggle }: LoginToggleProps) => (
  <span className="login-toggle" onClick={onToggle}>
    {loggedIn ? `👤 ${userEmail}` : '🔑 Login'}
  </span>
);

export default LoginToggle;
