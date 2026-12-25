import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { Plus } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/auth/auth-context';
import { useAppShell } from '@/components/app/app-shell-context';
import ListSummary from '@/components/app/ListSummary';
import ListTabs from '@/components/app/ListTabs';
import { PageBody, PageHeader } from '@/components/app/PageHeader';
import ListHeader from '@/components/ListHeader';
import AddProductForm from '@/components/AddProductForm';
import LockedProducts from '@/components/LockedProducts';
import ProductList from '@/components/ProductList';
import EditProductDialog from '@/components/EditProductDialog';
import EmptyState from '@/components/EmptyState';
import { TemplateOptions } from '@/components/NewListDialog';
import ShareDialog from '@/components/ShareDialog';
import TotalBar from '@/components/TotalBar';
import { Button } from '@/components/ui/button';
import BudgetModal from '@/components/modals/BudgetModal';
import ClearCartModal from '@/components/modals/ClearCartModal';
import FinishPurchaseModal from '@/components/modals/FinishPurchaseModal';
import { DeleteListModal, LeaveListModal } from '@/components/modals/ListConfirmModals';
import { usePageTitle } from '@/hooks/usePageTitle';
import { api } from '@/lib/api';
import { listToText, whatsappUrl } from '@/lib/listText';
import { normalizeName } from '@/lib/quickAdd';
import { APP_HOME } from '@/lib/routes';
import { useStore } from '@/stores/store-context';
import { formatBRL } from '@/utils/currencyUtils';

const celebrate = async () => {
  const { default: confetti } = await import('canvas-confetti');
  const colors = ['#f97316', '#1e3a8a', '#22c55e', '#fbbf24'];
  confetti({ particleCount: 90, spread: 70, origin: { y: 0.7 }, colors, disableForReducedMotion: true });
};

