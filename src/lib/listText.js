import { resolveCategory } from '@/utils/categoryUtils';
import { formatBRL } from '@/utils/currencyUtils';
import { formatQuantity, lineTotal, showQuantity } from '@/utils/quantityUtils';

export function listToText(name, products, custom = []) {
  const pending = products.filter((product) => !product.collected);
  const chosen = pending.length > 0 ? pending : products;
  const groups = new Map();
  for (const product of chosen) {
    const category = resolveCategory(product.category, custom);
    const group = groups.get(category.key) ?? { category, lines: [] };
    const quantity = showQuantity(product) ? ` (${formatQuantity(product)})` : '';
    const note = product.note ? ` - ${product.note.replace(/\s+/g, ' ')}` : '';
    group.lines.push(`- ${product.name}${quantity}${note}`);
    groups.set(category.key, group);
  }
  const sections = [...groups.values()].map(({ category, lines }) => `${category.emoji} *${category.label}*\n${lines.join('\n')}`);
  const total = chosen.reduce((sum, product) => sum + lineTotal(product), 0);
  return [`*${name}*`, ...sections, total > 0 ? `Total estimado: ${formatBRL(total)}` : null, 'Feito no Tá na Lista: https://tanalistaapp.com']
    .filter(Boolean)
    .join('\n\n');
}

export const whatsappUrl = (text) => `https://wa.me/?text=${encodeURIComponent(text)}`;
