import FetchClient from './fetchClient';
import type { LoginRequest, AuthResponse } from '../interfaces';

const authClient = new FetchClient('auth');

export const login = async (credentials: LoginRequest): Promise<AuthResponse> => {
  const response = await authClient.post<AuthResponse>('login', credentials);

  if (response.success) {
    await chrome.storage.local.set({
      loggedIn: true,
      userInfo: response.userInfo,
      token: response.token,
    });
  }

  return response;
};
