import { formatMobile } from '@ss/contracts';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { api } from '../../lib/api';
import { isNativeApp } from '../../lib/app-mode';
import { useFoodLive } from '../../lib/food-live';
import { signInPath } from '../../lib/return-to';
import { useSession } from '../../lib/session';
import { useTheme } from '../../lib/theme';
import { Page } from '../../shared/ui/chrome';
import {
  AskBubble,
  Bowl,
  Cross,
  Devices,
  DownloadIcon,
  Lock,
  Mail,
  Moon,
  Phone,
  ShelfIcon,
  Sun,
  Toolbox,
  Upload,
  User,
} from '../../shared/ui/icons';
import { usePhoneStatus } from '../tools/mess/components/phone-check';
import { AppHero, AppScreen, Row, RowGroup, card } from './app-ui';

/** /app/me: you, your orders and notes, settings, help. */
export default function MePage() {
  const { status, me, signOut } = useSession();
  const { theme, choice, setChoice } = useTheme();
  const owned = useQuery({
    queryKey: ['owned-messes', me?.id ?? ''],
    queryFn: api.ownedMesses,
    enabled: status === 'ready' && !!me && !me.isAdmin,
  });
  const runsRestaurant = (owned.data?.length ?? 0) > 0;
  const food = useFoodLive();
  const phone = usePhoneStatus(status === 'ready' && !!me);
  const showPhone = !!phone.data && (phone.data.available || !!phone.data.phone);
  const first = me?.fullName || me?.email.split('@')[0]?.split(/[._\d]/)[0] || '';
  const name = first ? first.charAt(0).toUpperCase() + first.slice(1) : '';

  return (
    <Page>
      <AppScreen>
        {status === 'ready' && me ? (
          <section className={`${card} mt-5 p-4 flex items-center gap-4`}>
            <span className="size-14 flex-none rounded-full grid place-items-center bg-brand text-white font-display text-[24px] font-bold">
              {(name || 'Y').slice(0, 1)}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-display text-[22px] font-bold leading-tight tracking-[-0.02em] truncate">
                {name || 'You'}
              </span>
              <span className="block text-[13.5px] text-ink2 truncate">{me.email}</span>
            </span>
          </section>
        ) : (
          <AppHero
            eyebrow="Scholars Stack"
            title="Sign in"
            sub="Use your college email: your notes, orders and reminders on every device."
          >
            <Link
              to={signInPath('/app/me')}
              className="inline-flex items-center h-11 px-5 rounded-full bg-brand text-white text-[15px] font-bold no-underline"
            >
              Sign in
            </Link>
          </AppHero>
        )}

        <RowGroup title="Yours">
          {food && (
            <Row
              to="/my-orders"
              icon={<Bowl size={21} />}
              title="Food orders"
              hint="Track, chat, order again"
            />
          )}
          <Row to="/shelf" icon={<ShelfIcon size={21} />} title="My shelf" hint="Notes you own" />
          <Row
            to="/contribute"
            icon={<Upload size={21} />}
            title="Contribute & earn"
            hint="Upload notes, see earnings"
          />
          {runsRestaurant && (
            <Row
              to="/partner"
              icon={<Toolbox size={21} />}
              title="My restaurant"
              hint="Orders, menu and sales"
            />
          )}
          {me?.isAdmin && <Row to="/admin" icon={<Lock size={21} />} title="Admin" />}
        </RowGroup>

        <RowGroup title="Settings">
          <li className="relative px-4 py-3.5 after:absolute after:left-14 after:right-0 after:bottom-0 after:h-px after:bg-line/70">
            <div className="flex items-center gap-4">
              <span className="grid place-items-center size-6 flex-none text-brand dark:text-mist">
                {theme === 'dark' ? <Moon size={21} /> : <Sun size={21} />}
              </span>
              <span className="flex-1 min-w-0 text-[16px] font-semibold leading-tight text-ink">
                Appearance
              </span>
            </div>
            <div
              role="radiogroup"
              aria-label="Appearance"
              className="mt-3 ml-10 grid grid-cols-3 gap-1 rounded-xl bg-sunk p-1"
            >
              {(
                [
                  ['system', 'System'],
                  ['light', 'Light'],
                  ['dark', 'Dark'],
                ] as const
              ).map(([c, label]) => (
                <button
                  key={c}
                  type="button"
                  role="radio"
                  aria-checked={choice === c}
                  onClick={() => setChoice(c)}
                  className={`h-9 rounded-lg text-[14px] font-semibold border-0 cursor-pointer transition-colors ${choice === c ? 'bg-surface text-ink shadow-[0_0_0_1px_var(--line)]' : 'bg-transparent text-ink2'}`}
                >
                  {label}
                </button>
              ))}
            </div>
            {choice === 'system' && (
              <p className="m-0 mt-2 ml-10 text-[12.5px] text-ink2">
                Follows your phone’s light or dark setting.
              </p>
            )}
          </li>
          {status === 'ready' && (
            <>
              {showPhone && (
                <Row
                  to="/account#phone"
                  icon={<Phone size={21} />}
                  title="Mobile number"
                  hint={
                    phone.data?.phone
                      ? `${formatMobile(phone.data.phone)} · ✓ Verified`
                      : phone.data?.whatsapp
                        ? 'Not checked yet · verify free with WhatsApp'
                        : 'Not checked yet'
                  }
                />
              )}
              <Row to="/account" icon={<Devices size={21} />} title="Devices" hint="Where you’re signed in" />
              <Row to="/account#emails" icon={<Mail size={21} />} title="Email updates" />
            </>
          )}
        </RowGroup>

        {!isNativeApp() && (
          <RowGroup>
            <Row
              to="/get-app"
              icon={<DownloadIcon size={21} />}
              title="Get the Android app"
              hint="Reminders that ring even when closed"
            />
          </RowGroup>
        )}

        <RowGroup title="Help">
          <Row to="/help" icon={<AskBubble size={21} />} title="Help & suggestions" />
          <Row to="/contact" icon={<User size={21} />} title="Contact us" />
          <Row to="/terms" icon={<ShelfIcon size={21} />} title="Terms" />
          <Row to="/privacy" icon={<Lock size={21} />} title="Privacy" />
        </RowGroup>

        {status === 'ready' && (
          <RowGroup>
            <Row
              onClick={() => {
                if (window.confirm('Sign out of Scholars Stack on this phone?')) void signOut();
              }}
              icon={<Cross size={21} />}
              title="Sign out"
              danger
            />
          </RowGroup>
        )}
        <p className="m-0 px-1 text-center text-[12px] text-ink2">
          Scholars Stack · an independent student project, not affiliated with VIT Bhopal University.
        </p>
      </AppScreen>
    </Page>
  );
}