export default function ListScreen() {
  const store = useStore();
  const { user, enabled: authEnabled } = useAuth();
  const navigate = useNavigate();
  const { owned, shared, currentList, products, limits, mode } = store;
  const { openNewList, openTemplate, openList } = useAppShell();
  const lists = [...owned, ...shared];

  const role = currentList?.role ?? 'owner';
  const canEdit = role !== 'viewer';
  const isOwner = role === 'owner';
  const maxItems = currentList?.maxItems ?? limits?.maxItemsPerList;
  const listFull = maxItems !== undefined && products.length >= maxItems;

  const [editing, setEditing] = useState(null);
  const [clearOpen, setClearOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [deleteOneOpen, setDeleteOneOpen] = useState(false);
  const [finishOpen, setFinishOpen] = useState(false);
  const [budgetOpen, setBudgetOpen] = useState(false);
  const [leaveOpen, setLeaveOpen] = useState(false);

  useEffect(() => {
    const onKey = (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const target = event.target;
      if (target.closest?.('input, textarea, select, [contenteditable="true"], [role="dialog"]')) return;
      const selector = event.key === '/' ? 'input[aria-label="Buscar na lista"]' : event.key.toLowerCase() === 'n' ? 'input[aria-label="Nome do produto"]' : null;
      const field = selector && document.querySelector(selector);
      if (!field) return;
      event.preventDefault();
      field.focus();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const collectedCount = products.filter((p) => p.collected).length;
  const allCollected = products.length > 0 && collectedCount === products.length;
  const canFinish = canEdit && mode === 'cloud';

  usePageTitle(currentList?.name);

  const wasComplete = useRef(allCollected);
  const lastListId = useRef(currentList?.id);
  const lastCount = useRef(products.length);
  const bulkMarked = useRef(false);
  useEffect(() => {
    const sameList = lastListId.current === currentList?.id;
    const sameSize = lastCount.current === products.length;
    lastListId.current = currentList?.id;
    lastCount.current = products.length;
    if (!sameList || !sameSize) {
      wasComplete.current = allCollected;
      return;
    }
    if (allCollected && !wasComplete.current) {
      if (!bulkMarked.current) {
        celebrate();
        toast.success(
          'Tudo no carrinho! 🎉',
          canFinish ? { action: { label: 'Finalizar compra', onClick: () => setFinishOpen(true) } } : undefined
        );
      }
      bulkMarked.current = false;
    }
    wasComplete.current = allCollected;
  }, [allCollected, currentList?.id, products.length, canFinish]);

  const withUndo = async (message, undo, action) => {
    const listId = currentList.id;
    const done = await action();
    if (done === false) return false;
    toast(message, {
      duration: 6000,
      action: { label: 'Desfazer', onClick: () => store.restoreProducts({ listId, ...undo }) },
    });
    return true;
  };

  const handleAdd = async (product) => {
    try {
      const added = await store.addProduct(product);
      if (added === false) return false;
      toast.success(`${product.name.trim()} adicionado`, { duration: 1500 });
      return true;
    } catch (error) {
      toast.error(error.message);
      return false;
    }
  };

  const handleAddMany = async (entries) => {
    try {
      const result = await store.addProducts(entries);
      if (!result) return false;
      const { added, skipped } = result;
      toast.success(`${added} ${added === 1 ? 'item adicionado' : 'itens adicionados'}`);
      if (skipped > 0) {
        toast(`${skipped} ${skipped === 1 ? 'item não coube' : 'itens não couberam'} no limite de ${maxItems} da lista.`);
      }
      return true;
    } catch (error) {
      toast.error(error.message);
      return false;
    }
  };

  const handleSuggestion = ({ name, category, unit, lastPriceCents }) =>
    handleAdd({
      name,
      category,
      quantity: unit === 'kg' ? 4 : 1,
      unit: unit ?? 'un',
      unitPrice: store.memory.priceMemory ? (lastPriceCents ?? 0) / 100 : 0,
      note: '',
    });

  const handleDelete = (product) => withUndo(`${product.name} removido`, { removed: [product] }, () => store.removeProduct(product.id));

  const markAll = (collected) => {
    const changed = products.filter((p) => p.collected !== collected).map((p) => ({ id: p.id, collected: p.collected }));
    if (changed.length === 0) return;
    bulkMarked.current = collected;
    withUndo(collected ? 'Todos os itens marcados' : 'Todos os itens desmarcados', { changed }, () => store.setAllCollected(collected)).then(
      (done) => {
        bulkMarked.current = false;
        if (done && collected) celebrate();
      }
    );
  };

  const clearPrices = () => {
    const changed = products.filter((p) => p.unitPrice > 0).map((p) => ({ id: p.id, unitPrice: p.unitPrice }));
    if (changed.length > 0) withUndo('Valores removidos', { changed }, store.clearPrices);
  };

  const handleBudget = async (budget) => {
    try {
      await store.setBudget(budget);
      toast.success(budget ? 'Orçamento salvo' : 'Orçamento removido');
      return true;
    } catch (error) {
      toast.error(error.message);
      return false;
    }
  };

  const handleFinish = async (input) => {
    try {
      const purchase = await store.finishPurchase(input);
      toast.success(`Compra de ${formatBRL(purchase.totalCents / 100)} guardada no histórico`, {
        duration: 6000,
        action: { label: 'Ver histórico', onClick: () => navigate(`${APP_HOME}/historico`) },
      });
      return true;
    } catch (error) {
      toast.error(error.message);
      return false;
    }
  };

  const handleDuplicate = async () => {
    try {
      const copy = await store.duplicateList(currentList.id);
      if (copy) toast.success(`Lista “${copy.name}” criada`);
    } catch (error) {
      toast.error(error.message);
    }
  };

  const listText = () => listToText(currentList.name, products, store.categories);

  const handleWhatsApp = () => {
    if (products.length === 0) return toast('Adicione itens antes de enviar a lista.');
    window.open(whatsappUrl(listText()), '_blank', 'noopener');
  };

  const handleCopy = async () => {
    if (products.length === 0) return toast('Adicione itens antes de copiar a lista.');
    try {
      await navigator.clipboard.writeText(listText());
      toast.success('Lista copiada');
    } catch {
      toast.error('Não foi possível copiar a lista.');
    }
  };

  const handleDeleteCurrent = async () => {
    const { id, name } = currentList;
    if (!(await store.deleteLists([id]))) throw new Error('delete_failed');
    toast(`Lista “${name}” excluída`);
  };

  const handleLeaveCurrent = async () => {
    try {
      await api(`/v1/lists/${currentList.id}/members/${user.id}`, { method: 'DELETE' });
      toast('Você saiu da lista.');
      await store.refresh();
    } catch (error) {
      toast.error(error.message);
      throw error;
    }
  };

  const handleShare = () => {
    if (!authEnabled) return toast('O compartilhamento estará disponível em breve.');
    if (!user) return toast('Entre na sua conta para compartilhar listas.');
    if (currentList) setShareOpen(true);
  };

  const blockedReason = !canEdit
    ? `Você tem acesso somente para leitura nesta lista. Só ${currentList?.owner?.name ?? 'o dono'} pode permitir edições.`
    : listFull
      ? (
          <span>
            Esta lista atingiu o limite de {maxItems} itens. Remova algum item para adicionar outro
            {mode === 'cloud' && isOwner && limits.plan !== 'premium' && (
              <>
                {' '}ou{' '}
                <Link to={`${APP_HOME}/planos`} className="font-medium text-foreground underline underline-offset-2">
                  veja os planos
                </Link>
              </>
            )}
            .
          </span>
        )
      : null;

  return (
    <>
      <div className="flex min-h-full flex-col">
        {store.ready && lists.length > 0 && (
          <ListTabs lists={lists} currentId={currentList?.id} onSelect={openList} onNewList={openNewList} />
        )}
        {currentList && store.ready && (
          <PageHeader>
            <div className="min-w-0 flex-1">
              <ListHeader
                list={currentList}
                readOnlyTitle={!isOwner}
                connection={store.connection}
                canEdit={canEdit}
                canDelete={isOwner && (mode !== 'local' || owned.findIndex((entry) => entry.id === currentList.id) > 0)}
                onDelete={() => setDeleteOneOpen(true)}
                onLeave={() => setLeaveOpen(true)}
                onRename={store.renameList}
                onCommit={store.commitListName}
                onShare={handleShare}
                onDuplicate={handleDuplicate}
                onWhatsApp={handleWhatsApp}
                onCopy={handleCopy}
                onBudget={() => setBudgetOpen(true)}
              />
            </div>
          </PageHeader>
        )}
        <PageBody className="flex flex-1 flex-col">
          {!store.ready ? (
            <p className="py-16 text-center text-sm text-muted-foreground">Carregando suas listas...</p>
          ) : !currentList ? (
            <section className="mx-auto w-full max-w-3xl rounded-xl border bg-card px-5 py-6 sm:px-8 sm:py-10">
              <h1 className="font-display text-2xl font-semibold">Vamos montar sua primeira lista</h1>
              <p className="mt-2 text-sm text-muted-foreground">Comece do zero ou escolha um modelo. Dá para mudar tudo depois.</p>
              <Button className="mt-5" onClick={openNewList}>
                <Plus /> Criar lista vazia
              </Button>
              <h2 className="mt-8 font-display text-base font-semibold">Modelos prontos</h2>
              <TemplateOptions onPick={openTemplate} className="mt-3 lg:grid-cols-3" />
            </section>
          ) : (
            <div className="grid flex-1 gap-6 xl:grid-cols-[minmax(0,1fr)_340px] xl:items-start">
              <div className="flex min-w-0 flex-col space-y-4 sm:space-y-5">
                <div className="rounded-xl border bg-card p-3 sm:p-4">
                  <AddProductForm
                    key={`form-${currentList.id}`}
                    onAdd={handleAdd}
                    onAddMany={handleAddMany}
                    memory={store.memory}
                    pendingNames={products.filter((p) => !p.collected).map((p) => normalizeName(p.name))}
                    canUpgrade={mode === 'cloud' && limits?.plan !== 'premium' && isOwner}
                    blockedReason={blockedReason}
                    count={products.length}
                    max={maxItems}
                  />
                </div>

                {products.length > 0 ? (
                  <div className="rounded-xl border bg-card p-3 sm:p-5">
                    <ProductList
                      key={`items-${currentList.id}`}
                      products={products}
                      readOnly={!canEdit}
                      currentUserId={user?.id}
                      onToggle={store.toggleProduct}
                      onEdit={(product) => setEditing({ product, listId: currentList.id })}
                      onDelete={handleDelete}
                      onCheckAll={() => markAll(true)}
                      onUncheckAll={() => markAll(false)}
                      onClearPrices={clearPrices}
                      onClear={() => setClearOpen(true)}
                    />
                  </div>
                ) : (
                  <EmptyState canEdit={canEdit} suggestions={store.memory.suggestions} onAdd={handleSuggestion} />
                )}

                <LockedProducts
                  products={store.lockedProducts ?? []}
                  max={maxItems}
                  canEdit={canEdit}
                  onDelete={(product) => store.removeProduct(product.id)}
                />

                <div className="flex-1 xl:hidden" aria-hidden="true" />
                <TotalBar
                  products={products}
                  budget={(currentList.budgetCents ?? 0) / 100}
                  onBudget={canEdit ? () => setBudgetOpen(true) : undefined}
                  onFinish={canFinish ? () => setFinishOpen(true) : undefined}
                  className="xl:hidden"
                />
              </div>

              <aside className="hidden xl:sticky xl:top-8 xl:block">
                <ListSummary
                  list={currentList}
                  products={products}
                  onShare={handleShare}
                  canEdit={canEdit}
                  onBudget={handleBudget}
                  onFinish={canFinish ? () => setFinishOpen(true) : undefined}
                />
              </aside>
            </div>
          )}
        </PageBody>
      </div>

      <EditProductDialog product={canEdit && editing?.listId === currentList?.id ? editing?.product : null} onSave={store.updateProduct} onDelete={handleDelete} onClose={() => setEditing(null)} />

      <ClearCartModal
        open={clearOpen}
        onOpenChange={setClearOpen}
        productsCount={products.length}
        onConfirm={() => withUndo('Lista esvaziada', { removed: products }, store.clearProducts)}
      />

      <FinishPurchaseModal open={finishOpen} onOpenChange={setFinishOpen} products={products} onConfirm={handleFinish} />

      <BudgetModal
        open={budgetOpen}
        onOpenChange={setBudgetOpen}
        budget={(currentList?.budgetCents ?? 0) / 100}
        onSave={handleBudget}
      />

      <DeleteListModal
        open={deleteOneOpen}
        onOpenChange={setDeleteOneOpen}
        list={currentList}
        onConfirm={handleDeleteCurrent}
      />

      <LeaveListModal open={leaveOpen} onOpenChange={setLeaveOpen} list={currentList} onConfirm={handleLeaveCurrent} />

      {user && (
        <ShareDialog
          open={shareOpen}
          onOpenChange={setShareOpen}
          list={currentList}
          user={user}
          membersVersion={store.membersVersion}
          onLeft={() => {
            toast('Você saiu da lista.');
            store.refresh();
          }}
        />
      )}
    </>
  );
}
