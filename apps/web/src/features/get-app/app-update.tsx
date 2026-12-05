import { useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocation } from 'react-router-dom';
import { track } from '../../lib/analytics';
import { appMode, installedAppVersion, isNativeApp } from '../../lib/app-mode';
import { APP_RELEASE } from '../../lib/app-release';
import { useSession } from '../../lib/session';
import { Cross } from '../../shared/ui/icons';
import { useT } from '../partner/i18n';

/**
 * Inside an Android app older than the one on the site: a small card asks to update. Most changes
 * reach every phone at once (the apps load the live site); only changes to the app itself, such as
 * the phone's Back key, need the new APK. "Later" hides it for three days.
 *
 * Apps from 1.0.6 on download the APK through the phone's browser with one tap. Older ones can't
 * save files, so they get the link to open in Chrome.
 */
const LATER_KEY = 'ss_app_update_later';
const APP_TABS = ['/app', '/app/notes', '/app/tools', '/app/me'];
const LATER_MS = 3 * 24 * 3600_000;
const SITE = 'scholarstack.campusnotes.workers.dev';

const older = (a: string, b: string) => {
  const x = a.split('.').map(Number);
  const y = b.split('.').map(Number);
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    const d = (x[i] ?? 0) - (y[i] ?? 0);
    if (d) return d < 0;
  }
  return false;
};

const laterUntil = () => {
  try {
    return Number(localStorage.getItem(LATER_KEY) ?? 0);
  } catch {
    return 0;
  }
};

export function AppUpdateCard() {
  const mode = appMode();
  const { t: tPartner } = useT();
  const [hidden, setHidden] = useState(() => laterUntil() > Date.now());
  const [copied, setCopied] = useState(false);
  const { pathname } = useLocation();
  const session = useSession();
  if (!isNativeApp() || !mode || hidden) return null;
  // Only on the main tabs, once signed in: never over a sign-in, a code, a form or an order, where
  // it sat on top of the very button the person was about to press.
  const signedIn = session.status === 'ready' && !!session.me;
  const calm = mode === 'partner' ? pathname === '/partner' : APP_TABS.includes(pathname);
  if (!signedIn || !calm) return null;
  const installed = installedAppVersion();
  // No version in the app's name means 1.0.5 or older.
  if (installed && !older(installed, APP_RELEASE.version)) return null;
  // The student app is in English; the Partner app in the owner's language.
  const t = (k: Parameters<typeof tPartner>[0]) => (mode === 'partner' ? tPartner(k) : englishOf(k));
  const file = mode === 'partner' ? APP_RELEASE.partner : APP_RELEASE.student;
  const link = `${SITE}${file}`;
  const canDownload = !!installed; // 1.0.6 and newer
  const later = () => {
    try {
      localStorage.setItem(LATER_KEY, String(Date.now() + LATER_MS));
    } catch {
      // storage blocked: hidden until the app is opened again
    }
    setHidden(true);
  };

  return createPortal(
    <aside
      aria-label={t('updateTitle')}
      className="fixed inset-x-3 z-[60] mx-auto max-w-[520px] rounded-[22px] bg-ink text-bg p-4 shadow-[0_18px_40px_-16px_rgba(10,14,40,.55)] bottom-[calc(84px+env(safe-area-inset-bottom))] animate-[ss-rise-in_.35s_cubic-bezier(.22,1,.36,1)_both]"
    >
      <div className="flex items-start gap-3">
        <span className="flex-none grid place-items-center size-10 rounded-xl bg-marigold text-[#161B3A] text-[18px] font-black">
          ↑
        </span>
        <div className="min-w-0 flex-1">
          <p className="m-0 text-[16px] font-bold leading-snug">{t('updateTitle')}</p>
          <p className="m-0 mt-0.5 text-[14px] leading-snug opacity-75">
            {canDownload ? t('updateBody') : t('updateInChrome')}
          </p>
          {!canDownload && <p className="m-0 mt-1.5 font-mono text-[13px] break-all text-mist">{link}</p>}
        </div>
        <button
          type="button"
          onClick={later}
          aria-label={t('later')}
          className="flex-none -mr-1 -mt-1 grid place-items-center size-9 rounded-full opacity-70 hover:opacity-100"
        >
          <Cross size={16} />
        </button>
      </div>
      <div className="mt-3 flex gap-2">
        {canDownload ? (
          <a
            href={file}
            onClick={() => track('app_update')}
            className="flex-1 inline-flex items-center justify-center h-12 rounded-2xl bg-marigold text-[#161B3A] text-[16px] font-extrabold no-underline press"
          >
            {t('updateNow')}
          </a>
        ) : (
          <button
            type="button"
            onClick={() => {
              void navigator.clipboard
                ?.writeText(`https://${link}`)
                .then(() => setCopied(true))
                .catch(() => {});
            }}
            className="flex-1 inline-flex items-center justify-center h-12 rounded-2xl bg-marigold text-[#161B3A] text-[16px] font-extrabold press"
          >
            {copied ? t('copied') : t('copyLink')}
          </button>
        )}
        <button
          type="button"
          onClick={later}
          className="inline-flex items-center justify-center h-12 px-4 rounded-2xl text-[15px] font-bold opacity-80"
        >
          {t('later')}
        </button>
      </div>
    </aside>,
    document.body,
  );
}

const EN = {
  updateTitle: 'A new version of the app is ready',
  updateBody: 'The app now opens faster. Update once; your data stays as it is.',
  updateNow: 'Update now',
  updateInChrome: 'Open this link in Chrome, then tap the downloaded file:',
  copyLink: 'Copy link',
  copied: 'Copied',
  later: 'Later',
} as const;
const englishOf = (k: string) => (EN as Record<string, string>)[k] ?? k;
