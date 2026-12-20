import { createContext, useContext } from 'react';

export const AppShellContext = createContext({ openNewList: () => {} });

export function useAppShell() {
  return useContext(AppShellContext);
}
