import {
  DEFAULT_PRINT_RATES,
  type MessBlockDto,
  type MessDto,
  type MessKind,
  type MessOrderDto,
  type MessOrderStatus,
  OPEN_MESS_ORDER,
  ORDER_TIMERS,
  type OwnedMessDto,
  type OwnerMessInput,
  TIFFIN_MAKEUP_DAYS,
  TIFFIN_PLAN_TEXT,
  type TiffinRowDto,
  formatMobile,
  offerProblem,
} from '@ss/contracts';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api, friendly } from '../../lib/api';
import { useLeaveWhenHidden } from '../../lib/presence';
import { Button } from '../../shared/ui/button';
import { Page } from '../../shared/ui/chrome';
import { ErrorState, Skeleton } from '../../shared/ui/feedback';
import { Bell, Phone } from '../../shared/ui/icons';
import { useSectionSwipe } from '../../shared/ui/swipe';
import { useAccountAlerts } from '../chat/alerts';
import { useLive, usePushWhileOpen } from '../chat/live';
import { ChatButton, OrderChat } from '../chat/order-chat';
import { OwnerFees } from '../fees/fee-statement';
import { DetailsEditor } from '../restaurant/details-editor';
import { InsightsTab } from '../restaurant/insights-tab';
import { MenuCardEditor, menuCardProblems } from '../restaurant/menu-card-editor';
import { OffersEditor } from '../restaurant/offers-editor';
import { placeLink, rupees } from '../restaurant/shared';
import { WeekChartEditor } from '../restaurant/week-chart-editor';
import { OrderRatings, OwnerReviews } from '../reviews/owner-reviews';
import { RestaurantLink } from '../tools/mess/components/share-link';
import { CodeEntry, HANDOVER_EN, RestaurantCode, ownerHandoverText } from './handover';
import { trustText } from './pay-first';
import { PrintFileButton } from './print-file';

const clock = (iso: string) =>
  new Date(iso).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' });
const minsAgo = (iso: string) => Math.max(0, Math.round((Date.now() - Date.parse(iso)) / 60_000));

/** A short two-note chime, made in the browser (no file to load). Needs one tap on the page first. */
function chime() {
  try {
    const Ctx =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    [880, 1320].forEach((f, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.value = f;
      o.connect(g);
      g.connect(ctx.destination);
      const t = ctx.currentTime + i * 0.18;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.25, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
      o.start(t);
      o.stop(t + 0.4);
    });
    navigator.vibrate?.([120, 60, 120]);
  } catch {
    // no sound in this browser
  }
}

const COLUMNS: { status: MessOrderStatus; title: string; empty: string }[] = [
  { status: 'placed', title: 'New', empty: 'New orders appear here by themselves.' },
  { status: 'accepted', title: 'Making', empty: 'Accepted orders wait here.' },
  { status: 'ready', title: 'Ready', empty: 'Mark an order ready when it leaves the kitchen.' },
];

const DECLINE = ['Sold out', 'Closed now', 'Too far to deliver'];
/** Cancelling after accepting: the usual reasons. */
const CANCEL = ['Ran out of an item', 'Kitchen closed', "Can't deliver now", "Couldn't reach you"];
const ACCEPT = ['Ready in 15 min', 'Ready in 30 min'];

