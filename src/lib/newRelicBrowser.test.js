import { describe, expect, it } from 'vitest';
import { buildNewRelicBrowserOptions, readNewRelicBrowserEnv, SENSITIVE_URL_PATTERNS } from './newRelicBrowser';

const FULL = { accountId: '8871848', trustKey: '8871848', agentId: '1134', licenseKey: 'NRJS-abc', applicationId: '1134' };

function obfuscate(url) {
  return SENSITIVE_URL_PATTERNS.reduce((value, rule) => value.replace(rule.regex, rule.replacement), url);
}

describe('buildNewRelicBrowserOptions', () => {
  it('fica desligado enquanto faltar algum valor', () => {
    expect(buildNewRelicBrowserOptions({})).toBeNull();
    expect(buildNewRelicBrowserOptions({ ...FULL, licenseKey: undefined })).toBeNull();
    expect(buildNewRelicBrowserOptions({ ...FULL, applicationId: '' })).toBeNull();
  });

  it('monta as opções do agente sem session replay', () => {
    const options = buildNewRelicBrowserOptions(FULL);
    expect(options.info).toEqual(expect.objectContaining({ licenseKey: 'NRJS-abc', applicationID: '1134' }));
    expect(options.loader_config).toEqual(expect.objectContaining({ accountID: '8871848', agentID: '1134' }));
    expect(options.init.session_replay.enabled).toBe(false);
  });

  it('usa o account id como trust key por padrão', () => {
    expect(buildNewRelicBrowserOptions({ ...FULL, trustKey: undefined }).loader_config.trustKey).toBe('8871848');
  });

  it('lê as variáveis VITE_NEW_RELIC_*', () => {
    expect(readNewRelicBrowserEnv({ VITE_NEW_RELIC_ACCOUNT_ID: '1', VITE_NEW_RELIC_BROWSER_KEY: 'k' })).toEqual(
      expect.objectContaining({ accountId: '1', licenseKey: 'k' }),
    );
  });
});

describe('SENSITIVE_URL_PATTERNS', () => {
  it('mascara tokens, códigos, convites e e-mails nas URLs', () => {
    expect(obfuscate('/reset-password?token=abc123&reactivate=1')).toBe('/reset-password?token=***&reactivate=1');
    expect(obfuscate('/auth/callback?code=xyz&next=/')).toBe('/auth/callback?code=***&next=/');
    expect(obfuscate('/invite/abcDEF123')).toBe('/invite/***');
    expect(obfuscate('https://api.tanalistaapp.com/v1/invites/abc/accept')).toBe('https://api.tanalistaapp.com/v1/invites/***/accept');
    expect(obfuscate('/x?email=ana%40x.com')).toBe('/x?email=***');
    expect(obfuscate('/u/ana@x.com')).toBe('/u/***@***');
  });

  it('mantém URLs comuns', () => {
    expect(obfuscate('/v1/lists/abc/items')).toBe('/v1/lists/abc/items');
  });
});
