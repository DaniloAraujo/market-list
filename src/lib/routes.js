export const APP_HOME = '/app';

export const SITE_STATE = { site: true };

export function safeNext(next) {
  if (!next || !next.startsWith('/')) return APP_HOME;
  try {
    const url = new URL(next, window.location.origin);
    if (url.origin !== window.location.origin || url.pathname.startsWith('//')) return APP_HOME;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return APP_HOME;
  }
}
