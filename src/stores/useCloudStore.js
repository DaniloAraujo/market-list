import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import { templateCategories, templateToItems } from '@/data/listTemplates';
import { readSnapshot, writeSnapshot } from '@/lib/offlineCache';
import { handleUpgradeError, requestUpgrade } from '@/lib/upgrade';
import { useListSocket } from './useListSocket';

const currentKey = (userId) => `cloud:current:${userId}`;

const toProduct = (item) => ({
  id: item.id,
  name: item.name,
  category: item.category,
  quantity: item.quantity,
  unit: item.unit ?? 'un',
  unitPrice: item.unitPriceCents / 100,
  note: item.note ?? '',
  collected: item.collected,
  locked: Boolean(item.locked),
  createdBy: item.createdBy,
  updatedBy: item.updatedBy,
});

const toCents = (reais) => Math.round((reais || 0) * 100);

const toApiFields = (fields) => {
  const body = {};
  if ('name' in fields) body.name = fields.name;
  if ('category' in fields) body.category = fields.category;
  if ('quantity' in fields) body.quantity = fields.quantity;
  if ('unit' in fields) body.unit = fields.unit;
  if ('unitPrice' in fields) body.unitPriceCents = toCents(fields.unitPrice);
  if ('note' in fields) body.note = fields.note ?? '';
  if ('collected' in fields) body.collected = fields.collected;
  return body;
};

const NO_CATEGORIES = [];

const reportError = (error) => {
  if (!handleUpgradeError(error)) toast.error(error.message);
};

const EDITABLE = ['name', 'category', 'quantity', 'unit', 'unitPrice', 'note', 'collected'];

const readSavedCurrent = (userId) => {
  try {
    return localStorage.getItem(currentKey(userId));
  } catch {
    return null;
  }
};

const GONE_MESSAGES = {
  removed: 'Você não tem mais acesso a esta lista.',
  deleted: 'Esta lista foi excluída pelo dono.',
};

