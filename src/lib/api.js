import { clearOfflineData } from './offlineCache';

const BASE_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '');

export const API_ENABLED = BASE_URL !== '';

const TOKEN_KEY = 'auth:token';

export const tokenStorage = {
  get() {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },
  set(token) {
    try {
      localStorage.setItem(TOKEN_KEY, token);
    } catch {
    }
  },
  clear() {
    clearOfflineData();
    try {
      localStorage.removeItem(TOKEN_KEY);
    } catch {
    }
  },
};

export class ApiError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

const unauthorizedListeners = new Set();

export function onUnauthorized(listener) {
  unauthorizedListeners.add(listener);
  return () => unauthorizedListeners.delete(listener);
}

export async function api(path, { method = 'GET', body, token = tokenStorage.get(), captcha } = {}) {
  const headers = {};
  if (captcha) headers['X-Turnstile-Token'] = captcha;
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, 'NETWORK', 'Não foi possível falar com o servidor. Confira sua conexão.');
  }

  if (response.status === 204) return null;

  let payload = null;
  try {
    payload = await response.json();
  } catch {
  }

  if (!response.ok) {
    if (path.startsWith('/v1/auth/')) {
      if (response.status === 429) throw new ApiError(429, 'RATE_LIMITED', 'Muitas tentativas. Aguarde e tente novamente.');
      if (path === '/v1/auth/login' && [401, 403].includes(response.status)) {
        throw new ApiError(401, 'INVALID_CREDENTIALS', 'E-mail ou senha incorretos. Confira também se confirmou seu e-mail.');
      }
      if (payload?.error?.code === 'INVALID_TOKEN') throw new ApiError(400, 'INVALID_TOKEN', 'Link inválido ou expirado. Solicite outro.');
      throw new ApiError(response.status, 'REQUEST_FAILED', 'Não foi possível concluir. Confira os dados e tente novamente.');
    }
    const error = payload?.error;
    if (response.status === 401 && token) unauthorizedListeners.forEach((listener) => listener());
    throw new ApiError(
      response.status,
      error?.code ?? 'UNKNOWN',
      error?.message ?? 'Algo deu errado. Tente novamente.',
      error?.details
    );
  }
  return payload;
}

export const googleLoginUrl = (next = '/app') =>
  `${BASE_URL}/v1/auth/google/start?redirect=${encodeURIComponent(next)}`;
