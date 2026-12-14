import type { AuthSession, Credentials } from '../types/auth';
import { http } from './http';

export const loginRequest = async (credentials: Credentials): Promise<AuthSession> =>
  (await http.post<AuthSession>('/auth/login', credentials)).data;

export const registerRequest = async (credentials: Credentials): Promise<AuthSession> =>
  (await http.post<AuthSession>('/auth/register', credentials)).data;