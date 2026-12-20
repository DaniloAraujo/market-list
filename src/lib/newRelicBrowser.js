export const SENSITIVE_URL_PATTERNS = [
  { regex: /([?&](?:token|code|email|password|senha|ticket)=)[^&#]*/gi, replacement: '$1***' },
  { regex: /(\/(?:invite|invites)\/)[^/?#]+/gi, replacement: '$1***' },
  { regex: /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, replacement: '***@***' },
];

export function readNewRelicBrowserEnv(env = import.meta.env) {
  return {
    accountId: env.VITE_NEW_RELIC_ACCOUNT_ID,
    trustKey: env.VITE_NEW_RELIC_TRUST_KEY,
    agentId: env.VITE_NEW_RELIC_AGENT_ID,
    licenseKey: env.VITE_NEW_RELIC_BROWSER_KEY,
    applicationId: env.VITE_NEW_RELIC_APPLICATION_ID,
  };
}

export function buildNewRelicBrowserOptions(env) {
  const { accountId, agentId, licenseKey, applicationId } = env;
  if (!accountId || !agentId || !licenseKey || !applicationId) return null;
  const trustKey = env.trustKey || accountId;
  return {
    init: {
      distributed_tracing: { enabled: true },
      privacy: { cookies_enabled: true },
      ajax: { deny_list: ['bam.nr-data.net'] },
      session_replay: { enabled: false },
      obfuscate: SENSITIVE_URL_PATTERNS,
    },
    info: {
      beacon: 'bam.nr-data.net',
      errorBeacon: 'bam.nr-data.net',
      licenseKey,
      applicationID: applicationId,
      sa: 1,
    },
    loader_config: { accountID: accountId, trustKey, agentID: agentId, licenseKey, applicationID: applicationId },
  };
}

let started = false;

export function startNewRelicBrowser(env = readNewRelicBrowserEnv()) {
  const options = buildNewRelicBrowserOptions(env);
  if (!options || started) return;
  started = true;
  import('@newrelic/browser-agent/loaders/browser-agent')
    .then(({ BrowserAgent }) => new BrowserAgent(options))
    .catch(() => {
      started = false;
    });
}