/** One kitchen ticket: what, for whom, the student's number, and the next step. */
function Ticket({ order, fresh, onChat }: { order: MessOrderDto; fresh: boolean; onChat: () => void }) {
  const qc = useQueryClient();
  const [declining, setDeclining] = useState(false);
  const [reason, setReason] = useState('');
  const move = useMutation({
    mutationFn: ({ status, note }: { status: MessOrderStatus; note?: string }) =>
      api.ownerSetOrder(order.id, status, note),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['owner-orders', order.messSlug] }),
  });
  const paid = useMutation({
    mutationFn: () => api.ownerConfirmPaid(order.id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['owner-orders', order.messSlug] }),
  });
  const missed = useMutation({
    mutationFn: () => api.ownerNoShow(order.id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['owner-orders', order.messSlug] }),
  });
  const [askMissed, setAskMissed] = useState(false);
  const handover = useMutation({
    mutationFn: (h: { code?: string; withoutCode?: boolean }) => api.ownerHandover(order.id, h),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['owner-orders', order.messSlug] }),
  });
  const waitingPay = order.status === 'placed' && (order.payment === 'due' || order.payment === 'claimed');
  const trust = trustText(order.trust);
  const late = order.status === 'placed' && !waitingPay && minsAgo(order.createdAt) >= 3;
  const cancelsIn = Math.max(
    0,
    Math.ceil((Date.parse(order.createdAt) + ORDER_TIMERS.autoCancelAfterMs - Date.now()) / 60_000),
  );

  return (
    <article
      aria-label={`Order ${order.code}`}
      className={`flex flex-col gap-3 rounded-2xl bg-surface p-4 [box-shadow:inset_0_0_0_1px_var(--line)] ${fresh ? 'animate-[pulse_1.2s_ease-in-out_3]' : ''} ${late ? '[box-shadow:inset_0_0_0_2px_var(--marigold)]' : ''}`}
    >
      <header className="flex items-baseline justify-between gap-2">
        <span className="font-display text-[28px] leading-none font-extrabold tracking-[-0.02em] text-ink">
          {order.code}
        </span>
        <span className="text-[13px] text-ink2 tabular-nums">
          {clock(order.createdAt)} · {minsAgo(order.createdAt)} min
        </span>
      </header>
      {order.tiffin && (
        <p className="m-0 rounded-lg bg-marigold-soft px-3 py-2 text-[13.5px] font-semibold text-marigold-text">
          Tiffin plan · {TIFFIN_PLAN_TEXT[order.tiffin.plan]} · {order.tiffin.startsOn} to{' '}
          {order.tiffin.endsOn}
        </p>
      )}
      <p className="m-0 flex flex-wrap gap-x-3 text-[12px] font-semibold uppercase tracking-[0.12em] text-ink">
        {order.mode === 'delivery' ? 'Delivery' : 'Pickup'}
        {order.status === 'placed' && !waitingPay && order.payment !== 'paid' && (
          <span className={late ? 'text-marigold-text' : 'text-ink2'}>
            Answer within {cancelsIn} min or it cancels
          </span>
        )}
      </p>
      {order.payment === 'due' && order.status === 'placed' && (
        <p className="m-0 rounded-lg bg-sunk px-3 py-2 text-[13.5px] text-ink">
          <strong>Paid first by UPI.</strong> Waiting for {order.name} to pay. Don't start it yet.
        </p>
      )}
      {order.payment === 'claimed' && order.status === 'placed' && (
        <div className="flex flex-col gap-2 rounded-lg bg-marigold-soft px-3 py-2.5 text-[13.5px] text-marigold-text">
          <p className="m-0">
            <strong>
              {order.name} says they paid {rupees(order.total)}.
            </strong>{' '}
            Check your own UPI app or bank SMS (never a screenshot), then confirm.
          </p>
          <Button size="sm" disabled={paid.isPending} onClick={() => paid.mutate()} className="self-start">
            {paid.isPending ? 'Saving…' : 'Payment received'}
          </Button>
        </div>
      )}
      {order.payment === 'paid' && (
        <p className="m-0 text-[13.5px] font-semibold text-teal-text">Paid by UPI ✓</p>
      )}
      <ul className="m-0 p-0 list-none flex flex-col gap-1 text-[15px] text-ink">
        {order.lines.map((l) => (
          <li key={`${l.name}${l.detail}`} className="flex flex-wrap justify-between gap-x-3 gap-y-1.5">
            <span className="min-w-0 flex-1">
              <strong className="tabular-nums">{l.qty} ×</strong>{' '}
              {l.file ? l.name : l.detail ? l.detail.split(':')[0] : l.name}
              {l.detail && (
                <span className="block text-[13px] text-ink2">
                  {l.file ? l.detail : l.detail.split(':').slice(1).join(':').trim()}
                </span>
              )}
            </span>
            <span className="shrink-0 tabular-nums text-ink2">{rupees(l.qty * l.price)}</span>
            {l.file && (
              <span className="basis-full">
                <PrintFileButton slug={order.messSlug} line={l} label={`Open ${l.fileName || 'file'}`} />
              </span>
            )}
          </li>
        ))}
      </ul>
      {order.note && (
        <p className="m-0 border-l-[3px] border-marigold pl-2 text-[14px] text-ink">“{order.note}”</p>
      )}
      {order.discount > 0 && (
        <div className="flex justify-between text-[14px] text-teal-text">
          <span>🏷️ Offer {order.offer}</span>
          <span className="tabular-nums font-semibold">−{rupees(order.discount)}</span>
        </div>
      )}
      <div className="flex justify-between border-t border-dashed border-ink2/40 pt-2 text-[16px] font-bold text-ink">
        <span>{order.discount > 0 ? 'To collect' : 'Total'}</span>
        <span className="tabular-nums">{rupees(order.total)}</span>
      </div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="text-[14px] leading-relaxed text-ink min-w-0">
          <p className="m-0 font-semibold">{order.name}</p>
          {trust && (
            <p className={`m-0 text-[13px] ${trust.bad ? 'font-semibold text-blush-text' : 'text-ink2'}`}>
              {trust.text}
            </p>
          )}
          {order.mode === 'delivery' && <p className="m-0">{order.address}</p>}
          {order.phone ? (
            <a href={`tel:+91${order.phone}`} className="font-semibold text-ink tabular-nums no-underline">
              {formatMobile(order.phone)}
            </a>
          ) : (
            order.status === 'placed' && (
              <p className="m-0 text-[13px] text-ink2">Their number shows once you accept. Chat meanwhile.</p>
            )
          )}
        </div>
        <div className="flex items-center gap-3">
          <ChatButton unread={order.unread} onClick={onChat} />
          {order.phone && (
            <a
              href={`tel:+91${order.phone}`}
              aria-label={`Call ${order.name}`}
              className="grid place-items-center w-10 h-10 rounded-full border-[1.5px] border-line text-ink no-underline hover:border-ink2"
            >
              <Phone size={17} />
            </a>
          )}
        </div>
      </div>
      {order.last && order.last.sender !== 'system' && (
        <button
          type="button"
          onClick={onChat}
          className="text-left border-0 bg-sunk rounded-lg px-3 py-2 text-[13.5px] text-ink truncate cursor-pointer"
        >
          <strong>{order.last.sender === 'owner' ? 'You' : order.name}:</strong> {order.last.body}
        </button>
      )}

      {(move.error || paid.error || missed.error || handover.error) && (
        <p role="alert" className="m-0 text-[13px] text-blush-text">
          {friendly(move.error ?? paid.error ?? missed.error ?? handover.error)}
        </p>
      )}
      {order.dispute && (
        <p className="m-0 rounded-lg bg-blush px-3 py-2 text-[13.5px] font-semibold text-blush-text">
          {ownerHandoverText(order)?.text}
        </p>
      )}
      {order.status === 'placed' && !declining && (
        <div className="flex flex-col gap-2">
          <div className="flex gap-2">
            <Button
              className="flex-1"
              disabled={move.isPending || waitingPay}
              onClick={() => move.mutate({ status: 'accepted' })}
            >
              {order.tiffin ? 'Accept tiffin plan' : 'Accept'}
            </Button>
            <Button variant="outline" disabled={move.isPending} onClick={() => setDeclining(true)}>
              Decline
            </Button>
          </div>
          <div className={`flex flex-wrap gap-1.5 ${order.tiffin || waitingPay ? 'hidden' : ''}`}>
            {ACCEPT.map((n) => (
              <button
                key={n}
                type="button"
                disabled={move.isPending}
                onClick={() => move.mutate({ status: 'accepted', note: n })}
                className="h-8 rounded-full border border-line px-3 text-[13px] font-semibold text-ink2 hover:text-ink hover:border-ink2"
              >
                Accept · {n.replace('Ready in ', '')}
              </button>
            ))}
          </div>
        </div>
      )}
      {declining && (
        <form
          className="flex flex-col gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (reason.trim().length >= 3) move.mutate({ status: 'rejected', note: reason.trim() });
          }}
        >
          <span className="text-[13px] font-semibold text-ink2">
            {order.status === 'placed' ? 'Tell the student why' : 'Cancel this order? Tell the student why'}
          </span>
          {(order.payment === 'paid' || order.payment === 'claimed') && (
            <span className="text-[13px] font-semibold text-blush-text">
              They paid {rupees(order.total)} by UPI: return it if you cancel.
            </span>
          )}
          <div className="flex flex-wrap gap-1.5">
            {(order.status === 'placed' ? DECLINE : CANCEL).map((r) => (
              <button
                key={r}
                type="button"
                aria-pressed={reason === r}
                onClick={() => setReason(r)}
                className={`h-8 rounded-full border px-3 text-[13px] font-semibold ${reason === r ? 'border-ink bg-ink text-bg' : 'border-line text-ink2'}`}
              >
                {r}
              </button>
            ))}
          </div>
          <input
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            maxLength={120}
            placeholder="Or type a reason"
            aria-label="Reason"
            className="h-10 rounded-lg border-[1.5px] border-line bg-surface px-3 text-[14px] outline-none focus:border-teal"
          />
          <div className="flex gap-2">
            <Button type="submit" variant="ink" disabled={reason.trim().length < 3 || move.isPending}>
              {order.status === 'placed' ? 'Decline order' : 'Cancel order'}
            </Button>
            <Button variant="ghost" onClick={() => setDeclining(false)}>
              Back
            </Button>
          </div>
        </form>
      )}
      {order.status === 'accepted' && !declining && (
        <Button
          disabled={move.isPending}
          onClick={() => move.mutate({ status: 'ready', note: order.ownerNote })}
        >
          {order.mode === 'delivery' ? 'Ready · out for delivery' : 'Ready for pickup'}
        </Button>
      )}
      {order.status === 'ready' && !declining && (
        <div className="flex flex-col gap-1.5">
          <span className="text-[13px] font-semibold text-ink2">
            {order.mode === 'delivery' ? 'Delivered?' : 'Picked up?'} Type the code on {order.name}'s phone.
          </span>
          <CodeEntry
            labels={HANDOVER_EN}
            busy={handover.isPending}
            onCode={(code) => handover.mutate({ code })}
            onWithout={() => handover.mutate({ withoutCode: true })}
            buttonClass="press inline-flex h-11 items-center justify-center gap-1.5 rounded-xl bg-ink px-4 text-[14.5px] font-semibold text-bg cursor-pointer"
            quietClass="border-0 bg-transparent p-0 text-[13.5px] font-semibold text-ink2 underline underline-offset-4 cursor-pointer"
          />
        </div>
      )}
      {(order.status === 'accepted' || order.status === 'ready') && !order.tiffin && !declining && (
        <RestaurantCode code={order.restaurantCode} />
      )}
      {(order.status === 'accepted' || order.status === 'ready') && !declining && !askMissed && (
        <div className="flex flex-wrap gap-x-5 gap-y-2">
          {!order.tiffin && (
            <button
              type="button"
              onClick={() => setAskMissed(true)}
              className="border-0 bg-transparent p-0 text-[13.5px] font-semibold text-ink2 underline underline-offset-4 cursor-pointer"
            >
              Didn't collect
            </button>
          )}
          {/* Once it's ready (at the counter or out for delivery) it can't be cancelled. */}
          {order.status === 'accepted' && (
            <button
              type="button"
              onClick={() => {
                setReason('');
                setDeclining(true);
              }}
              className="border-0 bg-transparent p-0 text-[13.5px] font-semibold text-blush-text underline underline-offset-4 cursor-pointer"
            >
              Cancel this order
            </button>
          )}
        </div>
      )}
      {askMissed && (
        <div className="flex flex-col gap-2 rounded-lg bg-sunk px-3 py-2.5">
          <p className="m-0 text-[13.5px] text-ink">
            {order.name} never collected it? It counts on their record at every restaurant: after 2 they pay
            first, after 3 they can't order for a while.
          </p>
          <div className="flex gap-2">
            <Button size="sm" variant="ink" disabled={missed.isPending} onClick={() => missed.mutate()}>
              {missed.isPending ? 'Saving…' : 'Yes, not collected'}
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setAskMissed(false)}>
              Back
            </Button>
          </div>
        </div>
      )}
    </article>
  );
}

