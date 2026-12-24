import { BudgetForm } from '@/components/app/BudgetCard';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';

export default function BudgetModal({ open, onOpenChange, budget, onSave }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>Orçamento da lista</DialogTitle>
          <DialogDescription>Defina quanto quer gastar e veja o que ainda cabe antes do caixa.</DialogDescription>
        </DialogHeader>
        {open && <BudgetForm budget={budget} onSave={onSave} onClose={() => onOpenChange(false)} />}
      </DialogContent>
    </Dialog>
  );
}
