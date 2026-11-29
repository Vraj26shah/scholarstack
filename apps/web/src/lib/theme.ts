import { create } from 'zustand';

export type Theme = 'light' | 'dark';
/** What the person picked: follow the phone or computer ('system'), or always light / dark. */
export type ThemeChoice = 'system' | Theme;

interface ThemeState {
  /** The theme on screen now. */
  theme: Theme;
  choice: ThemeChoice;
  setChoice(choice: ThemeChoice): void;
  /** The header's sun/moon button: switches to the other look and keeps it as the choice. */
  toggle(): void;
}

/** Only an explicit Light or Dark is stored; without one the device's own setting decides. */
const KEY = 'ss-theme-choice';

function savedChoice(): ThemeChoice {
  try {
    const v = localStorage.getItem(KEY);
    return v === 'light' || v === 'dark' ? v : 'system';
  } catch {
    return 'system';
  }
}

const media = () =>
  typeof window !== 'undefined' && window.matchMedia
    ? window.matchMedia('(prefers-color-scheme: dark)')
    : null;

const systemTheme = (): Theme => (media()?.matches ? 'dark' : 'light');
const resolve = (c: ThemeChoice): Theme => (c === 'system' ? systemTheme() : c);

function apply(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  // The browser's own bars (address bar, phone status bar) follow too.
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', theme === 'dark' ? '#0d1016' : '#2F3C7E');
}

export const useTheme = create<ThemeState>()((set, get) => {
  const choice = savedChoice();
  const theme = resolve(choice);
  apply(theme);
  // Following the device: change along with it (sunset schedules, the quick-settings tile).
  media()?.addEventListener?.('change', () => {
    if (get().choice !== 'system') return;
    const next = systemTheme();
    apply(next);
    set({ theme: next });
  });
  return {
    theme,
    choice,
    setChoice(c) {
      try {
        if (c === 'system') localStorage.removeItem(KEY);
        else localStorage.setItem(KEY, c);
      } catch {
        // Private mode: the choice lasts until the tab closes.
      }
      const next = resolve(c);
      apply(next);
      set({ choice: c, theme: next });
    },
    toggle() {
      get().setChoice(get().theme === 'light' ? 'dark' : 'light');
    },
  };
});
