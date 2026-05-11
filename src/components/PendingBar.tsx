import LoginToggle from './LoginToggle';

interface PendingBarProps {
  count: number;
  loggedIn: boolean;
  userEmail?: string;
  onToggleLogin: () => void;
}

const PendingBar = ({ count, loggedIn, userEmail, onToggleLogin }: PendingBarProps) => (
  <div id="pending">
    Evaluando {count} posts
    <LoginToggle
      loggedIn={loggedIn}
      userEmail={userEmail}
      onToggle={onToggleLogin}
    />
  </div>
);

export default PendingBar;
