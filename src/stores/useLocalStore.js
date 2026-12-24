import { useMemo } from 'react';
import { useShoppingLists } from '@/hooks/useShoppingLists';

const NO_MEMORY = { priceMemory: false, suggestions: [] };

const summarize = (list) => ({
  id: list.id,
  name: list.name,
  role: 'owner',
  owner: null,
  itemCount: list.products.length,
  collectedCount: list.products.filter((p) => p.collected).length,
  budgetCents: list.budgetCents ?? null,
});

export function useLocalStore() {
  const local = useShoppingLists();

  const owned = useMemo(() => local.lists.map(summarize), [local.lists]);
  const currentList = useMemo(
    () => (local.currentList ? summarize(local.currentList) : null),
    [local.currentList]
  );

  return {
    mode: 'local',
    ready: true,
    connection: null,
    owned,
    shared: [],
    limits: null,
    categories: local.categories,
    createCategory: async (input) => local.addCategory(input),
    deleteCategory: async (id) => local.removeCategory(id),
    membersVersion: 0,
    currentList,
    products: local.products,
    selectList: local.selectList,
    createList: async (name) => local.createList(name),
    duplicateList: async (id) => local.duplicateList(id),
    setBudget: async (budget) => local.setBudget(budget),
    memory: NO_MEMORY,
    createListFromTemplate: async (template) => local.createListFromTemplate(template),
    renameList: local.renameList,
    commitListName: local.commitListName,
    deleteLists: async (ids) => {
      local.deleteLists(ids);
      return true;
    },
    addProduct: async (product) => local.addProduct(product),
    addProducts: async (products) => {
      products.forEach(local.addProduct);
      return { added: products.length, skipped: 0 };
    },
    updateProduct: local.updateProduct,
    toggleProduct: local.toggleProduct,
    removeProduct: local.removeProduct,
    restoreProducts: local.restoreProducts,
    setAllCollected: local.setAllCollected,
    clearPrices: local.clearPrices,
    clearProducts: local.clearProducts,
    refresh: async () => {},
  };
}