/** The live order board: new → making → ready, with today's count and takings. */
/** "Alerts on this phone": push notifications for new orders and messages, even with the page closed. */
function AlertsCard() {
  const a = useAccountAlerts();
  if (!a.configured || a.support === 'unsupported') return null;
  return (
    <div
      className={`flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl px-4 py-3 text-[14.5px] ${a.on ? 'bg-sunk text-ink' : 'bg-marigold-soft text-marigold-text'}`}
    >
      <Bell size={18} />
      <span className="flex-1 min-w-[220px]">
        {a.on ? (
          <>
            <strong>Alerts are on for this device.</strong> New orders and messages reach you even when this
            page is closed.
          </>
        ) : a.support === 'ios-install' ? (
          <>
            <strong>On iPhone:</strong> tap Share › Add to Home Screen, open the site from there, then turn
            alerts on.
          </>
        ) : a.support === 'blocked' ? (
          <>
            <strong>Notifications are blocked</strong> for this site. Allow them in your browser's site
            settings to hear new orders.
          </>
        ) : (
          <>
            <strong>Turn on alerts on this phone</strong> so you never miss an order, even with the page
            closed.
          </>
        )}
      </span>
      {!a.on && a.support === 'ok' && (
        <Button size="sm" variant="ink" disabled={a.busy} onClick={() => void a.enable()}>
          {a.busy ? 'Turning on…' : 'Turn on alerts'}
        </Button>
      )}
      {a.error && <span className="basis-full text-blush-text">{a.error}</span>}
    </div>
  );
}

