import { describe, expect, it } from 'vitest';
import { guessCategory, matchSuggestions } from './guessCategory';
import { parseEntry, splitEntries } from './quickAdd';

describe('parseEntry', () => {
  it.each([
    ['leite', { name: 'leite', quantity: 1, unit: 'un', unitPrice: 0 }],
    ['2 leite', { name: 'leite', quantity: 2, unit: 'un' }],
    ['3x sabonete', { name: 'sabonete', quantity: 3 }],
    ['sabonete x3', { name: 'sabonete', quantity: 3 }],
    ['500g queijo', { name: 'queijo', quantity: 2, unit: 'kg' }],
    ['1,5 kg de tomate', { name: 'tomate', quantity: 6, unit: 'kg' }],
    ['2 kg de carne moída 39,90', { name: 'carne moída', quantity: 8, unit: 'kg', unitPrice: 39.9 }],
    ['café R$ 18', { name: 'café', unitPrice: 18 }],
    ['300g presunto', { name: '300g presunto', quantity: 1, unit: 'un' }],
    ['arroz 5kg', { name: 'arroz 5kg', quantity: 1, unit: 'un' }],
    ['coca 2l', { name: 'coca 2l', quantity: 1 }],
    ['0 leite', { name: '0 leite', quantity: 1 }],
    ['7up', { name: '7up', quantity: 1 }],
  ])('entende "%s"', (input, expected) => {
    expect(parseEntry(input)).toMatchObject(expected);
  });
});

describe('splitEntries', () => {
  it('separa linhas coladas do WhatsApp e tira marcadores', () => {
    expect(splitEntries('*Mercado:*\n- 2 leite\n• pão\n[ ] café\n1. arroz\n\n')).toEqual(['2 leite', 'pão', 'café', 'arroz']);
  });
  it('separa por vírgula sem quebrar decimais', () => {
    expect(splitEntries('leite, pão, 1,5 kg tomate')).toEqual(['leite', 'pão', '1,5 kg tomate']);
  });
});

describe('guessCategory', () => {
  it.each([
    ['Leite integral', 'alimentos'],
    ['Pão de forma', 'padaria'],
    ['Molho de tomate', 'alimentos'],
    ['Tomates', 'hortifruti'],
    ['Peito de frango', 'acougue'],
    ['Água sanitária', 'limpeza'],
    ['Água mineral', 'bebidas'],
    ['Papel higiênico', 'higiene'],
    ['Ração do Rex', 'pet'],
    ['Farinha de mandioca', 'alimentos'],
    ['Parafuso', ''],
  ])('%s → %s', (name, category) => {
    expect(guessCategory(name)).toBe(category);
  });
});

describe('matchSuggestions', () => {
  it('prioriza o que a pessoa já compra e ignora acentos', () => {
    const history = [{ name: 'Café Pilão', category: 'alimentos', unit: 'un', count: 4 }];
    expect(matchSuggestions('cafe', history)[0].name).toBe('Café Pilão');
    expect(matchSuggestions('c', history)).toEqual([]);
  });

  it('não perde itens de listas longas nem corta emoji ao meio', () => {
    expect(splitEntries(Array.from({ length: 60 }, (_, i) => `item ${i}`).join('\n'))).toHaveLength(60);
    expect(parseEntry(`${'a'.repeat(79)}🍎`).name).toBe('a'.repeat(79));
  });
});
