import { useMemo } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/auth/auth-context';
import { CategoriesContext } from '@/categories/categories-context';
import AppShell from '@/components/app/AppShell';
import GiftNoticeModal from '@/components/modals/GiftNoticeModal';
import ImportListsModal from '@/components/modals/ImportListsModal';
import UpgradeModal from '@/components/modals/UpgradeModal';
import Logo from '@/components/Logo';
import { StoreContext } from '@/stores/store-context';
import { useCloudStore } from '@/stores/useCloudStore';
import { useLocalStore } from '@/stores/useLocalStore';

function Frame({ store, children }) {
  const { limits } = store;

  const categoriesValue = useMemo(
    () => ({
      custom: store.categories,
      create: store.createCategory,
      remove: store.deleteCategory,
      maxCustom: limits?.maxCategoriesPerList ?? 20,
    }),
    [store.categories, store.createCategory, store.deleteCategory, limits]
  );

  return (
    <StoreContext.Provider value={store}>
      <CategoriesContext.Provider value={categoriesValue}>
        <AppShell store={store} />
        {children}
      </CategoriesContext.Provider>
    </StoreContext.Provider>
  );
}

function LocalHome() {
  const store = useLocalStore();
  return <Frame store={store} />;
}

function CloudHome({ user }) {
  const store = useCloudStore(user);
  return (
    <Frame store={store}>
      <ImportListsModal userId={user.id} store={store} />
      <UpgradeModal />
      <GiftNoticeModal />
    </Frame>
  );
}

export function LoadingScreen() {
  return (
    <div className="grid min-h-dvh place-content-center">
      <Logo title="Carregando" className="h-16 w-16 animate-pulse" />
    </div>
  );
}

export default function HomePage() {
  const { status, user, enabled, signedOut } = useAuth();
  const { pathname, search } = useLocation();

  if (!enabled) return <LocalHome key="local" />;
  if (status === 'loading') return <LoadingScreen />;
  if (signedOut) return <Navigate to="/" replace />;
  if (status !== 'authed') return <Navigate to={`/login?next=${encodeURIComponent(`${pathname}${search}`)}`} replace />;
  return <CloudHome key={user.id} user={user} />;
}
