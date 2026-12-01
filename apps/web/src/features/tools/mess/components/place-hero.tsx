import {
  type MessDto,
  SHOP_TYPE_TEXT,
  formatClock,
  formatMobile,
  shopOpenAt,
  toMinutes,
} from '@ss/contracts';
import type { ReactNode } from 'react';
import { buttonClass } from '../../../../shared/ui/button';
import { Phone } from '../../../../shared/ui/icons';
import { RatingBadge } from '../../../reviews/stars';
import { mealState } from './mess-grid';
import { KIND_LABEL } from './mess-picker';
import { ShareMessButton } from './share-link';

const telOf = (phone: string) => {
  const d = phone.replace(/\D/g, '');
  return d.length === 10 ? `+91${d}` : d ? `+${d}` : '';
};

/** Open or closed right now, from a shop's hours or a restaurant's meal times. */
export function openState(m: MessDto, nowMinutes: number): { open: boolean; text: string } | null {
  if (m.kind === 'hostel') return null;
  if (m.kind === 'shop') {
    if (!m.opens || !m.closes) return null;
    const open = shopOpenAt(m.opens, m.closes, nowMinutes);
    return {
      open,
      text: open
        ? `Open now · till ${formatClock(toMinutes(m.closes))}`
        : `Closed · opens ${formatClock(toMinutes(m.opens))}`,
    };
  }
  const now = m.meals.find((x) => mealState(x, nowMinutes) === 'now');
  if (now) return { open: true, text: `Serving now · till ${formatClock(toMinutes(now.end))}` };
  const next = m.meals.find((x) => mealState(x, nowMinutes) !== 'over');
  return { open: false, text: next ? `Opens ${formatClock(toMinutes(next.start))}` : 'Closed for today' };
}

/**
 * The top of a restaurant's, shop's or mess's page: who it is, its rating, whether it's open, its
 * best-known prices and what you can do (order, call, share), then one honest line about the menu.
 */
export function PlaceHero({
  mess,
  nowMinutes,
  picker,
  aside,
  onOrder,
  onReport,
}: {
  mess: MessDto;
  nowMinutes: number;
  /** The small "Change" control (another mess or shop). */
  picker?: ReactNode;
  /** Beside the name, e.g. the meal reminders switch. */
  aside?: ReactNode;
  /** Jump to ordering (restaurants and shops). */
  onOrder?: () => void;
  onReport?: () => void;
}) {
  const shop = mess.kind === 'shop';
  const type = shop ? SHOP_TYPE_TEXT[mess.shopType || 'general'] : null;
  const state = openState(mess, nowMinutes);
  const tel = telOf(mess.phone);
  const hasCard = mess.order.some((s) => s.items.length > 0) || (shop && mess.shopType === 'printing');
  const prices = mess.prices
    .split('·')
    .map((p) => p.trim())
    .filter(Boolean);
  const emoji = type?.emoji ?? (mess.kind === 'hostel' ? '🍛' : '🍽️');

  return (
    <header className="flex flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div className="flex items-start gap-4 min-w-0">
          <span
            aria-hidden="true"
            className="grid size-14 sm:size-16 flex-none place-items-center rounded-2xl bg-surface text-[28px] sm:text-[32px] [box-shadow:inset_0_0_0_1px_var(--line)]"
          >
            {emoji}
          </span>
          <div className="flex flex-col gap-1.5 min-w-0">
            <h2 className="m-0 font-display font-extrabold text-[clamp(26px,4vw,36px)] leading-[1.05] tracking-[-0.035em] text-ink [overflow-wrap:anywhere]">
              {mess.name}
            </h2>
            <p className="m-0 text-[15px] text-ink2">
              {type ? type.name : KIND_LABEL[mess.kind]}
              {mess.place ? ` · ${mess.place}` : ''}
            </p>
            {(mess.rating || state) && (
              <p className="m-0 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[13.5px]">
                <RatingBadge rating={mess.rating} />
                {state && (
                  <span
                    className={`inline-flex items-center gap-1.5 font-semibold ${state.open ? 'text-teal-text' : 'text-ink2'}`}
                  >
                    <span
                      aria-hidden="true"
                      className={`size-2 rounded-full ${state.open ? 'bg-teal' : 'bg-line'}`}
                    />
                    {state.text}
                  </span>
                )}
              </p>
            )}
          </div>
        </div>
        {aside && <div className="print:hidden">{aside}</div>}
      </div>

      {prices.length > 0 && (
        <ul aria-label="Prices" className="m-0 p-0 list-none flex flex-wrap gap-2">
          {prices.map((p) => (
            <li
              key={p}
              className="rounded-full bg-surface px-3.5 py-1.5 text-[14.5px] font-semibold text-ink [box-shadow:inset_0_0_0_1px_var(--line)]"
            >
              {p}
            </li>
          ))}
        </ul>
      )}

      <div className="flex flex-wrap items-center gap-2 print:hidden">
        {onOrder && hasCard && (
          <button type="button" onClick={onOrder} className={buttonClass('brand', 'sm')}>
            {mess.ordersOpen ? 'Order now' : shop ? 'See items & prices' : 'Menu & prices'}
          </button>
        )}
        {tel && mess.kind !== 'hostel' && (
          <a
            href={`tel:${tel}`}
            className={buttonClass('outline', 'sm')}
            aria-label={`Call ${formatMobile(tel.replace(/^\+91/, ''))}`}
          >
            <Phone size={15} /> Call
          </a>
        )}
        <ShareMessButton slug={mess.slug} name={mess.name} label="Share" />
        {picker}
      </div>

      {(mess.note || mess.kind !== 'shop') && (
        <p
          role="note"
          className="m-0 max-w-[820px] border-l-4 border-marigold pl-3 text-[14px] leading-relaxed text-ink2"
        >
          {mess.kind === 'shop' ? (
            <span className="text-ink">{mess.note}</span>
          ) : mess.source === 'owner' ? (
            <>
              <strong className="text-ink">Menu as given by the owner.</strong> Dishes and prices can change.
              {mess.note ? ` ${mess.note}` : ''}
            </>
          ) : (
            <>
              <strong className="text-ink">This may not be exactly what's served.</strong> It's typed from the
              notice board; <span className="font-semibold text-marigold-text">dishes marked ?</span> were
              hard to read.
            </>
          )}{' '}
          {onReport && (
            <button
              type="button"
              onClick={onReport}
              className="font-semibold text-ink underline underline-offset-4 decoration-line hover:decoration-ink"
            >
              Something changed? Tell us
            </button>
          )}
        </p>
      )}
    </header>
  );
}

/** The sections of a restaurant's or shop's page, as tabs that stay in reach while scrolling. */
export function PlaceTabs<T extends string>({
  tabs,
  value,
  onChange,
}: {
  tabs: [T, string][];
  value: T;
  onChange: (t: T) => void;
}) {
  return (
    <div className="border-b border-line print:hidden">
      <div role="tablist" aria-label="Sections" className="flex gap-1 overflow-x-auto [scrollbar-width:none]">
        {tabs.map(([k, label]) => (
          <button
            key={k}
            type="button"
            role="tab"
            aria-selected={value === k}
            onClick={() => onChange(k)}
            className={`flex-none h-12 px-4 text-[15px] font-semibold border-0 border-b-[3px] -mb-px bg-transparent cursor-pointer whitespace-nowrap ${
              value === k ? 'border-teal text-ink' : 'border-transparent text-ink2 hover:text-ink'
            }`}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
