import { useEffect } from 'react';
/**
 * How many mounted screens show the student's orders live (My orders, the restaurant page's order
 * tracker). Only then does the orders request tell the server "they're looking" (?here=1); the
 * header badge and the Today card fetch the same list but must never silence a notification.
 */
let watchingOrders = 0;
export const ordersOnScreen = () =>
  watchingOrders > 0 && typeof document !== 'undefined' && document.visibilityState === 'visible';
export function useWatchingOrders(on = true) {
  useEffect(() => {
    if (!on) return;
    watchingOrders++;
    return () => {
      watchingOrders--;
    };
  }, [on]);
}
