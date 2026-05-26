export interface LoginRequest {
  email: string;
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
