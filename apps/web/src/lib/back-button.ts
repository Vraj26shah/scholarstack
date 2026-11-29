import { useEffect, useRef } from 'react';

/**
 * The phone's Back key inside the Android apps. MainActivity asks the page first
 * (`window.__ssBack()`): the newest open thing closes (a chat, a sheet, a step of a form), then the
 * app goes back a page, and only when there is nowhere left to go does Android send the app to the
 * background (it is never closed, so it opens again instantly). In a browser nothing calls it and
 * the browser's own Back works as always.
 */
/** true: handled. false: let the next one go. 'exit': this is the app's home, leave the app. */
type Handler = () => boolean | 'exit';
const stack: { id: number; run: Handler }[] = [];
let nextId = 1;
const lastEscaped: { el: Element | null; at: number } = { el: null, at: 0 };

/** Handles Back while mounted and `enabled`. */
export function useBackHandler(enabled: boolean, handler: Handler) {
  const latest = useRef(handler);
  latest.current = handler;
  useEffect(() => {
    if (!enabled) return;
    const entry = { id: nextId++, run: () => latest.current() };
    stack.push(entry);
    return () => {
      const i = stack.findIndex((e) => e.id === entry.id);
      if (i >= 0) stack.splice(i, 1);
    };
  }, [enabled]);
}

/** True when Back was used up here; false sends the app to the background. */
export function handleBack(): boolean {
  // 1. An open overlay (chat, cart, photo, sign-in sheet): they all close on Escape, so Back sends
  //    one. If the same overlay ignored it a moment ago, Back goes on instead of getting stuck.
  const dialogs = document.querySelectorAll<HTMLElement>('[aria-modal="true"]');
  const top = dialogs[dialogs.length - 1];
  if (top && !(top === lastEscaped.el && Date.now() - lastEscaped.at < 1500)) {
    lastEscaped.el = top;
    lastEscaped.at = Date.now();
    (document.activeElement ?? document.body).dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true, cancelable: true }),
    );
    return true;
  }
  // 2. The screen's own steps (a sub-page, a tab, a step of sign-in), newest first.
  for (let i = stack.length - 1; i >= 0; i--) {
    try {
      const r = stack[i]!.run();
      if (r === 'exit') return false;
      if (r) return true;
    } catch {
      // a broken handler never traps anyone on a screen
    }
  }
  // 3. The page before this one in the app.
  const idx = (window.history.state as { idx?: number } | null)?.idx;
  if (typeof idx === 'number' && idx > 0) {
    window.history.back();
    return true;
  }
  return false;
}

if (typeof window !== 'undefined') (window as unknown as { __ssBack?: () => boolean }).__ssBack = handleBack;
