import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import ProductFields from '@/components/form/ProductFields';
import { centsToReais, reaisToCents } from '@/utils/currencyUtils';

function EditForm({ product, onSave, onDelete, onClose }) {
  const [initial] = useState({
    name: product.name,
    category: product.category,
    quantity: product.quantity,
    unit: product.unit ?? 'un',
    priceCents: reaisToCents(product.unitPrice),
    note: product.note ?? '',
  });
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});

  const change = (patch) => {
    setValues((v) => ({ ...v, ...patch }));
    if ('name' in patch) setErrors({});
  };

  const submit = (e) => {
    e?.preventDefault();
    if (!values.name.trim()) {
      setErrors({ name: 'Digite o nome do produto' });
      return;
    }
    const next = {
      name: values.name.trim(),
      category: values.category || 'outros',
      quantity: Number(values.quantity) || 1,
      unit: values.unit,
      priceCents: values.priceCents,
      note: values.note.trim(),
    };
    const changed = (field) => next[field] !== initial[field];
    const amount = changed('quantity') || changed('unit');
    const patch = {
      ...(changed('name') && { name: next.name }),
      ...(changed('category') && { category: next.category }),
      ...(amount && { quantity: next.quantity, unit: next.unit }),
      ...(changed('priceCents') && { unitPrice: centsToReais(next.priceCents) }),
      ...(changed('note') && { note: next.note }),
    };
    if (Object.keys(patch).length > 0) onSave(product.id, patch);
    onClose();
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <ProductFields compact values={values} errors={errors} onChange={change} />
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button
          type="button"
          variant="ghost"
          className="text-destructive hover:text-destructive sm:mr-auto"
          onClick={() => {
            onClose();
            onDelete(product);
          }}
        >
          <Trash2 /> Excluir
        </Button>
        <Button type="button" variant="outline" onClick={onClose}>
          Cancelar
        </Button>
        <Button type="submit">Salvar alterações</Button>
      </div>
    </form>
  );
}

export default function EditProductDialog({ product, onSave, onDelete, onClose }) {
  return (
    <Dialog open={!!product} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Editar produto</DialogTitle>
          <DialogDescription>Ajuste o nome, a quantidade, o valor ou a observação.</DialogDescription>
        </DialogHeader>
        {product && <EditForm key={product.id} product={product} onSave={onSave} onDelete={onDelete} onClose={onClose} />}
      </DialogContent>
    </Dialog>
  );
}
