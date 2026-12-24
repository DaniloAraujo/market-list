import { useEffect, useRef, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Menu } from 'lucide-react';
import { toast } from 'sonner';
import AppSidebar from '@/components/app/AppSidebar';
import { AppShellContext } from '@/components/app/app-shell-context';
import PlanBanner from '@/components/app/PlanBanner';
import Logo from '@/components/Logo';
import NewListDialog from '@/components/NewListDialog';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet';
import { APP_HOME } from '@/lib/routes';
import { requestUpgrade } from '@/lib/upgrade';

export default function AppShell({ store }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const scroller = useRef(null);
  const headerRef = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [newListOpen, setNewListOpen] = useState(false);
  const [template, setTemplate] = useState(null);

  useEffect(() => {
    scroller.current?.scrollTo(0, 0);
  }, [pathname, store.currentList?.id]);

  useEffect(() => {
    const header = headerRef.current;
    if (!header) return undefined;
    const metas = [...document.querySelectorAll('meta[name="theme-color"]')];
    const originals = metas.map((meta) => meta.getAttribute('content'));
    const apply = () => {
      const color = getComputedStyle(header).backgroundColor;
      metas.forEach((meta) => meta.setAttribute('content', color));
      document.documentElement.style.backgroundColor = color;
    };
    apply();
    const observer = new MutationObserver(apply);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => {
      observer.disconnect();
      metas.forEach((meta, index) => meta.setAttribute('content', originals[index]));
      document.documentElement.style.backgroundColor = '';
    };
  }, []);

  const listsFull = store.mode === 'cloud' && store.limits && store.owned.length >= store.limits.maxLists;

  const goToList = () => {
    setMenuOpen(false);
    if (pathname !== APP_HOME) navigate(APP_HOME);
    else scroller.current?.scrollTo(0, 0);
  };

  const openList = (id) => {
    if (store.selectList(id) !== false) goToList();
  };

  const openNewList = (picked = null) => {
    setMenuOpen(false);
    setTemplate(picked);
    if (listsFull) requestUpgrade({ code: 'LIST_LIMIT_REACHED' });
    else setNewListOpen(true);
  };

  const createBlankList = async (name) => {
    try {
      if (await store.createList(name)) goToList();
    } catch (error) {
      toast.error(error.message);
      throw error;
    }
  };

  const createTemplateList = async (template) => {
    try {
      const created = await store.createListFromTemplate(template);
      if (!created) return;
      toast.success(`Lista “${template.name}” criada`);
      goToList();
    } catch (error) {
      toast.error(error.message);
      throw error;
    }
  };

  const newBlankList = () => openNewList();
  const shell = { openNewList: newBlankList, openTemplate: openNewList, openList, goToList };

  return (
    <AppShellContext.Provider value={shell}>
      <div className="flex h-dvh bg-surface">
        <aside className="hidden w-64 shrink-0 border-r bg-card lg:block">
          <AppSidebar store={store} onNewList={newBlankList} onOpenList={openList} />
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header ref={headerRef} className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-2 border-b bg-card px-3 lg:hidden">
            <Button variant="ghost" size="icon" onClick={() => setMenuOpen(true)} aria-label="Abrir menu">
              <Menu />
            </Button>
            <Link to={APP_HOME} aria-label="Tá na Lista, ir para minhas listas" className="flex h-11 items-center gap-2 rounded-lg pr-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50">
              <Logo className="h-7 w-7" />
              <span className="font-display text-base font-semibold tracking-tight">Tá na Lista</span>
            </Link>
          </header>
          <PlanBanner store={store} />
          <main ref={scroller} className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
            <Outlet />
          </main>
        </div>
      </div>

      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent side="left" className="w-72 p-0 sm:max-w-72">
          <SheetTitle className="sr-only">Menu</SheetTitle>
          <SheetDescription className="sr-only">Navegação e listas</SheetDescription>
          <AppSidebar store={store} onNewList={newBlankList} onOpenList={openList} onNavigate={() => setMenuOpen(false)} />
        </SheetContent>
      </Sheet>

      <NewListDialog open={newListOpen} template={template} onOpenChange={setNewListOpen} onBlank={createBlankList} onTemplate={createTemplateList} />
    </AppShellContext.Provider>
  );
}
