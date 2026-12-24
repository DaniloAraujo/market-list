import { useEffect, useRef } from 'react';
import { ApiError, api } from '@/lib/api';

const PING_MS = 25_000;
const MAX_BACKOFF_MS = 30_000;
const EXPIRED = 4408;
const TERMINAL = { 4403: 'removed', 4404: 'deleted' };

export function useListSocket(listId, { onEvent, onStatus, onResync, onTerminal }) {
  const handlers = useRef({ onEvent, onStatus, onResync, onTerminal });
  useEffect(() => {
    handlers.current = { onEvent, onStatus, onResync, onTerminal };
  });

  useEffect(() => {
    if (!listId) return undefined;

    let socket = null;
    let stopped = false;
    let attempt = 0;
    let everConnected = false;
    let pingTimer = null;
    let retryTimer = null;
    let opening = false;
    let awaitingPong = false;

    const clearTimers = () => {
      clearInterval(pingTimer);
      clearTimeout(retryTimer);
    };

    const discard = () => {
      clearTimers();
      if (!socket) return;
      socket.onopen = null;
      socket.onmessage = null;
      socket.onclose = null;
      socket.close();
      socket = null;
    };

    const scheduleRetry = (reachable = false) => {
      if (stopped) return;
      handlers.current.onStatus?.(reachable ? 'connecting' : 'offline');
      const delay = Math.min(MAX_BACKOFF_MS, 1000 * 2 ** attempt);
      attempt += 1;
      retryTimer = setTimeout(connect, delay);
    };

    async function connect() {
      if (stopped || opening) return;
      opening = true;
      handlers.current.onStatus?.('connecting');
      try {
        const { url } = await api(`/v1/lists/${listId}/ws-ticket`, { method: 'POST', body: {} });
        opening = false;
        if (stopped) return;
        if (attempt > 0) handlers.current.onResync?.(listId);

        socket = new WebSocket(url);
        socket.onopen = () => {
          const recovered = everConnected || attempt > 0;
          attempt = 0;
          handlers.current.onStatus?.('online');
          if (recovered) handlers.current.onResync?.(listId);
          everConnected = true;
          awaitingPong = false;
          pingTimer = setInterval(() => {
            if (awaitingPong) {
              discard();
              scheduleRetry();
              return;
            }
            awaitingPong = true;
            socket.send('ping');
          }, PING_MS);
        };
        socket.onmessage = (message) => {
          awaitingPong = false;
          if (message.data === 'pong') return;
          try {
            handlers.current.onEvent?.(JSON.parse(message.data), listId);
          } catch {
          }
        };
        socket.onclose = (event) => {
          clearInterval(pingTimer);
          if (stopped) return;
          if (TERMINAL[event.code]) {
            handlers.current.onTerminal?.(TERMINAL[event.code], listId);
            return;
          }
          if (event.code === EXPIRED) connect();
          else scheduleRetry(navigator.onLine);
        };
      } catch (error) {
        opening = false;
        if (stopped) return;
        if (error instanceof ApiError && error.status === 404) {
          handlers.current.onTerminal?.('removed', listId);
          return;
        }
        scheduleRetry();
      }
    }

    const onVisible = () => {
      if (document.visibilityState !== 'visible' || stopped) return;
      if (socket?.readyState === WebSocket.OPEN || socket?.readyState === WebSocket.CONNECTING) return;
      clearTimeout(retryTimer);
      attempt = 0;
      connect();
    };
    const onOffline = () => {
      discard();
      handlers.current.onStatus?.('offline');
    };
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('offline', onOffline);
    window.addEventListener('online', onVisible);

    connect();

    return () => {
      stopped = true;
      clearTimers();
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('online', onVisible);
      window.removeEventListener('offline', onOffline);
      discard();
    };
  }, [listId]);
}
