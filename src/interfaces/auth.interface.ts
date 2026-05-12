export interface LoginRequest {
  username: string;
  password: string;
}

export interface UserInfo {
  name: string;
}

export interface AuthResponse {
  success: boolean;
  userInfo: UserInfo;
  token: string;
}
