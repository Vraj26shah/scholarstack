import { type MessSummaryDto, SHOP_TYPES, SHOP_TYPE_TEXT, type ShopType, campusClock } from '@ss/contracts';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useMemo, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { api } from '../../../lib/api';
import { ErrorState, Skeleton } from '../../../shared/ui/feedback';
import { ChevronLeft } from '../../../shared/ui/icons';
import { PlaceReviews } from '../../reviews/place-reviews';
import { RatingBadge } from '../../reviews/stars';
import { ToolHeader } from '../core/ui';
import { OrderPanel } from '../mess/components/order-panel';
import { PlaceHero, PlaceTabs, openState } from '../mess/components/place-hero';

function useCampusClock() {
  const [now, setNow] = useState(() => campusClock(new Date()));
  useEffect(() => {
    const t = window.setInterval(() => setNow(campusClock(new Date())), 30_000);
    return () => window.clearInterval(t);
  }, []);
  return now;
}

type Filter = 'all' | ShopType;

/** One shop in the list: what it sells, where, its rating and whether it's taking orders. */
function ShopCard({ shop, onOpen }: { shop: MessSummaryDto; onOpen: () => void }) {
  const type = SHOP_TYPE_TEXT[(shop.shopType || 'general') as ShopType];
  return (
    <li>
      <button
        type="button"
        onClick={onOpen}
        className="press group w-full h-full text-left flex items-start gap-4 rounded-2xl bg-surface p-4 sm:p-5 border-0 cursor-pointer [box-shadow:inset_0_0_0_1px_var(--line)] hover:[box-shadow:inset_0_0_0_1.5px_var(--ink2)] transition-shadow"
      >
        <span
          aria-hidden="true"
          className="grid size-14 flex-none place-items-center rounded-2xl bg-sunk text-[28px]"
        >
          {type.emoji}
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="text-[17px] font-bold leading-snug text-ink [overflow-wrap:anywhere]">
            {shop.name}
          </span>
          <span className="text-[13.5px] text-ink2">
            {type.name}
            {shop.place ? ` · ${shop.place}` : ''}
          </span>
          <span className="mt-1 flex flex-wrap items-center gap-2">
            <RatingBadge rating={shop.rating} />
            {shop.ordersOpen ? (
              <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-teal-text">
                <span aria-hidden="true" className="size-2 rounded-full bg-teal" /> Taking orders
              </span>
            ) : (
              <span className="text-[13px] font-semibold text-ink2">Not taking orders now</span>
            )}
            {!shop.published && (
              <span className="rounded-full bg-marigold-soft px-2 py-0.5 text-[11.5px] font-semibold text-marigold-text">
                Draft
              </span>
            )}
          </span>
        </span>
      </button>
    </li>
  );
}

/**
 * Campus shops: printing & xerox, snacks, stationery and general stores near campus. Pick a shop,
 * order (printing shops take a file), track it and chat, then rate it. The same orders, Partner
 * app and fees as restaurants.
 */
