export const APP_NAME = 'Hono Starter Pack';
export const APP_VERSION = '1.0.0';
export const API_PREFIX = '/api/v1';

export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 20,
  MAX_LIMIT: 100,
} as const;

export const AUTH = {
  BCRYPT_ROUNDS: 10,
  DEFAULT_EXPIRES_IN: '7d',
} as const;
