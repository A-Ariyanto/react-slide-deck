import { API_BASE_URL } from '../lib/api';

type LoginRequest = {
  email: string;
  password: string;
};

type RegisterRequest = {
  email: string;
  password: string;
  name: string;
};

type AuthResponse = {
  token?: string;
  error?: string;
};

type ErrorResponse = {
  error?: string;
};

/**
 * A service module that provides functions for handling authentication-related API calls, including
 * logging in, registering, and logging out administrators. Each function sends a request to the appropriate
 * endpoint and processes the response, throwing errors if the operation fails.
 */
export const loginAdmin = async (payload: LoginRequest): Promise<string> => {
  const response = await fetch(`${API_BASE_URL}/admin/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const data = (await response.json()) as AuthResponse;

  if (!response.ok || !data.token) {
    throw new Error(data.error ?? 'Login failed. Please try again.');
  }

  return data.token;
};

/**
 * Registers a new administrator by sending a POST request to the registration endpoint with the provided payload.
 * If the registration is successful, it returns the authentication token. If it fails, it throws an error with the appropriate message.
 */
export const registerAdmin = async (payload: RegisterRequest): Promise<string> => {
  const response = await fetch(`${API_BASE_URL}/admin/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const data = (await response.json()) as AuthResponse;

  if (!response.ok || !data.token) {
    throw new Error(data.error ?? 'Registration failed. Please try again.');
  }

  return data.token;
};

/**
 * Logs out the currently authenticated administrator by sending a POST request to the logout endpoint
 * with the provided token. If the logout is successful, it returns a promise resolving to void. If it fails,
 * it throws an error with the appropriate message.
 */
export const logoutAdmin = async (token: string): Promise<void> => {
  const response = await fetch(`${API_BASE_URL}/admin/auth/logout`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
  });

  if (response.ok) {
    return;
  }

  const data = (await response.json()) as ErrorResponse;
  throw new Error(data.error ?? 'Logout failed. Please try again.');
};