export function useCloudStore(user) {
  const [snapshot] = useState(() => readSnapshot(user.id));
  const [lists, setLists] = useState(snapshot?.lists ?? { owned: [], shared: [] });
  const [limits, setLimits] = useState(snapshot?.limits ?? { maxLists: 3, maxItemsPerList: 150 });
  const [ready, setReady] = useState(Boolean(snapshot));
  const [preferredId, setPreferredId] = useState(() => readSavedCurrent(user.id));
  const [itemsByList, setItemsByList] = useState(snapshot?.itemsByList ?? {});
  const [categoriesByList, setCategoriesByList] = useState(snapshot?.categoriesByList ?? {});
  const [connection, setConnection] = useState('connecting');
  const [membersVersion, setMembersVersion] = useState(0);

  useEffect(() => {
    if (!synced.current) return undefined;
    const timer = setTimeout(() => writeSnapshot(user.id, { lists, limits, itemsByList, categoriesByList }), 400);
    return () => clearTimeout(timer);
  }, [user.id, lists, limits, itemsByList, categoriesByList]);

  const allLists = useMemo(() => [...lists.owned, ...lists.shared], [lists]);
  const openLists = useMemo(() => allLists.filter((l) => !l.locked), [allLists]);
  const currentId = openLists.some((l) => l.id === preferredId) ? preferredId : (openLists[0]?.id ?? null);

  const latest = useRef({ itemsByList, lists, currentId });
  useEffect(() => {
    latest.current = { itemsByList, lists, currentId };
  });
  const savedNames = useRef({});
  const itemSeq = useRef({});
  const synced = useRef(false);
  const mutations = useRef(0);

  const patchSummary = useCallback((summary) => {
    savedNames.current[summary.id] = summary.name;
    const replace = (arr) => arr.map((l) => (l.id === summary.id ? { ...l, ...summary } : l));
    setLists((prev) => ({ owned: replace(prev.owned), shared: replace(prev.shared) }));
  }, []);

  const refreshLists = useCallback(async () => {
    const data = await api('/v1/lists');
    for (const l of [...data.owned, ...data.shared]) savedNames.current[l.id] = l.name;
    setLists({ owned: data.owned, shared: data.shared });
    setLimits(data.limits);
    synced.current = true;
    setReady(true);
  }, []);

  const dropList = useCallback((listId, reason) => {
    const remove = (arr) => arr.filter((l) => l.id !== listId);
    const name = [...latest.current.lists.owned, ...latest.current.lists.shared].find((l) => l.id === listId)?.name;
    setLists((prev) => ({ owned: remove(prev.owned), shared: remove(prev.shared) }));
    setItemsByList(({ [listId]: _removed, ...rest }) => rest);
    setCategoriesByList(({ [listId]: _removed, ...rest }) => rest);
    if (reason) toast(name ? `${GONE_MESSAGES[reason]} (${name})` : GONE_MESSAGES[reason]);
  }, []);

  const loadList = useCallback(
    async (listId) => {
      try {
        const { list, items, categories } = await api(`/v1/lists/${listId}`);
        setItemsByList((prev) => ({ ...prev, [listId]: items.map(toProduct) }));
        setCategoriesByList((prev) => ({ ...prev, [listId]: categories ?? [] }));
        patchSummary(list);
      } catch (error) {
        if (error.status === 404) dropList(listId, 'removed');
        else if (error.code === 'LIST_LOCKED') refreshLists().catch(() => {});
        else toast.error(error.message);
      }
    },
    [patchSummary, dropList, refreshLists]
  );

  useEffect(() => {
    refreshLists().catch((error) => {
      toast.error(error.message);
      setReady(true);
    });
  }, [refreshLists]);

  useEffect(() => {
    if (!currentId) return;
    try {
      localStorage.setItem(currentKey(user.id), currentId);
    } catch {
    }
    loadList(currentId);
  }, [currentId, user.id, loadList]);

  const upsert = useCallback((listId, product) => {
    setItemsByList((prev) => {
      const current = prev[listId] ?? [];
      const exists = current.some((p) => p.id === product.id);
      const next = exists ? current.map((p) => (p.id === product.id ? product : p)) : [...current, product];
      return { ...prev, [listId]: next };
    });
  }, []);

  const setItems = useCallback((listId, items) => setItemsByList((prev) => ({ ...prev, [listId]: items })), []);

  const addCategoryToState = useCallback((listId, category) => {
    setCategoriesByList((prev) => {
      const current = prev[listId] ?? [];
      return current.some((c) => c.id === category.id) ? prev : { ...prev, [listId]: [...current, category] };
    });
  }, []);

  const removeCategoryFromState = useCallback((listId, categoryId) => {
    setCategoriesByList((prev) => ({ ...prev, [listId]: (prev[listId] ?? []).filter((c) => c.id !== categoryId) }));
    setItemsByList((prev) => ({
      ...prev,
      [listId]: (prev[listId] ?? []).map((p) => (p.category === categoryId ? { ...p, category: 'outros' } : p)),
    }));
  }, []);

  const handleEvent = useCallback(
    (event, listId) => {
      switch (event.type) {
        case 'item.created':
        case 'item.updated':
          upsert(listId, toProduct(event.item));
          break;
        case 'item.deleted':
          setItemsByList((prev) => ({ ...prev, [listId]: (prev[listId] ?? []).filter((p) => p.id !== event.itemId) }));
          break;
        case 'items.bulk':
          setItems(listId, event.items.map(toProduct));
          break;
        case 'category.created':
          addCategoryToState(listId, event.category);
          break;
        case 'category.deleted':
          removeCategoryFromState(listId, event.categoryId);
          break;
        case 'list.updated': {
          const typing = document.activeElement?.getAttribute?.('aria-label') === 'Nome da lista';
          if (!typing) patchSummary({ id: listId, name: event.list.name });
          break;
        }
        case 'member.added':
        case 'member.updated':
        case 'member.removed':
          setMembersVersion((v) => v + 1);
          refreshLists().catch(() => {});
          if (event.type === 'member.updated' && event.member.userId === user.id) loadList(listId);
          break;
        default:
          break;
      }
    },
    [upsert, setItems, patchSummary, loadList, refreshLists, addCategoryToState, removeCategoryFromState, user.id]
  );

  useListSocket(currentId, {
    onEvent: handleEvent,
    onStatus: setConnection,
    onResync: (listId) => {
      refreshLists().catch(() => {});
      loadList(listId);
    },
    onTerminal: (reason, listId) => {
      dropList(listId, reason);
      refreshLists().catch(() => {});
    },
  });

  useEffect(() => {
    const onVisible = () => document.visibilityState === 'visible' && refreshLists().catch(() => {});
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [refreshLists]);

  const itemsOf = (listId) => latest.current.itemsByList[listId] ?? [];

  const addProduct = useCallback(
    async (product) => {
      const listId = latest.current.currentId;
      try {
        const { item } = await api(`/v1/lists/${listId}/items`, {
          method: 'POST',
          body: toApiFields({ ...product, category: product.category || 'outros' }),
        });
        upsert(listId, toProduct(item));
        return true;
      } catch (error) {
        if (handleUpgradeError(error)) return false;
        throw error;
      }
    },
    [upsert]
  );

  const patchItem = useCallback(
    async (itemId, fields) => {
      const listId = latest.current.currentId;
      const before = itemsOf(listId).find((p) => p.id === itemId);
      if (!before) return;
      mutations.current += 1;
      const seq = (itemSeq.current[itemId] ?? 0) + 1;
      itemSeq.current[itemId] = seq;
      const isLatest = () => itemSeq.current[itemId] === seq;
      upsert(listId, { ...before, ...fields });
      try {
        const { item } = await api(`/v1/lists/${listId}/items/${itemId}`, {
          method: 'PATCH',
          body: toApiFields(fields),
        });
        if (isLatest()) upsert(listId, toProduct(item));
      } catch (error) {
        if (isLatest()) upsert(listId, before);
        reportError(error);
      }
    },
    [upsert]
  );

  const toggleProduct = useCallback(
    (itemId) => {
      const current = itemsOf(latest.current.currentId).find((p) => p.id === itemId);
      if (current?.locked) requestUpgrade({ code: 'ITEM_LOCKED' });
      else if (current) patchItem(itemId, { collected: !current.collected });
    },
    [patchItem]
  );

  const removeProduct = useCallback(
    async (itemId) => {
      const listId = latest.current.currentId;
      const hadLocked = itemsOf(listId).some((p) => p.locked);
      mutations.current += 1;
      itemSeq.current[itemId] = (itemSeq.current[itemId] ?? 0) + 1;
      setItemsByList((prev) => ({ ...prev, [listId]: (prev[listId] ?? []).filter((p) => p.id !== itemId) }));
      try {
        await api(`/v1/lists/${listId}/items/${itemId}`, { method: 'DELETE' });
        if (hadLocked) loadList(listId);
      } catch (error) {
        toast.error(error.message);
        loadList(listId);
      }
    },
    [loadList]
  );

  const bulk = useCallback(
    async (action, optimistic) => {
      const listId = latest.current.currentId;
      mutations.current += 1;
      const mark = mutations.current;
      const apply = (items) => {
        const changed = optimistic(items.filter((p) => !p.locked));
        return action === 'clear_all' ? changed : [...changed, ...items.filter((p) => p.locked)];
      };
      setItemsByList((prev) => ({ ...prev, [listId]: apply(prev[listId] ?? []) }));
      try {
        const { items } = await api(`/v1/lists/${listId}/items/actions`, { method: 'POST', body: { action } });
        if (mutations.current === mark) setItems(listId, items.map(toProduct));
        else loadList(listId);
      } catch (error) {
        reportError(error);
        loadList(listId);
      }
    },
    [setItems, loadList]
  );

  const setAllCollected = useCallback(
    (collected) =>
      bulk(collected ? 'check_all' : 'uncheck_all', (items) => items.map((p) => ({ ...p, collected }))),
    [bulk]
  );
  const clearPrices = useCallback(() => bulk('clear_prices', (items) => items.map((p) => ({ ...p, unitPrice: 0 }))), [bulk]);
  const clearProducts = useCallback(() => bulk('clear_all', () => []), [bulk]);

  const restoreProducts = useCallback(
    async (snapshot) => {
      const listId = latest.current.currentId;
      const all = itemsOf(listId);
      const current = all.filter((p) => !p.locked);
      setItems(listId, [...snapshot, ...all.filter((p) => p.locked)]);

      const currentById = new Map(current.map((p) => [p.id, p]));
      const snapshotIds = new Set(snapshot.map((p) => p.id));
      const requests = [];

      for (const item of current) {
        if (!snapshotIds.has(item.id)) {
          requests.push(api(`/v1/lists/${listId}/items/${item.id}`, { method: 'DELETE' }));
        }
      }
      for (const item of snapshot) {
        const existing = currentById.get(item.id);
        if (!existing) {
          requests.push(
            api(`/v1/lists/${listId}/items`, { method: 'POST', body: toApiFields(item) }).then(({ item: created }) =>
              item.collected
                ? api(`/v1/lists/${listId}/items/${created.id}`, { method: 'PATCH', body: { collected: true } })
                : null
            )
          );
          continue;
        }
        const changed = Object.fromEntries(EDITABLE.filter((key) => existing[key] !== item[key]).map((key) => [key, item[key]]));
        if (Object.keys(changed).length > 0) {
          requests.push(api(`/v1/lists/${listId}/items/${item.id}`, { method: 'PATCH', body: toApiFields(changed) }));
        }
      }

      try {
        await Promise.all(requests);
      } catch (error) {
        toast.error(error.message);
      } finally {
        await loadList(listId);
      }
    },
    [setItems, loadList]
  );

  const createCategory = useCallback(
    async (input) => {
      const listId = latest.current.currentId;
      const { category } = await api(`/v1/lists/${listId}/categories`, { method: 'POST', body: input });
      addCategoryToState(listId, category);
      return category;
    },
    [addCategoryToState]
  );

  const deleteCategory = useCallback(
    async (categoryId) => {
      const listId = latest.current.currentId;
      await api(`/v1/lists/${listId}/categories/${categoryId}`, { method: 'DELETE' });
      removeCategoryFromState(listId, categoryId);
    },
    [removeCategoryFromState]
  );

  const createList = useCallback(async () => {
    const name = `Lista ${latest.current.lists.owned.length + 1}`;
    let list;
    try {
      ({ list } = await api('/v1/lists', { method: 'POST', body: { name } }));
    } catch (error) {
      if (handleUpgradeError(error)) return null;
      throw error;
    }
    savedNames.current[list.id] = list.name;
    setLists((prev) => ({ ...prev, owned: [...prev.owned, list] }));
    setItems(list.id, []);
    setPreferredId(list.id);
    return list;
  }, [setItems]);

  const createListFromTemplate = useCallback(
    async (template) => {
      const body = {
        lists: [{ name: template.name, categories: templateCategories(template), items: templateToItems(template) }],
      };
      const { created } = await api('/v1/lists/import', { method: 'POST', body });
      if (created.length === 0) {
        requestUpgrade({ code: 'LIST_LIMIT_REACHED' });
        return null;
      }
      await refreshLists();
      setPreferredId(created[0].id);
      return created[0];
    },
    [refreshLists]
  );

  const renameList = useCallback(
    (name) => {
      const id = latest.current.currentId;
      setLists((prev) => ({ ...prev, owned: prev.owned.map((l) => (l.id === id ? { ...l, name } : l)) }));
    },
    []
  );

  const commitListName = useCallback(async () => {
    const id = latest.current.currentId;
    const { owned } = latest.current.lists;
    const index = owned.findIndex((l) => l.id === id);
    if (index < 0) return;

    const typed = owned[index].name.trim();
    const name = typed === '' ? `Lista ${index + 1}` : typed;
    if (name !== owned[index].name) renameList(name);
    if (name === savedNames.current[id]) return;

    try {
      await api(`/v1/lists/${id}`, { method: 'PATCH', body: { name } });
      savedNames.current[id] = name;
    } catch (error) {
      toast.error(error.message);
      patchSummary({ id, name: savedNames.current[id] });
    }
  }, [renameList, patchSummary]);

  const deleteLists = useCallback(
    async (ids) => {
      const results = await Promise.allSettled(ids.map((id) => api(`/v1/lists/${id}`, { method: 'DELETE' })));
      const failed = results.find((r) => r.status === 'rejected');
      if (failed) toast.error(failed.reason.message);
      for (const [index, result] of results.entries()) {
        if (result.status === 'fulfilled') dropList(ids[index]);
      }
    },
    [dropList]
  );

  const withCounts = useCallback(
    (list) => {
      const items = itemsByList[list.id]?.filter((p) => !p.locked);
      if (!items) return list;
      return { ...list, itemCount: items.length, collectedCount: items.filter((p) => p.collected).length };
    },
    [itemsByList]
  );

  const owned = useMemo(() => lists.owned.map(withCounts), [lists.owned, withCounts]);
  const shared = useMemo(() => lists.shared.map(withCounts), [lists.shared, withCounts]);
  const currentList = useMemo(() => [...owned, ...shared].find((l) => l.id === currentId) ?? null, [owned, shared, currentId]);
  const currentItems = itemsByList[currentId];
  const products = useMemo(() => (currentItems ?? []).filter((p) => !p.locked), [currentItems]);
  const lockedProducts = useMemo(() => (currentItems ?? []).filter((p) => p.locked), [currentItems]);

  const selectList = useCallback((id) => {
    const target = [...latest.current.lists.owned, ...latest.current.lists.shared].find((l) => l.id === id);
    if (target?.locked) {
      requestUpgrade({ code: 'LIST_LOCKED' });
      return;
    }
    setPreferredId(id);
  }, []);

  return {
    mode: 'cloud',
    ready,
    connection,
    owned,
    shared,
    limits,
    membersVersion,
    currentList,
    products,
    lockedProducts,
    categories: categoriesByList[currentId] ?? NO_CATEGORIES,
    createCategory,
    deleteCategory,
    selectList,
    createList,
    createListFromTemplate,
    renameList,
    commitListName,
    deleteLists,
    addProduct,
    updateProduct: patchItem,
    toggleProduct,
    removeProduct,
    restoreProducts,
    setAllCollected,
    clearPrices,
    clearProducts,
    refresh: refreshLists,
  };
}
