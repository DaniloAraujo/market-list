export const APP_HOME = '/app';

export const SITE_STATE = { site: true };

export const safeNext = (next) => (next && /^\/(?!\/)/.test(next) ? next : APP_HOME);
