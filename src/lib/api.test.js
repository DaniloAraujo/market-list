import { afterEach, expect, it, vi } from 'vitest';
import { api } from './api';

afterEach(() => vi.unstubAllGlobals());

it.each(['login', 'register', 'forgot-password', 'resend-verification', 'reset-password', 'verify-email', 'exchange'])('filtra erros de %s', async (route) => {
  vi.stubGlobal('fetch', async () => Response.json({
    error: { code: 'ACCOUNT_DISABLED', message: 'secret', details: ['secret'] },
  }, { status: 403 }));
  const error = await api('/v1/auth/' + route, { token: null }).catch(e => e);
  expect(error.message).not.toContain('secret');
  expect(error.details).toBeUndefined();
  expect(error.code).toBe(route === 'login' ? 'INVALID_CREDENTIALS' : 'REQUEST_FAILED');
});
