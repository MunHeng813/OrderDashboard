import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import { loginRequest, registerRequest } from '../api/auth.api';
import { clearStoredToken, getStoredToken, setStoredToken } from '../api/http';
import type { AuthSession, AuthUser, Credentials } from '../types/auth';
import { SESSION_EXPIRED_MESSAGE, getUserFacingError } from '../utils/user-facing-error';

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string | null>(getStoredToken());
  const user = ref<AuthUser | null>(null);
  const isLoading = ref(false);
  const errorMessage = ref<string | null>(null);

  const isAuthenticated = computed(() => token.value !== null);

  const startSession = (session: AuthSession): void => {
    token.value = session.token;
    user.value = session.user;
    setStoredToken(session.token);
  };

  const authenticate = async (request: () => Promise<AuthSession>): Promise<boolean> => {
    isLoading.value = true;
    errorMessage.value = null;
    try {
      startSession(await request());
      return true;
    } catch (error: unknown) {
      errorMessage.value = getUserFacingError(error);
      return false;
    } finally {
      isLoading.value = false;
    }
  };

  const login = (credentials: Credentials): Promise<boolean> =>
    authenticate(() => loginRequest(credentials));

  const register = (credentials: Credentials): Promise<boolean> =>
    authenticate(() => registerRequest(credentials));

  const logout = (): void => {
    token.value = null;
    user.value = null;
    clearStoredToken();
    errorMessage.value = null;
  };

  const expireSession = (): void => {
    logout();
    errorMessage.value = SESSION_EXPIRED_MESSAGE;
  };

  const clearError = (): void => {
    errorMessage.value = null;
  };

  return {
    token,
    user,
    isLoading,
    errorMessage,
    isAuthenticated,
    login,
    register,
    logout,
    expireSession,
    clearError,
  };
});