import FetchClient from './fetchClient';
import type { LoginRequest, AuthResponse } from '../interfaces';

const authClient = new FetchClient('auth');

export const login = async (credentials: LoginRequest): Promise<AuthResponse> => {
  const response = await authClient.post<AuthResponse>('/login', credentials);
  console.log("Response received: ", response);

  if (response.success) {
    console.log("Setting storage...");
    await chrome.storage.local.set({
      loggedIn: true,
      userInfo: response.userInfo,
      token: response.token,
    });

    chrome.storage.local.get(['loggedIn', 'userInfo', 'token'], (data) => {
      console.log("Data received after set: ", data);
    });
  }

  return response;
};
