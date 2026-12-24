import { MAX_QUANTITY } from '@/utils/quantityUtils';

const MAX_NAME = 80;
export const MAX_BATCH = 200;

const clip = (name) => name.slice(0, MAX_NAME).replace(/[\uD800-\uDBFF]$/, '');

export const normalizeName = (value) =>
  String(value ?? '')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();

const toNumber = (text) => Number(text.replace(',', '.'));

const weight = (amount, unit) => {
  const kilos = /^k/i.test(unit) ? toNumber(amount) : toNumber(amount) / 1000;
  const quarters = kilos * 4;
  const whole = Math.round(quarters);
  if (whole < 1 || whole > MAX_QUANTITY || Math.abs(quarters - whole) > 0.001) return null;
  return whole;
};

const takePrice = (text) => {
  const match = text.match(/^(.*\S)\s+(?:r\$\s*(\d{1,6}(?:[.,]\d{1,2})?)|(\d{1,6}[.,]\d{2}))$/i);
  if (!match) return { rest: text, unitPrice: 0 };
  return { rest: match[1].replace(/\s+(?:a|por|-)$/i, ''), unitPrice: toNumber(match[2] ?? match[3]) };
};

export function parseEntry(input) {
  const clean = String(input ?? '').replace(/\s+/g, ' ').trim();
  const { rest, unitPrice } = takePrice(clean);
  const base = { name: clip(rest), quantity: 1, unit: 'un', unitPrice };

  const byWeight = rest.match(/^(\d{1,4}(?:[.,]\d{1,3})?)\s*(kgs?|quilos?|g|gr|gramas?)\s+(?:de\s+)?(\S.*)$/i);
  if (byWeight) {
    const quantity = weight(byWeight[1], byWeight[2]);
    return quantity ? { ...base, name: clip(byWeight[3]), quantity, unit: 'kg' } : base;
  }

  const leading = rest.match(/^(\d{1,3})\s*(?:x|un\.?|unidades?)?\s+(?:de\s+)?(\S.*)$/i);
  const trailing = rest.match(/^(.*\S)\s+(?:x\s*(\d{1,3})|(\d{1,3})\s*x)$/i);
  const quantity = Number(leading?.[1] ?? trailing?.[2] ?? trailing?.[3]);
  const name = leading?.[2] ?? trailing?.[1];
  if (name && quantity >= 1) return { ...base, name: clip(name), quantity };
  return base;
}

const cleanLine = (line) =>
  line
    .replace(/^\s*(?:[-*•▪◦–—☐☑✅✔□■]|\[[ xX]?\]|\d{1,2}[.)](?=\s))\s*/u, '')
    .replace(/[*_~]+/g, '')
    .trim();

export function splitEntries(text) {
  const lines = String(text ?? '').split(/\r?\n/);
  const parts = lines.length > 1 ? lines : lines.flatMap((line) => line.split(/;|,(?!\d)/));
  return parts
    .map(cleanLine)
    .filter((line) => line && !/:$/.test(line));
}
