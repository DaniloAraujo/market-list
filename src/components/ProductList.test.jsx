import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ProductList from './ProductList';

const product = (id, name, category) => ({ id, name, category, quantity: 1, unit: 'un', unitPrice: 0, note: '', collected: false });

const PRODUCTS = [product('1', 'Arroz', 'alimentos'), product('2', 'Carne', 'acougue'), product('3', 'Feijão', 'alimentos')];

const renderList = () =>
  render(
    <ProductList
      products={PRODUCTS}
      onToggle={vi.fn()}
      onEdit={vi.fn()}
      onDelete={vi.fn()}
      onCheckAll={vi.fn()}
      onUncheckAll={vi.fn()}
      onClearPrices={vi.fn()}
      onClear={vi.fn()}
    />
  );

const chip = (label) => screen.getByRole('button', { name: new RegExp(label) });
const visibleNames = () => ['Arroz', 'Carne', 'Feijão'].filter((name) => screen.queryByText(name));

afterEach(cleanup);

describe('filtro por categoria', () => {
  it('mostra tudo por padrão', () => {
    renderList();
    expect(visibleNames()).toEqual(['Arroz', 'Carne', 'Feijão']);
    expect(chip('Todos').getAttribute('aria-pressed')).toBe('true');
  });

  it('filtra ao tocar numa categoria', async () => {
    renderList();
    fireEvent.click(chip('Alimentos'));
    await waitFor(() => expect(visibleNames()).toEqual(['Arroz', 'Feijão']));
    expect(chip('Alimentos').getAttribute('aria-pressed')).toBe('true');
  });

  it('remove o filtro ao tocar de novo na mesma categoria', async () => {
    renderList();
    fireEvent.click(chip('Alimentos'));
    await waitFor(() => expect(visibleNames()).toEqual(['Arroz', 'Feijão']));
    fireEvent.click(chip('Alimentos'));
    await waitFor(() => expect(visibleNames()).toEqual(['Arroz', 'Carne', 'Feijão']));
    expect(chip('Todos').getAttribute('aria-pressed')).toBe('true');
  });

  it('troca de categoria ao tocar em outra', async () => {
    renderList();
    fireEvent.click(chip('Alimentos'));
    fireEvent.click(chip('Açougue'));
    await waitFor(() => expect(visibleNames()).toEqual(['Carne']));
  });
});