function Board({
  mess,
  orders,
  onChat,
}: {
  mess: OwnedMessDto;
  orders: ReturnType<typeof useOwnerOrders>;
  onChat: (id: string) => void;
}) {
  const [sound, setSound] = useState(() => localStorage.getItem('ss_owner_sound') === '1');
  // Each order's last known status: new orders light up, and a cancellation by the student (or the
  // 10-minute timer) is announced on the board, so nobody cooks a cancelled order. Several
  // arriving in one refresh are all handled together (one chime, every one listed).
  const seen = useRef<Map<string, MessOrderStatus> | null>(null);
  const [fresh, setFresh] = useState<Set<string>>(new Set());
  const [cancelled, setCancelled] = useState<MessOrderDto[]>([]);
  useEffect(() => {
    if (!orders.data) return;
    const before = seen.current;
    seen.current = new Map(orders.data.map((o) => [o.id, o.status]));
    if (!before) return;
    const added = orders.data.filter((o) => o.status === 'placed' && !before.has(o.id)).map((o) => o.id);
    const gone = orders.data.filter(
      (o) =>
        o.status === 'cancelled' &&
        o.endedBy !== 'owner' &&
        OPEN_MESS_ORDER.includes(before.get(o.id) ?? 'done'),
    );
    if (added.length) setFresh((f) => new Set([...f, ...added]));
    if (gone.length)
      setCancelled((c) => [...gone, ...c.filter((x) => !gone.some((g) => g.id === x.id))].slice(0, 5));
    if ((added.length || gone.length) && sound) chime();
  }, [orders.data, sound]);
  // Phones show one column at a time: the first one with something in it.
  const [col, setCol] = useState<MessOrderStatus | null>(null);
  const countOf = (st: MessOrderStatus) => (orders.data ?? []).filter((o) => o.status === st).length;
  const shownCol = col ?? COLUMNS.find((c) => countOf(c.status) > 0)?.status ?? 'placed';

  // Until every new order is accepted or declined: the alarm again every minute.
  const waiting = (orders.data ?? []).some((o) => o.status === 'placed');
  useEffect(() => {
    if (!sound || !waiting) return;
    const t = setInterval(chime, ORDER_TIMERS.alarmEveryMs);
    return () => clearInterval(t);
  }, [sound, waiting]);

  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  const todays = (orders.data ?? []).filter(
    (o) => new Date(o.createdAt).toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' }) === today,
  );
  const counted = todays.filter((o) => o.status !== 'rejected' && o.status !== 'cancelled');
  const finished = (orders.data ?? []).filter((o) => ['done', 'rejected', 'cancelled'].includes(o.status));

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-center gap-x-10 gap-y-4">
        <dl className="m-0 flex gap-10">
          <div>
            <dt className="text-[12px] font-semibold uppercase tracking-[0.12em] text-ink2">Orders today</dt>
            <dd className="m-0 font-display text-[34px] leading-none font-extrabold tabular-nums text-ink">
              {counted.length}
            </dd>
          </div>
          <div>
            <dt className="text-[12px] font-semibold uppercase tracking-[0.12em] text-ink2">Takings today</dt>
            <dd className="m-0 font-display text-[34px] leading-none font-extrabold tabular-nums text-ink">
              {rupees(counted.reduce((n, o) => n + o.total, 0))}
            </dd>
          </div>
        </dl>
        <label className="flex items-center gap-2 text-[14px] text-ink cursor-pointer sm:ml-auto">
          <input
            type="checkbox"
            checked={sound}
            onChange={(e) => {
              setSound(e.target.checked);
              localStorage.setItem('ss_owner_sound', e.target.checked ? '1' : '0');
              if (e.target.checked) chime();
            }}
            className="w-5 h-5 accent-[var(--teal)]"
          />
          Sound on new orders (repeats every minute until answered)
        </label>
      </div>
      <AlertsCard />
      {cancelled.length > 0 && (
        <div
          role="alert"
          className="flex flex-col gap-2 rounded-2xl bg-blush px-4 py-3 text-[15px] text-blush-text"
        >
          {cancelled.map((o) => (
            <p key={o.id} className="m-0 flex flex-wrap items-center justify-between gap-2">
              <span>
                <strong>❌ Order {o.code} was cancelled</strong>
                {o.endedBy === 'student' ? ` by ${o.name}` : ' (no answer in 10 minutes)'}. Don't make it:{' '}
                {o.lines.map((l) => `${l.qty}× ${l.name}`).join(', ')}.
              </span>
              <button
                type="button"
                onClick={() => setCancelled((c) => c.filter((x) => x.id !== o.id))}
                className="press h-9 rounded-full border-[1.5px] border-current bg-transparent px-3.5 text-[13.5px] font-semibold text-current cursor-pointer"
              >
                Got it
              </button>
            </p>
          ))}
        </div>
      )}
      {!mess.ordersOpen && (
        <p className="m-0 rounded-2xl bg-marigold-soft px-4 py-3 text-[15px] text-marigold-text">
          <strong>You're not taking orders on the site.</strong> Students see your menu and prices and can
          call you. Switch on <em>Taking orders</em> above to get orders here, with chat.
        </p>
      )}

      {orders.isLoading ? (
        <Skeleton className="h-64" />
      ) : orders.isError ? (
        <ErrorState
          title="Couldn't load orders"
          message={friendly(orders.error)}
          onRetry={() => orders.refetch()}
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-3 items-start">
          {/* Phones: New · Making · Ready as a switch, one list at a time (no endless scroll). */}
          <div
            role="tablist"
            aria-label="Order lists"
            className="lg:hidden sticky top-0 z-20 -mx-4 px-4 py-2 bg-bg/95 backdrop-blur grid grid-cols-3 gap-1.5"
          >
            {COLUMNS.map((c) => {
              const n = countOf(c.status);
              const on = shownCol === c.status;
              return (
                <button
                  key={c.status}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  onClick={() => setCol(c.status)}
                  className={`press h-11 rounded-full text-[14.5px] font-semibold border-[1.5px] cursor-pointer ${
                    on ? 'bg-ink text-bg border-ink' : 'bg-transparent text-ink border-line'
                  }`}
                >
                  {c.title}{' '}
                  <span
                    className={`tabular-nums ${c.status === 'placed' && n > 0 && !on ? 'rounded-full bg-marigold px-1.5 text-on-marigold' : 'opacity-70'}`}
                  >
                    {n}
                  </span>
                </button>
              );
            })}
          </div>
          {COLUMNS.map((col) => {
            const list = (orders.data ?? [])
              .filter((o) => o.status === col.status)
              .sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt));
            return (
              <section
                key={col.status}
                aria-labelledby={`col-${col.status}`}
                className={`flex flex-col gap-3 min-w-0 ${shownCol === col.status ? '' : 'max-lg:hidden'}`}
              >
                <h2
                  id={`col-${col.status}`}
                  className="m-0 flex items-baseline gap-2 border-b-2 border-ink pb-1.5 text-[13px] font-semibold uppercase tracking-[0.12em] text-ink"
                >
                  {col.title}
                  <span className="tabular-nums text-ink2">{list.length}</span>
                </h2>
                {list.length ? (
                  list.map((o) => (
                    <Ticket key={o.id} order={o} fresh={fresh.has(o.id)} onChat={() => onChat(o.id)} />
                  ))
                ) : (
                  <p className="m-0 text-[14px] text-ink2">{col.empty}</p>
                )}
              </section>
            );
          })}
        </div>
      )}

      {finished.length > 0 && (
        <section aria-labelledby="done-h" className="flex flex-col gap-2">
          <h2 id="done-h" className="m-0 text-[13px] font-semibold uppercase tracking-[0.12em] text-ink2">
            Earlier today
          </h2>
          <ul className="m-0 p-0 list-none divide-y divide-line">
            {finished.map((o) => (
              <li key={o.id} className="flex flex-wrap items-baseline gap-x-4 gap-y-0.5 py-2 text-[14px]">
                <span className="font-bold text-ink w-14">{o.code}</span>
                <span className="text-ink2 tabular-nums">{clock(o.createdAt)}</span>
                <span className="flex-1 min-w-[160px] text-ink">
                  {o.name}
                  {o.phone ? ` · ${formatMobile(o.phone)}` : ''} · {o.lines.reduce((n, l) => n + l.qty, 0)}{' '}
                  items
                </span>
                <span className={o.status === 'done' ? 'text-teal-text font-semibold' : 'text-blush-text'}>
                  {o.status === 'done'
                    ? o.mode === 'pickup'
                      ? 'Collected'
                      : 'Delivered'
                    : o.status === 'rejected'
                      ? `Declined: ${o.ownerNote}`
                      : o.noShow
                        ? 'Not collected'
                        : o.endedBy === 'auto'
                          ? 'Cancelled: not answered in 10 min'
                          : o.endedBy === 'owner'
                            ? `Cancelled: ${o.ownerNote}`
                            : 'Cancelled by student'}
                </span>
                <span className="font-semibold tabular-nums text-ink">{rupees(o.total)}</span>
                <ChatButton unread={o.unread} onClick={() => onChat(o.id)} className="h-8 px-3 text-[13px]" />
                <FinishedHandover order={o} />
                {o.lines.some((l) => l.file) && (
                  <span className="basis-full flex flex-wrap gap-2 pt-1">
                    {o.lines
                      .filter((l) => l.file)
                      .map((l) => (
                        <PrintFileButton
                          key={l.file}
                          slug={o.messSlug}
                          line={l}
                          label={l.fileName || 'Open file'}
                        />
                      ))}
                  </span>
                )}
                {(o.status === 'done' || o.noShow) && (
                  <span className="basis-full pt-1">
                    <OrderRatings order={o} slug={o.messSlug} compact />
                  </span>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

/** Under a finished order: how it was handed over, and a place for the code typed late. */
function FinishedHandover({ order }: { order: MessOrderDto }) {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const late = useMutation({
    mutationFn: (code: string) => api.ownerHandover(order.id, { code }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['owner-orders', order.messSlug] }),
  });
  const note = ownerHandoverText(order);
  const canType =
    order.status === 'done' &&
    order.handoverHow === 'owner' &&
    (!order.dispute || order.dispute.state === 'open');
  if (!note) return null;
  return (
    <div className="basis-full flex flex-col gap-1.5 pl-[72px]">
      <p className={`m-0 text-[13px] ${note.bad ? 'font-semibold text-blush-text' : 'text-ink2'}`}>
        {note.text}
        {canType && !open && (
          <>
            {' '}
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="border-0 bg-transparent p-0 font-semibold text-ink underline underline-offset-4 cursor-pointer"
            >
              Type their code
            </button>
          </>
        )}
      </p>
      {canType && open && (
        <div className="max-w-[320px]">
          <CodeEntry
            labels={HANDOVER_EN}
            busy={late.isPending}
            onCode={(code) => late.mutate(code)}
            buttonClass="press inline-flex h-11 items-center justify-center rounded-xl bg-ink px-4 text-[14px] font-semibold text-bg cursor-pointer"
            quietClass=""
          />
        </div>
      )}
      {late.error && (
        <p role="alert" className="m-0 text-[13px] text-blush-text">
          {friendly(late.error)}
        </p>
      )}
    </div>
  );
}

function useOwnerOrders(slug: string, topic = '') {
  const qc = useQueryClient();
  const refresh = () => {
    void qc.invalidateQueries({ queryKey: ['owner-orders', slug] });
    void qc.invalidateQueries({ queryKey: ['owned-messes'] });
  };
  const live = useLive(topic, refresh);
  usePushWhileOpen(refresh);
  useLeaveWhenHidden([`board:${slug}`]);
  return useQuery({
    queryKey: ['owner-orders', slug],
    queryFn: () => api.ownerOrders(slug),
    enabled: !!slug,
    // Live updates arrive at once; the slow check is a safety net (and runs the 3/10-minute timers).
    refetchInterval: live ? 30_000 : 8_000,
    refetchIntervalInBackground: true,
  });
}

const dayLabel = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  });
const shiftDay = (iso: string, n: number) => {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

/** One person on the delivery sheet: where it goes, who, their number, chat. */
/** One tiffin meal on the day's sheet: who, where, and Delivered / Missed in one tap. */
/** One student's tiffin plan so far, at a glance: what was given, missed, made up, and what's left. */
function TiffinRecord({ rec }: { rec: TiffinRowDto['record'] }) {
  const items: [string, number, string][] = [
    ['Delivered', rec.delivered, 'bg-mist/50 text-on-mist'],
    ['Missed', rec.missed, rec.missed ? 'bg-blush text-blush-text' : 'bg-sunk text-ink2'],
    ['Made up', rec.madeUp, 'bg-sunk text-ink2'],
    ['Lapsed', rec.lapsed, rec.lapsed ? 'bg-blush text-blush-text' : 'bg-sunk text-ink2'],
    ['Not marked', rec.unmarked, rec.unmarked ? 'bg-marigold-soft text-marigold-text' : 'bg-sunk text-ink2'],
    ['Left', rec.left, 'bg-sunk text-ink2'],
  ];
  const given = rec.delivered + rec.madeUp;
  return (
    <div className="mt-1.5 flex flex-col gap-1.5" aria-label="Plan so far">
      <div className="h-1.5 w-full max-w-[320px] overflow-hidden rounded-full bg-sunk" aria-hidden="true">
        <div
          className="h-full rounded-full bg-teal"
          style={{ width: `${rec.total ? Math.round((given / rec.total) * 100) : 0}%` }}
        />
      </div>
      <p className="m-0 text-[12px] text-ink2 tabular-nums">
        {given} of {rec.total} meals given
      </p>
      <ul className="m-0 p-0 list-none flex flex-wrap gap-1.5">
        {items
          .filter(([label, n]) => n > 0 || label === 'Delivered' || label === 'Missed')
          .map(([label, n, tone]) => (
            <li
              key={label}
              className={`rounded-full px-2 py-0.5 text-[11.5px] font-semibold tabular-nums ${tone}`}
            >
              {label} {n}
            </li>
          ))}
      </ul>
    </div>
  );
}

function TiffinRow({
  r,
  date,
  onChat,
  onMark,
  busy,
}: {
  r: TiffinRowDto;
  date: string;
  onChat: (id: string) => void;
  onMark: (r: TiffinRowDto, status: 'delivered' | 'missed' | 'clear', code?: string) => void;
  busy: boolean;
}) {
  const makeup = !!r.makeupFor;
  const [typing, setTyping] = useState(false);
  const disputed = r.mark === 'delivered' && r.confirm === 'no';
  const proof =
    r.mark !== 'delivered'
      ? ''
      : disputed
        ? '⚠ The student says it never came. Type their code for it if it did; otherwise the admin decides.'
        : r.how === 'code'
          ? "✓ Student's code matched"
          : r.how === 'restaurant'
            ? '✓ The student typed your code'
            : r.how === 'student'
              ? '✓ The student said they got it'
              : r.how === 'owner'
                ? r.confirm === 'yes'
                  ? '✓ The student confirmed'
                  : 'Without the code · waiting for the student to confirm'
                : '';
  return (
    <li
      className={`flex flex-col gap-2.5 py-3.5 ${r.mark === 'delivered' ? 'opacity-70' : ''}`}
      aria-label={`${r.name}, ${r.meal}${makeup ? ' make-up' : ''}`}
    >
      <div className="flex items-start gap-3">
        <div className="flex-1 min-w-0">
          <p className="m-0 text-[15.5px] font-semibold text-ink">
            {r.name}
            {makeup && (
              <span className="ml-2 rounded-full bg-marigold-soft px-2 py-0.5 text-[12px] font-semibold text-marigold-text">
                Make-up · missed {dayLabel(r.makeupFor)}
              </span>
            )}
          </p>
          <p className="m-0 text-[13.5px] text-ink2">
            {r.mode === 'delivery' ? r.address || 'Delivery' : 'Pickup at the counter'} ·{' '}
            {makeup ? `give by ${dayLabel(r.makeupUntil)}` : `plan till ${dayLabel(r.endsOn)}`}
            {r.note ? ` · “${r.note}”` : ''}
          </p>
          {r.record && <TiffinRecord rec={r.record} />}
        </div>
        <a
          href={`tel:+91${r.phone}`}
          aria-label={`Call ${r.name}`}
          className="grid place-items-center w-10 h-10 shrink-0 rounded-full border-[1.5px] border-line text-ink no-underline hover:border-ink2"
        >
          <Phone size={16} />
        </a>
        <ChatButton
          unread={r.unread}
          onClick={() => onChat(r.orderId)}
          className="h-10 px-3 text-[13px] shrink-0"
        />
      </div>
      {r.restaurantCode && r.mark !== 'delivered' && (
        <RestaurantCode
          code={r.restaurantCode}
          hint="Or the student types this in their app when the tiffin reaches them."
        />
      )}
      {proof && (
        <p className={`m-0 text-[13px] ${disputed ? 'font-semibold text-blush-text' : 'text-ink2'}`}>
          {proof}
        </p>
      )}
      {(typing || disputed) && (
        <div className="print:hidden">
          <CodeEntry
            labels={{ ...HANDOVER_EN, submit: 'Delivered', without: 'No code? Mark it without one' }}
            busy={busy}
            onCode={(code) => {
              onMark(r, 'delivered', code);
              setTyping(false);
            }}
            onWithout={
              disputed
                ? undefined
                : () => {
                    onMark(r, 'delivered');
                    setTyping(false);
                  }
            }
            buttonClass="press inline-flex h-11 items-center justify-center gap-1.5 rounded-xl bg-teal px-4 text-[14.5px] font-semibold text-white cursor-pointer"
            quietClass="border-0 bg-transparent p-0 text-[13.5px] font-semibold text-ink2 underline underline-offset-4 cursor-pointer"
          />
        </div>
      )}
      <div className="grid grid-cols-2 gap-2 print:hidden">
        <button
          type="button"
          disabled={busy || date > todayIso() || disputed}
          aria-pressed={r.mark === 'delivered'}
          onClick={() => (r.mark === 'delivered' ? onMark(r, 'clear') : setTyping((v) => !v))}
          className={`press h-11 rounded-xl border-[1.5px] text-[14.5px] font-semibold cursor-pointer disabled:opacity-40 ${
            r.mark === 'delivered' ? 'border-teal bg-teal text-white' : 'border-line bg-surface text-ink'
          }`}
        >
          {r.mark === 'delivered' ? '✓ Delivered' : 'Delivered'}
        </button>
        {makeup ? (
          <span className="grid place-items-center text-[13px] text-ink2 text-center">
            {r.mark === 'delivered' ? 'Made up' : 'Not given yet'}
          </span>
        ) : (
          <button
            type="button"
            disabled={busy || date > todayIso()}
            aria-pressed={r.mark === 'missed'}
            onClick={() => onMark(r, r.mark === 'missed' ? 'clear' : 'missed')}
            className={`press h-11 rounded-xl border-[1.5px] text-[14.5px] font-semibold cursor-pointer disabled:opacity-40 ${
              r.mark === 'missed'
                ? 'border-blush-text bg-blush text-blush-text'
                : 'border-line bg-surface text-ink'
            }`}
          >
            {r.mark === 'missed' ? '✗ Missed' : 'Missed'}
          </button>
        )}
      </div>
    </li>
  );
}

const todayIso = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });

/**
 * The tiffin sheet: for any day, who gets lunch and who gets dinner (by address, so a delivery
 * round is easy). Each meal is marked Delivered or Missed in one tap; a missed meal can be made up
 * within the next 4 days and shows under "Make-up meals" until then.
 */
function TiffinSheet({ mess, onChat }: { mess: OwnedMessDto; onChat: (id: string) => void }) {
  const qc = useQueryClient();
  const [date, setDate] = useState<string | undefined>(undefined);
  const key = ['owner-tiffin', mess.slug, date ?? 'today'];
  const q = useQuery({
    queryKey: key,
    queryFn: () => api.ownerTiffin(mess.slug, date),
    refetchInterval: 60_000,
  });
  const mark = useMutation({
    mutationFn: ({
      r,
      status,
      code = '',
    }: { r: TiffinRowDto; status: 'delivered' | 'missed' | 'clear'; code?: string }) =>
      api.ownerMarkTiffin({
        orderId: r.orderId,
        day: q.data!.date,
        meal: r.meal,
        status,
        makeupFor: r.makeupFor,
        code,
      }),
    onSuccess: (sheet) => qc.setQueryData(key, sheet),
  });
  if (q.isLoading) return <Skeleton className="h-48" />;
  if (q.isError || !q.data)
    return (
      <ErrorState
        title="Couldn't load the tiffin sheet"
        message={friendly(q.error)}
        onRetry={() => q.refetch()}
      />
    );
  const s = q.data;
  const list = (title: string, rows: TiffinRowDto[], empty: string) => (
    <section aria-label={title} className="flex flex-col min-w-0">
      <h2 className="m-0 flex items-baseline gap-2 border-b-2 border-ink pb-1.5 text-[13px] font-semibold uppercase tracking-[0.12em] text-ink">
        {title}
        <span className="tabular-nums text-ink2">
          {rows.filter((r) => r.mark === 'delivered').length}/{rows.length} delivered
        </span>
      </h2>
      {rows.length ? (
        <ul className="m-0 p-0 list-none divide-y divide-line">
          {rows.map((r) => (
            <TiffinRow
              key={`${r.orderId}-${r.meal}-${r.makeupFor}`}
              r={r}
              date={s.date}
              onChat={onChat}
              busy={mark.isPending}
              onMark={(row, status, code) => mark.mutate({ r: row, status, code })}
            />
          ))}
        </ul>
      ) : (
        <p className="m-0 py-3 text-[14px] text-ink2">{empty}</p>
      )}
    </section>
  );
  return (
    <div className="flex flex-col gap-7">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <div className="flex items-center gap-1 print:hidden">
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setDate(shiftDay(s.date, -1))}
            aria-label="Day before"
          >
            ←
          </Button>
          <input
            type="date"
            value={s.date}
            onChange={(e) => e.target.value && setDate(e.target.value)}
            aria-label="Day"
            className="h-10 rounded-lg border-[1.5px] border-line bg-surface px-3 text-[14px] outline-none focus:border-teal"
          />
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setDate(shiftDay(s.date, 1))}
            aria-label="Day after"
          >
            →
          </Button>
        </div>
        <p className="m-0 font-display text-[24px] font-bold text-ink">{dayLabel(s.date)}</p>
        <Button
          size="sm"
          variant="outline"
          className="print:hidden sm:ml-auto"
          onClick={() => window.print()}
        >
          Print the list
        </Button>
      </div>
      <dl className="m-0 grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-4">
        {(
          [
            ['Active plans', s.active, ''],
            ['Delivered', s.counts.delivered, 'text-teal-text'],
            ['Still to do', s.counts.pending, s.counts.pending ? 'text-marigold-text' : ''],
            ['Missed', s.counts.missed, s.counts.missed ? 'text-blush-text' : ''],
          ] as const
        ).map(([label, n, tone]) => (
          <div key={label} className="border-t-2 border-ink pt-2">
            <dt className="text-[12px] font-semibold uppercase tracking-[0.12em] text-ink2">{label}</dt>
            <dd className={`m-0 font-display text-[30px] leading-none font-extrabold tabular-nums ${tone}`}>
              {n}
            </dd>
          </div>
        ))}
      </dl>
      {mark.error && (
        <p role="alert" className="m-0 text-[14px] text-blush-text">
          {friendly(mark.error)}
        </p>
      )}
      {s.waiting > 0 && (
        <p className="m-0 rounded-2xl bg-marigold-soft px-4 py-3 text-[15px] text-marigold-text">
          <strong>
            {s.waiting} new tiffin plan{s.waiting === 1 ? '' : 's'}
          </strong>{' '}
          waiting on the Orders tab. Accept to start {s.waiting === 1 ? 'it' : 'them'}.
        </p>
      )}
      {s.makeups.length > 0 && (
        <section
          aria-label="Make-up meals"
          className="flex flex-col min-w-0 rounded-2xl bg-marigold-soft/50 px-4 py-3"
        >
          <h2 className="m-0 text-[13px] font-semibold uppercase tracking-[0.12em] text-marigold-text">
            Make-up meals · {s.makeups.length}
          </h2>
          <p className="m-0 mt-1 text-[13.5px] text-ink2">
            Meals missed in the last {TIFFIN_MAKEUP_DAYS} days. Give one as an extra and mark it Delivered;
            after its date it lapses.
          </p>
          <ul className="m-0 p-0 list-none divide-y divide-line">
            {s.makeups.map((r) => (
              <TiffinRow
                key={`${r.orderId}-${r.meal}-${r.makeupFor}`}
                r={r}
                date={s.date}
                onChat={onChat}
                busy={mark.isPending}
                onMark={(row, status, code) => mark.mutate({ r: row, status, code })}
              />
            ))}
          </ul>
        </section>
      )}
      <div className="grid gap-8 lg:grid-cols-2 items-start">
        {list('Lunch', s.lunch, 'No lunch tiffins on this day.')}
        {list('Dinner', s.dinner, 'No dinner tiffins on this day.')}
      </div>
      {s.ending.length > 0 && (
        <p className="m-0 text-[14px] text-ink2">
          <strong className="text-ink">Ending in the next 3 days:</strong>{' '}
          {s.ending.map((r) => `${r.name} (${dayLabel(r.endsOn)})`).join(', ')}. A good time to ask about
          renewing.
        </p>
      )}
      {!s.active && !s.waiting && (
        <p className="m-0 text-[15px] text-ink2 max-w-[640px]">
          No tiffin plans yet. Mark your tiffin dish as <strong>Monthly tiffin plan</strong> in the Menu card;
          students then pick lunch, dinner or both and a first day, and plans you accept show up here every
          day.
        </p>
      )}
    </div>
  );
}

/** Everyone who ordered in the last 90 days: who they are, how often, and a way to reach them. */
function Customers({ mess, onChat }: { mess: OwnedMessDto; onChat: (id: string) => void }) {
  const q = useQuery({
    queryKey: ['owner-customers', mess.slug],
    queryFn: () => api.ownerCustomers(mess.slug),
  });
  const [search, setSearch] = useState('');
  if (q.isLoading) return <Skeleton className="h-48" />;
  if (q.isError)
    return (
      <ErrorState
        title="Couldn't load your customers"
        message={friendly(q.error)}
        onRetry={() => q.refetch()}
      />
    );
  const n = search.trim().toLowerCase();
  const rows = (q.data ?? []).filter((c) => !n || c.name.toLowerCase().includes(n) || c.phone.includes(n));
  const repeat = (q.data ?? []).filter((c) => c.orders > 1).length;
  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end gap-x-10 gap-y-3">
        <dl className="m-0 flex gap-10">
          <div>
            <dt className="text-[12px] font-semibold uppercase tracking-[0.12em] text-ink2">
              Customers (90 days)
            </dt>
            <dd className="m-0 font-display text-[34px] leading-none font-extrabold tabular-nums">
              {q.data?.length ?? 0}
            </dd>
          </div>
          <div>
            <dt className="text-[12px] font-semibold uppercase tracking-[0.12em] text-ink2">Came back</dt>
            <dd className="m-0 font-display text-[34px] leading-none font-extrabold tabular-nums">
              {repeat}
            </dd>
          </div>
        </dl>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name or number"
          aria-label="Search customers"
          className="sm:ml-auto h-10 w-full sm:w-[260px] rounded-lg border-[1.5px] border-line bg-surface px-3 text-[14px] outline-none focus:border-teal"
        />
      </div>
      {!rows.length ? (
        <p className="m-0 text-[15px] text-ink2">
          {q.data?.length ? 'Nobody matches.' : 'Customers appear here after their first order.'}
        </p>
      ) : (
        <ul className="m-0 p-0 list-none divide-y divide-line">
          {rows.map((c) => (
            <li key={c.userId} className="flex flex-wrap items-center gap-x-5 gap-y-1.5 py-3.5">
              <div className="flex-1 min-w-[220px]">
                <p className="m-0 flex flex-wrap items-baseline gap-x-2 text-[16px] font-semibold text-ink">
                  {c.name || 'Student'}
                  {c.blocked && (
                    <span className="rounded-full bg-blush px-2 py-0.5 text-[11.5px] font-bold uppercase text-blush-text">
                      Blocked
                    </span>
                  )}
                  {c.tiffin && (
                    <span className="rounded-full bg-marigold-soft px-2 py-0.5 text-[11.5px] font-bold text-marigold-text">
                      Tiffin · {TIFFIN_PLAN_TEXT[c.tiffin.plan]} till {dayLabel(c.tiffin.endsOn)}
                    </span>
                  )}
                </p>
                <p className="m-0 text-[13.5px] text-ink2">
                  {c.phone && <span className="tabular-nums">{formatMobile(c.phone)} · </span>}
                  {c.orders} order
                  {c.orders === 1 ? '' : 's'} · {rupees(c.spent)} · last {clock(c.lastOrderAt)},{' '}
                  {new Date(c.lastOrderAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                </p>
              </div>
              {c.phone && (
                <a
                  href={`tel:+91${c.phone}`}
                  aria-label={`Call ${c.name}`}
                  className="grid place-items-center w-9 h-9 rounded-full border-[1.5px] border-line text-ink no-underline hover:border-ink2"
                >
                  <Phone size={16} />
                </a>
              )}
              <ChatButton unread={0} onClick={() => onChat(c.lastOrderId)} className="h-9 px-3 text-[13px]" />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Students this restaurant blocked, with Unblock. */
function BlockedList({ mess }: { mess: OwnedMessDto }) {
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ['owner-blocks', mess.slug], queryFn: () => api.ownerBlocks(mess.slug) });
  const unblock = useMutation({
    mutationFn: (b: MessBlockDto) => api.ownerUnblock(mess.slug, b.userId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['owner-blocks', mess.slug] }),
  });
  if (q.isLoading) return <Skeleton className="h-32" />;
  if (q.isError)
    return (
      <ErrorState
        title="Couldn't load blocked students"
        message={friendly(q.error)}
        onRetry={() => q.refetch()}
      />
    );
  return (
    <div className="flex flex-col gap-3 max-w-[760px]">
      <p className="m-0 text-[15px] text-ink2">
        Blocked students can't order from you or message you. Block someone from the ⋮ menu in their order's
        chat.
      </p>
      {!q.data?.length ? (
        <p className="m-0 text-[15px] text-ink">Nobody is blocked.</p>
      ) : (
        <ul className="m-0 p-0 list-none divide-y divide-line">
          {q.data.map((b) => (
            <li key={b.userId} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3">
              <div className="flex-1 min-w-[200px]">
                <p className="m-0 font-semibold text-ink">
                  {b.name || 'Student'} · {formatMobile(b.phone)}
                </p>
                <p className="m-0 text-[13px] text-ink2">
                  Blocked{' '}
                  {new Date(b.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                  {b.reason ? ` · ${b.reason}` : ''}
                </p>
              </div>
              <Button
                size="sm"
                variant="outline"
                disabled={unblock.isPending}
                onClick={() => unblock.mutate(b)}
              >
                Unblock
              </Button>
            </li>
          ))}
        </ul>
      )}
      {unblock.error && <p className="m-0 text-[13px] text-blush-text">{friendly(unblock.error)}</p>}
    </div>
  );
}

/** The "Taking orders" switch, in the dashboard's header so it's always in reach. */
function OpenSwitch({ mess }: { mess: OwnedMessDto }) {
  const qc = useQueryClient();
  const setOpen = useMutation({
    mutationFn: (open: boolean) => api.ownerSetOpen(mess.slug, open),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['owned-messes'] }),
  });
  return (
    <label className="flex items-center gap-3 cursor-pointer">
      <input
        type="checkbox"
        role="switch"
        aria-checked={mess.ordersOpen}
        checked={mess.ordersOpen}
        disabled={setOpen.isPending}
        onChange={(e) => setOpen.mutate(e.target.checked)}
        className="peer sr-only"
      />
      <span
        aria-hidden="true"
        className={`relative w-14 h-8 rounded-full transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-teal ${mess.ordersOpen ? 'bg-teal' : 'bg-line'}`}
      >
        <span
          className={`absolute top-1 w-6 h-6 rounded-full bg-white shadow transition-[left] ${mess.ordersOpen ? 'left-7' : 'left-1'}`}
        />
      </span>
      <span className="flex flex-col">
        <span className="text-[16px] font-bold text-ink">
          {mess.ordersOpen ? 'Taking orders' : 'Not taking orders'}
        </span>
        <span className="text-[13px] text-ink2">
          {mess.ordersOpen ? 'Students can order on your page.' : 'Students see your menu and can call you.'}
        </span>
      </span>
    </label>
  );
}

type Tab =
  | 'orders'
  | 'insights'
  | 'tiffin'
  | 'customers'
  | 'menu'
  | 'offers'
  | 'week'
  | 'details'
  | 'blocked'
  | 'reviews'
  | 'fees';
/** The tabs that share one unsaved draft (Editors). */
const EDITOR_TABS: Tab[] = ['menu', 'offers', 'week', 'details'];
/** Whether that draft has changes not saved yet (read when leaving those tabs). */
const editorsDirty = { current: false };
const TABS: [Tab, string][] = [
  ['orders', 'Orders'],
  ['insights', 'Insights'],
  ['reviews', 'Reviews'],
  ['tiffin', 'Tiffin'],
  ['customers', 'Customers'],
  ['menu', 'Menu card'],
  ['offers', 'Offers'],
  ['week', 'Weekly menu'],
  ['details', 'Details & timings'],
  ['blocked', 'Blocked'],
  ['fees', 'Fees'],
];
/** A shop has no tiffin or weekly menu; its card is "Items" and its timings are opening hours. */
const SHOP_LABELS: Partial<Record<Tab, string>> = { menu: 'Items', details: 'Details & hours' };
export const tabsFor = (kind: MessKind | undefined): [Tab, string][] =>
  kind === 'shop'
    ? TABS.filter(([k]) => k !== 'tiffin' && k !== 'week').map(([k, l]) => [k, SHOP_LABELS[k] ?? l])
    : TABS;

const toForm = (m: MessDto): OwnerMessInput => ({
  opens: m.opens ?? '',
  closes: m.closes ?? '',
  printRates: m.printRates ?? DEFAULT_PRINT_RATES,
  name: m.name,
  place: m.place,
  note: m.note,
  prices: m.prices,
  phone: m.phone,
  orderNote: m.orderNote,
  order: m.order,
  meals: m.meals,
  weeks: m.weeks,
  cycleStart: m.cycleStart,
  dailyOrderCap: m.dailyOrderCap ?? 0,
  offers: m.offers ?? [],
  upiId: m.upiId ?? '',
  prepayAbove: m.prepayAbove ?? 0,
});

/**
 * The owner's editing tabs share one draft: change anything, then "Save changes" once. Saved
 * changes show on the restaurant's page straight away.
 */
function Editors({
  tab,
  mess,
}: {
  tab: Exclude<Tab, 'orders' | 'insights' | 'blocked' | 'tiffin' | 'customers' | 'reviews'>;
  mess: OwnedMessDto;
}) {
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ['owner-mess', mess.slug], queryFn: () => api.ownerMess(mess.slug) });
  const [draft, setDraft] = useState<OwnerMessInput | null>(null);
  const [saved, setSaved] = useState(false);
  const base = useMemo(() => (q.data ? toForm(q.data) : null), [q.data]);
  const form = draft ?? base;
  const dirty = !!draft && !!base && JSON.stringify(draft) !== JSON.stringify(base);
  const set = (patch: Partial<OwnerMessInput>) => {
    setSaved(false);
    setDraft((d) => ({ ...(d ?? base!), ...patch }));
  };

  useEffect(() => {
    editorsDirty.current = dirty;
    return () => {
      editorsDirty.current = false;
    };
  }, [dirty]);
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const problems = form
    ? [
        ...menuCardProblems(form.order),
        ...(form.offers ?? [])
          .map((o) =>
            offerProblem(
              o,
              form.order.flatMap((x) => x.items),
            ),
          )
          .filter(Boolean)
          .map((m) => `${m} (Offers)`),
        ...(form.name.trim().length < 2
          ? [`Give your ${mess.kind === 'shop' ? 'shop' : 'restaurant'} a name (Details).`]
          : []),
        ...(form.meals.some((m) => m.start >= m.end) ? ['A meal ends before it starts (Details).'] : []),
        ...(form.phone && !/^\+?\d[\d ]{6,17}$/.test(form.phone.trim())
          ? ['The phone number should be digits only, e.g. +91 98765 43210 (Details).']
          : []),
      ]
    : [];

  const save = useMutation({
    mutationFn: () => api.ownerSaveMess(mess.slug, { ...form!, phone: form!.phone.trim() }),
    onSuccess: (m) => {
      qc.setQueryData(['owner-mess', mess.slug], m);
      setDraft(null);
      setSaved(true);
      void qc.invalidateQueries({ queryKey: ['mess', mess.slug] });
      void qc.invalidateQueries({ queryKey: ['messes'] });
      void qc.invalidateQueries({ queryKey: ['owned-messes'] });
    },
  });

  if (q.isLoading) return <Skeleton className="h-80" />;
  if (q.isError || !form)
    return (
      <ErrorState title="Couldn't load your menu" message={friendly(q.error)} onRetry={() => q.refetch()} />
    );

  return (
    <div className="flex flex-col gap-6 pb-28">
      {tab === 'menu' && (
        <MenuCardEditor slug={mess.slug} order={form.order} onChange={(order) => set({ order })} />
      )}
      {tab === 'week' && (
        <WeekChartEditor meals={form.meals} weeks={form.weeks} cycleStart={form.cycleStart} onChange={set} />
      )}
      {tab === 'details' && (
        <DetailsEditor form={form} onChange={set} kind={mess.kind} shopType={mess.shopType} />
      )}
      {tab === 'offers' && (
        <OffersEditor offers={form.offers ?? []} order={form.order} onChange={(offers) => set({ offers })} />
      )}

      {(dirty || saved || save.error) && (
        <div
          role="region"
          aria-label="Save"
          className="fixed inset-x-0 bottom-[calc(72px+env(safe-area-inset-bottom))] md:bottom-0 z-30 border-t border-line bg-bg/95 backdrop-blur px-5 sm:px-9 py-3"
        >
          <div className="mx-auto max-w-[1280px] flex flex-wrap items-center gap-x-4 gap-y-2">
            <p className="m-0 flex-1 min-w-[200px] text-[14px]" aria-live="polite">
              {save.error ? (
                <span className="text-blush-text">{friendly(save.error)}</span>
              ) : problems.length && dirty ? (
                <span className="text-blush-text">{problems[0]}</span>
              ) : dirty ? (
                <span className="text-ink">
                  <strong>Unsaved changes.</strong> Students see them once you save.
                </span>
              ) : (
                <span className="text-teal-text font-semibold">
                  Saved. Your page shows it now.{' '}
                  <Link to={placeLink(mess)} className="text-ink underline underline-offset-2">
                    See it
                  </Link>
                </span>
              )}
            </p>
            {dirty && (
              <>
                <Button variant="ghost" onClick={() => setDraft(null)} disabled={save.isPending}>
                  Undo changes
                </Button>
                <Button
                  variant="brand"
                  onClick={() => save.mutate()}
                  disabled={save.isPending || problems.length > 0}
                >
                  {save.isPending ? 'Saving…' : 'Save changes'}
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * /orders: the restaurant owner's own dashboard. Orders come in live; the menu card (with photos),
 * the weekly menu and the details are edited here and show on their page as soon as they save.
 * Owners only ever see their own restaurant; nothing of the admin's.
 */
export function OrdersPage() {
  const owned = useQuery({ queryKey: ['owned-messes'], queryFn: api.ownedMesses });
  const [params, setParams] = useSearchParams();
  const tabParam = params.get('tab');
  const pickSlug = params.get('mess');
  const mess = owned.data?.find((m) => m.slug === pickSlug) ?? owned.data?.[0];
  const tabs = tabsFor(mess?.kind);
  const tab: Tab = tabs.some(([k]) => k === tabParam) ? (tabParam as Tab) : 'orders';
  const word = mess?.kind === 'shop' ? 'shop' : 'restaurant';
  const chatId = params.get('chat');
  const go = (next: { tab?: Tab; mess?: string; chat?: string | null }) => {
    // Leaving the editing tabs with changes not saved: ask first (a swipe is easy to make).
    const leavingEditors =
      EDITOR_TABS.includes(tab) &&
      ((next.tab && !EDITOR_TABS.includes(next.tab)) || (next.mess && next.mess !== mess?.slug));
    if (
      leavingEditors &&
      editorsDirty.current &&
      !window.confirm('You have changes that are not saved. Leave without saving?')
    )
      return;
    if (leavingEditors) editorsDirty.current = false;
    setParams(
      {
        ...((next.mess ?? mess?.slug) ? { mess: next.mess ?? mess!.slug } : {}),
        ...((next.tab ?? tab) !== 'orders' ? { tab: next.tab ?? tab } : {}),
        ...((next.chat === undefined ? chatId : next.chat) ? { chat: (next.chat ?? chatId)! } : {}),
      },
      { replace: true },
    );
  };
  // Phones: swipe left or right to the next or previous tab, like the admin pages.
  const at = tabs.findIndex(([k]) => k === tab);
  useSectionSwipe({
    enabled: !!mess && !chatId,
    target: 'owner-panel',
    ...(at < tabs.length - 1 ? { onNext: () => go({ tab: tabs[at + 1]![0] }) } : {}),
    ...(at > 0 ? { onPrev: () => go({ tab: tabs[at - 1]![0] }) } : {}),
  });
  // The chosen tab stays in sight in the sideways-scrolling row.
  // biome-ignore lint/correctness/useExhaustiveDependencies: re-run when the chosen tab changes.
  useEffect(() => {
    document
      .querySelector('[aria-label="Dashboard"] [aria-selected="true"]')
      ?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
  }, [tab]);

  const orders = useOwnerOrders(mess?.slug ?? '', mess?.topic);
  const placed = orders.data?.filter((o) => o.status === 'placed').length ?? 0;
  const unread = orders.data?.reduce((n, o) => n + o.unread, 0) ?? 0;
  useEffect(() => {
    const base = `${mess?.name ?? 'My restaurant'} · Scholars Stack`;
    const parts = [placed && `${placed} new`, unread && `${unread} unread`].filter(Boolean);
    document.title = parts.length ? `(${parts.join(', ')}) ${base}` : base;
  }, [placed, unread, mess?.name]);

  return (
    <Page wide>
      <div className="flex flex-col gap-6 pt-2">
        {owned.isLoading ? (
          <Skeleton className="h-40" />
        ) : owned.isError ? (
          <ErrorState
            title="Couldn't load your restaurant"
            message={friendly(owned.error)}
            onRetry={() => owned.refetch()}
          />
        ) : !mess ? (
          <div className="flex flex-col gap-2 max-w-[640px]">
            <h1 className="m-0 font-display text-[40px] font-extrabold tracking-[-0.04em] text-ink">
              My restaurant
            </h1>
            <p className="m-0 text-[16px] text-ink">
              This account doesn't run a restaurant on Scholars Stack. If it should, ask the site admin to add
              this email to your restaurant, then sign in again.
            </p>
          </div>
        ) : (
          <>
            <header className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4 border-b border-line pb-5">
              <div className="flex flex-col gap-1 min-w-0">
                <p className="m-0 font-mono text-[13px] tracking-[0.14em] text-teal-text">
                  YOUR {word.toUpperCase()}
                </p>
                {owned.data && owned.data.length > 1 ? (
                  <select
                    value={mess.slug}
                    onChange={(e) => go({ mess: e.target.value })}
                    aria-label="Restaurant"
                    className="self-start max-w-full bg-transparent font-display text-[clamp(30px,5vw,48px)] font-extrabold tracking-[-0.04em] text-ink outline-none"
                  >
                    {owned.data.map((m) => (
                      <option key={m.slug} value={m.slug}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                ) : (
                  <h1 className="m-0 font-display text-[clamp(30px,5vw,48px)] leading-[1.05] font-extrabold tracking-[-0.04em] text-ink">
                    {mess.name}
                  </h1>
                )}
                <Link
                  to={placeLink(mess)}
                  className="self-start text-[15px] font-semibold text-ink2 underline underline-offset-4 decoration-line hover:text-ink"
                >
                  View my page as students see it ↗
                </Link>
                <RestaurantLink slug={mess.slug} name={mess.name} />
              </div>
              <OpenSwitch mess={mess} />
            </header>

            <div
              role="tablist"
              aria-label="Dashboard"
              data-swipe-through
              className="flex gap-1 overflow-x-auto overflow-y-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden -mx-1 px-1 border-b border-line max-sm:-mx-5 max-sm:px-5 max-sm:[mask-image:linear-gradient(to_right,transparent,black_16px,black_calc(100%-16px),transparent)]"
            >
              {tabs.map(([k, label]) => (
                <button
                  key={k}
                  type="button"
                  role="tab"
                  aria-selected={tab === k}
                  onClick={() => go({ tab: k })}
                  className={`flex-none h-11 px-4 text-[15px] font-semibold border-0 border-b-[3px] -mb-px bg-transparent cursor-pointer whitespace-nowrap ${
                    tab === k ? 'border-teal text-ink' : 'border-transparent text-ink2 hover:text-ink'
                  }`}
                >
                  {label}
                  {k === 'orders' && placed > 0 && (
                    <span className="ml-2 rounded-full bg-marigold px-2 py-0.5 text-[12px] text-on-marigold tabular-nums">
                      {placed} new
                    </span>
                  )}
                  {k === 'orders' && unread > 0 && (
                    <span className="ml-1.5 rounded-full bg-[#25d366] px-2 py-0.5 text-[12px] text-white tabular-nums">
                      💬 {unread}
                    </span>
                  )}
                </button>
              ))}
            </div>

            <div id="owner-panel" className="min-w-0">
              {tab === 'orders' ? (
                <Board key={mess.slug} mess={mess} orders={orders} onChat={(id) => go({ chat: id })} />
              ) : tab === 'insights' ? (
                <InsightsTab key={mess.slug} mess={mess} />
              ) : tab === 'reviews' ? (
                <OwnerReviews key={mess.slug} slug={mess.slug} name={mess.name} />
              ) : tab === 'blocked' ? (
                <BlockedList key={mess.slug} mess={mess} />
              ) : tab === 'tiffin' ? (
                <TiffinSheet key={mess.slug} mess={mess} onChat={(id) => go({ chat: id })} />
              ) : tab === 'customers' ? (
                <Customers key={mess.slug} mess={mess} onChat={(id) => go({ chat: id })} />
              ) : tab === 'fees' ? (
                <OwnerFees key={mess.slug} mess={mess} />
              ) : (
                <Editors key={mess.slug} tab={tab} mess={mess} />
              )}
            </div>
            {chatId && <OrderChat orderId={chatId} asOwner onClose={() => go({ chat: null })} />}
          </>
        )}
      </div>
    </Page>
  );
}

/** The dashboard's sections, for the Partner app (/partner), which shows them inside the app. */
export type EditorTab = 'menu' | 'offers' | 'week' | 'details';
export { AlertsCard, BlockedList, Customers, Editors, TiffinSheet };
