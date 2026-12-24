const listeners = new Set();

export const UPGRADE_CODES = ['LIST_LIMIT_REACHED', 'ITEM_LIMIT_REACHED', 'SHARED_LIMIT_REACHED', 'LIST_LOCKED', 'ITEM_LOCKED', 'EXPORT_LOCKED'];

export function requestUpgrade(reason) {
  for (const listener of listeners) listener(reason);
}

export function onUpgradeRequest(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function isUpgradeError(error) {
  return Boolean(error && UPGRADE_CODES.includes(error.code) && error.details?.upgrade !== false);
}

export function handleUpgradeError(error) {
  if (!isUpgradeError(error)) return false;
  requestUpgrade({ code: error.code, message: error.message });
  return true;
}
