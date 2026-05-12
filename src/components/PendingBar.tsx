import LoginToggle from './LoginToggle';
import type { UserInfo } from '../interfaces';

interface PendingBarProps {
  count: number;
  loggedIn: boolean;
  userInfo?: UserInfo;
  onToggleLogin: () => void;
}

const PendingBar = ({ count, loggedIn, userInfo, onToggleLogin }: PendingBarProps) => (
  <div id="pending">
    Evaluando {count} posts
    <LoginToggle
      loggedIn={loggedIn}
      userInfo={userInfo}
      onToggle={onToggleLogin}
    />
  </div>
);

export default PendingBar;
