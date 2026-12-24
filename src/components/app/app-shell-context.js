import { createContext, useContext } from 'react';

export const AppShellContext = createContext({
  openNewList: () => {},
  openList: () => {},
  goToList: () => {},
  openTemplate: () => {},
});

export function useAppShell() {
  return useContext(AppShellContext);
}