export default function ShopsTool() {
  const [params, setParams] = useSearchParams();
  const { hash } = useLocation();
  const clock = useCampusClock();
  const tomorrow = useMemo(
    () => new Date(Date.parse(`${clock.date}T00:00:00Z`) + 86_400_000).toISOString().slice(0, 10),
    [clock.date],
  );
  const [filter, setFilter] = useState<Filter>('all');
  const all = useQuery({ queryKey: ['messes'], queryFn: api.messes, staleTime: 60_000 });
  const shops = useMemo(() => (all.data ?? []).filter((m) => m.kind === 'shop'), [all.data]);
  const chosen = params.get('shop');
  const slug = chosen && shops.some((s) => s.slug === chosen) ? chosen : null;
  const shop = useQuery({
    queryKey: ['mess', slug],
    queryFn: () => api.mess(slug!),
    enabled: !!slug,
    staleTime: 60_000,
  });
  const m = slug ? shop.data : undefined;
  const tabParam = params.get('tab');
  const tab: 'order' | 'reviews' = tabParam === 'reviews' && !hash.startsWith('#order') ? 'reviews' : 'order';
  const open = (s: string | null, t?: 'order' | 'reviews') =>
    setParams(s ? { shop: s, ...(t && t !== 'order' ? { tab: t } : {}) } : {}, { replace: !s });

  // A shop's page view counts for its owner's insights: once per shop per day on this tab.
  useEffect(() => {
    if (!m) return;
    const key = `ss_viewed_${m.slug}_${clock.date}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, '1');
    void api.messView(m.slug).catch(() => {});
  }, [m, clock.date]);

  // Back from signing in: bring the order slip into view once the shop is on screen.
  useEffect(() => {
    if (!m || !hash || hash.length < 2) return;
    const t = window.setTimeout(
      () => document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView({ block: 'start' }),
      200,
    );
    return () => window.clearTimeout(t);
  }, [m, hash]);

  const types = SHOP_TYPES.filter((t) => shops.some((s) => (s.shopType || 'general') === t));
  const shown = shops.filter((s) => filter === 'all' || (s.shopType || 'general') === filter);

  return (
    <div className="flex flex-col gap-6">
      <ToolHeader
        title="Campus shops"
        lead="Printing, snacks and stationery near campus. Send your file or order, then collect it or get it delivered."
        footnote="Ordering needs you signed in."
        compactOnPhone={!!m}
      />

      {!slug &&
        (all.isLoading ? (
          <div className="grid gap-3 sm:grid-cols-2">
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
          </div>
        ) : all.isError ? (
          <ErrorState
            title="Couldn't load the shops"
            message="Check your connection and try again."
            onRetry={() => all.refetch()}
          />
        ) : !shops.length ? (
          <div className="flex flex-col gap-1 max-w-[560px]">
            <p className="m-0 text-[18px] font-bold text-ink">No shops yet</p>
            <p className="m-0 text-[15px] text-ink2">
              Shops near campus are being added. Run one? Tell us from the Help page and we'll set you up.
            </p>
          </div>
        ) : (
          <>
            {types.length > 1 && (
              <div
                role="radiogroup"
                aria-label="What you need"
                className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
              >
                {(['all', ...types] as Filter[]).map((t) => (
                  <button
                    key={t}
                    type="button"
                    role="radio"
                    aria-checked={filter === t}
                    onClick={() => setFilter(t)}
                    className={`h-10 flex-none whitespace-nowrap rounded-full px-4 text-[14px] font-semibold ${
                      filter === t
                        ? 'bg-ink text-bg'
                        : 'bg-surface text-ink [box-shadow:inset_0_0_0_1px_var(--line)]'
                    }`}
                  >
                    {t === 'all' ? 'All shops' : `${SHOP_TYPE_TEXT[t].emoji} ${SHOP_TYPE_TEXT[t].name}`}
                  </button>
                ))}
              </div>
            )}
            <ul className="m-0 p-0 list-none grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {shown.map((s) => (
                <ShopCard key={s.slug} shop={s} onOpen={() => open(s.slug)} />
              ))}
            </ul>
          </>
        ))}

      {slug && shop.isLoading && <Skeleton className="h-80" />}
      {slug && shop.isError && (
        <ErrorState
          title="Couldn't load this shop"
          message="Check your connection and try again."
          onRetry={() => shop.refetch()}
        />
      )}

      {m && (
        <>
          <button
            type="button"
            onClick={() => open(null)}
            className="self-start inline-flex items-center gap-1 border-0 bg-transparent p-0 text-[14px] font-semibold text-ink2 hover:text-ink cursor-pointer"
          >
            <ChevronLeft size={16} /> All shops
          </button>
          <PlaceHero mess={m} nowMinutes={clock.minutes} onOrder={() => open(m.slug, 'order')} />
          {(() => {
            const state = openState(m, clock.minutes);
            return state && !state.open && m.ordersOpen ? (
              <p className="m-0 rounded-xl bg-marigold-soft px-4 py-3 text-[14px] text-marigold-text">
                <strong>The shop is closed right now.</strong> You can still order; they'll see it when they
                open.
              </p>
            ) : null;
          })()}
          <PlaceTabs
            value={tab}
            onChange={(t) => open(m.slug, t)}
            tabs={[
              ['order', m.ordersOpen ? 'Order' : 'Items & prices'],
              ['reviews', m.rating ? `Reviews · ★ ${m.rating.average.toFixed(1)}` : 'Reviews'],
            ]}
          />
          {tab === 'order' ? (
            <OrderPanel mess={m} today={clock.date} tomorrow={tomorrow} nowMinutes={clock.minutes} />
          ) : (
            <PlaceReviews slug={m.slug} name={m.name} />
          )}
        </>
      )}
    </div>
  );
}
