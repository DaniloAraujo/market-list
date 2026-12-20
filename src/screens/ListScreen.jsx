import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';
import { useAuth } from '@/auth/auth-context';
import { useAppShell } from '@/components/app/app-shell-context';
import ListSummary from '@/components/app/ListSummary';
import { PageBody, PageHeader } from '@/components/app/PageHeader';
import ListHeader from '@/components/ListHeader';
import AddProductForm from '@/components/AddProductForm';
import LockedProducts from '@/components/LockedProducts';
import ProductList from '@/components/ProductList';
import EditProductDialog from '@/components/EditProductDialog';
import EmptyState from '@/components/EmptyState';
import ShareDialog from '@/components/ShareDialog';
import TotalBar from '@/components/TotalBar';
import { Button } from '@/components/ui/button';
import ClearCartModal from '@/components/modals/ClearCartModal';
import { DeleteListModal, LeaveListModal } from '@/components/modals/ListConfirmModals';
import { api } from '@/lib/api';
import { APP_HOME } from '@/lib/routes';
import { useStore } from '@/stores/store-context';

const celebrate = async () => {
  const { default: confetti } = await import('canvas-confetti');
  const colors = ['#f97316', '#1e3a8a', '#22c55e', '#fbbf24'];
  confetti({ particleCount: 90, spread: 70, origin: { y: 0.7 }, colors, disableForReducedMotion: true });
};

export default function ListScreen() {
  const store = useStore();
  const { user, enabled: authEnabled } = useAuth();
  const { owned, currentList, products, limits, mode } = store;
  const { openNewList } = useAppShell();

  const role = currentList?.role ?? 'owner';
  const canEdit = role !== 'viewer';
  const isOwner = role === 'owner';
  const listFull = limits && products.length >= limits.maxItemsPerList;

  const [editing, setEditing] = useState(null);
  const [clearOpen, setClearOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [deleteOneOpen, setDeleteOneOpen] = useState(false);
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

  const wasComplete = useRef(allCollected);
  const lastListId = useRef(currentList?.id);
  const lastCount = useRef(products.length);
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
      celebrate();
      toast.success('Lista completa! Boas compras 🎉');
    }
    wasComplete.current = allCollected;
  }, [allCollected, currentList?.id, products.length]);

  const withUndo = (message, action) => {
    const snapshot = products;
    action();
    toast(message, {
      action: { label: 'Desfazer', onClick: () => store.restoreProducts(snapshot) },
    });
  };

  const handleAdd = async (product) => {
    try {
      const added = await store.addProduct(product);
      if (added === false) return false;
      toast.success(`${product.name.trim()} adicionado`, { duration: 1800 });
      return true;
    } catch (error) {
      toast.error(error.message);
      return false;
    }
  };

  const handleDelete = (product) => withUndo(`${product.name} removido`, () => store.removeProduct(product.id));

  const handleDeleteCurrent = async () => {
    const { id, name } = currentList;
    await store.deleteLists([id]);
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
            Esta lista atingiu o limite de {limits.maxItemsPerList} itens. Remova algum item para adicionar outro
            {mode === 'cloud' && limits.plan !== 'premium' && (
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
      <main>
        {currentList && store.ready && (
          <PageHeader>
            <div className="min-w-0 flex-1">
              <ListHeader
                list={currentList}
                readOnlyTitle={!isOwner}
                connection={store.connection}
                canDelete={isOwner && (mode !== 'local' || owned.findIndex((entry) => entry.id === currentList.id) > 0)}
                onDelete={() => setDeleteOneOpen(true)}
                onLeave={() => setLeaveOpen(true)}
                onRename={store.renameList}
                onCommit={store.commitListName}
                onShare={handleShare}
              />
            </div>
          </PageHeader>
        )}
        <PageBody>
          {!store.ready ? (
            <p className="py-16 text-center text-sm text-muted-foreground">Carregando suas listas...</p>
          ) : !currentList ? (
            <div className="mx-auto max-w-md rounded-xl border bg-card px-6 py-14 text-center">
              <h1 className="font-display text-xl font-semibold">Você ainda não tem listas</h1>
              <p className="mt-2 text-sm text-muted-foreground">Crie uma lista do zero ou comece com um modelo pronto.</p>
              <Button className="mt-6" onClick={openNewList}>
                Criar minha primeira lista
              </Button>
            </div>
          ) : (
            <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px] xl:items-start">
              <div className="min-w-0 space-y-5">

                <div className="rounded-xl border bg-card p-4">
                  <AddProductForm
                    key={`form-${currentList.id}`}
                    onAdd={handleAdd}
                    blockedReason={blockedReason}
                    count={products.length}
                    max={limits?.maxItemsPerList}
                  />
                </div>

                {products.length > 0 ? (
                  <div className="rounded-xl border bg-card p-4 sm:p-5">
                    <ProductList
                      key={`items-${currentList.id}`}
                      products={products}
                      readOnly={!canEdit}
                      currentUserId={user?.id}
                      onToggle={store.toggleProduct}
                      onEdit={setEditing}
                      onDelete={handleDelete}
                      onCheckAll={() => withUndo('Todos os itens marcados', () => store.setAllCollected(true))}
                      onUncheckAll={() => withUndo('Todos os itens desmarcados', () => store.setAllCollected(false))}
                      onClearPrices={() => withUndo('Valores removidos', store.clearPrices)}
                      onClear={() => setClearOpen(true)}
                    />
                  </div>
                ) : (
                  <EmptyState />
                )}

                <LockedProducts
                  products={store.lockedProducts ?? []}
                  max={limits?.maxItemsPerList}
                  canEdit={canEdit}
                  onDelete={(product) => store.removeProduct(product.id)}
                />

                <TotalBar products={products} className="xl:hidden" />
              </div>

              <aside className="hidden xl:sticky xl:top-8 xl:block">
                <ListSummary list={currentList} products={products} onShare={handleShare} canEdit={canEdit} />
              </aside>
            </div>
          )}
        </PageBody>
      </main>

      <EditProductDialog product={editing} onSave={store.updateProduct} onClose={() => setEditing(null)} />

      <ClearCartModal
        open={clearOpen}
        onOpenChange={setClearOpen}
        productsCount={products.length}
        onConfirm={() => withUndo('Lista esvaziada', store.clearProducts)}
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
