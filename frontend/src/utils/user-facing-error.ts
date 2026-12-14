import axios from 'axios';

export const SESSION_EXPIRED_MESSAGE = 'Session expired or unauthorized. Please log in again.';
const SERVER_ERROR_MESSAGE = 'Something went wrong on our end. Please try again later.';
const NETWORK_ERROR_MESSAGE = 'Unable to connect. Please check your internet connection.';

const STATUS_MESSAGES: Record<number, string> = {
  401: SESSION_EXPIRED_MESSAGE,
  403: SESSION_EXPIRED_MESSAGE,
  404: SERVER_ERROR_MESSAGE,
  500: SERVER_ERROR_MESSAGE,
};

export const getUserFacingError = (error: unknown): string => {
  console.error('[api-error]', error);

  if (!axios.isAxiosError(error)) {
    return SERVER_ERROR_MESSAGE;
  }

  if (!error.response) {
    return NETWORK_ERROR_MESSAGE;
  }

  const mapped = STATUS_MESSAGES[error.response.status];
  if (mapped) {
    return mapped;
  }

  const serverMessage: unknown = error.response.data?.message;
  return typeof serverMessage === 'string' ? serverMessage : SERVER_ERROR_MESSAGE;
};