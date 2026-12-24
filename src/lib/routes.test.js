import { describe, expect, it } from 'vitest';
import { APP_HOME, safeNext } from './routes';

describe('safeNext', () => {
  it('mantém caminhos internos com busca e âncora', () => {
    expect(safeNext('/invite/abc')).toBe('/invite/abc');
    expect(safeNext('/app/planos?x=1#y')).toBe('/app/planos?x=1#y');
  });

  it.each([null, '', 'https://evil.example', '//evil.example', '/\\evil.example', '/\t/evil.example', 'javascript:alert(1)'])('recusa %s', (value) => {
    expect(safeNext(value)).toBe(APP_HOME);
  });
});
