import type { MessKind, MessSummaryDto } from '@ss/contracts';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown, Cross, SearchIcon } from '../../../../shared/ui/icons';

export const KIND_LABEL: Record<MessKind, string> = {
  hostel: 'Hostel mess',
  restaurant: 'Restaurant for day scholars',
  shop: 'Campus shop',
};

type Filter = 'all' | MessKind;
const FILTERS: [Filter, string][] = [
  ['all', 'All'],
  ['hostel', 'Hostellers'],
  ['restaurant', 'Day scholars'],
];

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9 ]/g, '');

/**
 * Pick a mess: a button that opens a searchable list, grouped into hostel messes and restaurants
 * for day scholars. Type to filter, arrows to move, Enter to choose, Escape to close.
 */
export function MessPicker({
  messes,
  value,
  onChange,
  label = 'Your mess',
  placeholder = 'Choose your mess or restaurant',
  compact = false,
}: {
  messes: MessSummaryDto[];
  value: string | null;
  onChange: (slug: string) => void;
  label?: string;
  placeholder?: string;
  /** A small "Change" link (the page already shows the chosen mess as its title). */
  compact?: boolean;
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [active, setActive] = useState(0);
  /**
   * The list opens in the page, pushing what's below down, so it never covers the menu or the
   * footer, however short the page is.
   */
  const [listMax, setListMax] = useState(300);
  /**
   * On phones the list opens as its own full screen panel instead: the page behind can't scroll
   * away under the finger, and the list keeps the whole screen above the keyboard.
   */
  const [sheet, setSheet] = useState(false);
  const [view, setView] = useState<{ top: number; height: number } | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const current = messes.find((m) => m.slug === value);

  const results = useMemo(() => {
    const q = norm(query.trim());
    return messes
      .filter((m) => filter === 'all' || m.kind === filter)
      .filter((m) => !q || norm(`${m.name} ${m.place} ${KIND_LABEL[m.kind]}`).includes(q))
      .sort((a, b) => (a.kind === b.kind ? 0 : a.kind === 'hostel' ? -1 : 1));
  }, [messes, query, filter]);

  useEffect(() => {
    if (!open) return;
    // A phone's keyboard would cover half the list, so there the search waits for a tap.
    const t = sheet ? 0 : window.setTimeout(() => input.current?.focus(), 0);
    const outside = (e: PointerEvent) => {
      const target = e.target as Node;
      if (!root.current?.contains(target) && !panel.current?.contains(target)) setOpen(false);
    };
    document.addEventListener('pointerdown', outside);
    return () => {
      window.clearTimeout(t);
      document.removeEventListener('pointerdown', outside);
    };
  }, [open, sheet]);

  /** The phone panel: hold the page still and follow the visible screen as the keyboard opens. */
  useEffect(() => {
    if (!open || !sheet) return;
    const body = document.body.style;
    const before = body.overflow;
    body.overflow = 'hidden';
    const vv = window.visualViewport;
    const fit = () =>
      setView(vv ? { top: vv.offsetTop, height: vv.height } : { top: 0, height: window.innerHeight });
    fit();
    vv?.addEventListener('resize', fit);
    vv?.addEventListener('scroll', fit);
    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        button.current?.focus();
      }
    };
    document.addEventListener('keydown', esc);
    return () => {
      body.overflow = before;
      vv?.removeEventListener('resize', fit);
      vv?.removeEventListener('scroll', fit);
      document.removeEventListener('keydown', esc);
    };
  }, [open, sheet]);

  /** Opening starts on the chosen mess; searching or filtering starts from the top. */
  const toggleOpen = () => {
    if (!open) {
      setSheet(!!window.matchMedia?.('(max-width: 767px)').matches);
      setListMax(Math.max(200, Math.min(360, window.innerHeight - 260)));
    }
    if (!open)
      setActive(
        Math.max(
          0,
          results.findIndex((m) => m.slug === value),
        ),
      );
    setOpen(!open);
  };

  const choose = (slug: string) => {
    onChange(slug);
    setOpen(false);
    setQuery('');
    if (!sheet) button.current?.focus();
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((i) => Math.min(results.length - 1, i + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => Math.max(0, i - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const m = results[active];
      if (m) choose(m.slug);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setOpen(false);
      button.current?.focus();
    }
  };

  useEffect(() => {
    if (open) document.getElementById(`${id}-opt-${active}`)?.scrollIntoView({ block: 'nearest' });
  }, [active, open, id]);

  const searchBox = (
    <div className="flex items-center gap-2 rounded-xl bg-sunk px-3 h-12">
      <SearchIcon size={17} className="text-ink2 shrink-0" />
      <input
        ref={input}
        type="search"
        enterKeyHint="search"
        role="combobox"
        aria-expanded
        aria-controls={`${id}-list`}
        aria-activedescendant={results[active] ? `${id}-opt-${active}` : undefined}
        aria-autocomplete="list"
        aria-label="Search messes and restaurants"
        placeholder="Search by name or place"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setActive(0);
        }}
        onKeyDown={onKey}
        className="flex-1 min-w-0 bg-transparent border-0 outline-none text-[16px] text-ink [&::-webkit-search-cancel-button]:hidden"
      />
      {query && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => {
            setQuery('');
            setActive(0);
            input.current?.focus();
          }}
          className="grid size-8 flex-none place-items-center rounded-full border-0 bg-transparent text-ink2 cursor-pointer"
        >
          <Cross size={15} />
        </button>
      )}
    </div>
  );

  const filters = (
    <div role="radiogroup" aria-label="Show" className="grid grid-cols-3 gap-1 rounded-full bg-sunk p-1">
      {FILTERS.map(([k, text]) => (
        <button
          key={k}
          type="button"
          role="radio"
          aria-checked={filter === k}
          onClick={() => {
            setFilter(k);
            setActive(0);
          }}
          className={`h-9 rounded-full px-2 text-[13.5px] font-semibold border-0 cursor-pointer truncate ${filter === k ? 'bg-ink text-bg' : 'bg-transparent text-ink2 hover:text-ink'}`}
        >
          {text}
        </button>
      ))}
    </div>
  );

  const options = (
    <>
      {results.map((m, i) => {
        const heading = i === 0 || results[i - 1]!.kind !== m.kind;
        const chosen = m.slug === value;
        return (
          <div key={m.slug} role="presentation">
            {heading && filter === 'all' && (
              <p className="m-0 px-3 pt-3 pb-1 text-[12px] font-semibold uppercase tracking-wide text-ink2">
                {m.kind === 'hostel' ? 'Hostel messes' : 'Restaurants for day scholars'}
              </p>
            )}
            <div
              id={`${id}-opt-${i}`}
              role="option"
              tabIndex={-1}
              aria-selected={chosen}
              onPointerEnter={(e) => e.pointerType === 'mouse' && setActive(i)}
              onClick={() => choose(m.slug)}
              onKeyDown={onKey}
              className={`cursor-pointer rounded-xl px-3 min-h-14 py-2.5 flex items-center gap-3 ${i === active && !sheet ? 'bg-sunk' : ''} ${chosen ? 'bg-teal/10' : ''}`}
            >
              <span className="flex-1 min-w-0 flex flex-col">
                <span className="font-semibold text-[15.5px] text-ink [overflow-wrap:anywhere]">
                  {m.name}
                  {chosen && <span className="sr-only"> (chosen)</span>}
                  {!m.published && (
                    <span className="ml-2 align-middle rounded-md bg-marigold-soft px-1.5 py-0.5 text-[11px] font-semibold text-marigold-text">
                      Draft
                    </span>
                  )}
                </span>
                <span className="text-[13px] text-ink2 truncate">
                  {KIND_LABEL[m.kind]}
                  {m.place ? ` · ${m.place}` : ''}
                </span>
              </span>
              {chosen && <Check size={18} className="flex-none text-teal-text" />}
            </div>
          </div>
        );
      })}
      {!results.length && (
        <p className="m-0 px-3 py-6 text-center text-[14px] text-ink2">
          {query ? `Nothing matches "${query}".` : 'Nothing here yet.'}
        </p>
      )}
    </>
  );

  return (
    <div
      ref={root}
      className={
        // Compact sits in a row of buttons (Share, Call…), so it takes only its own width.
        compact ? 'relative inline-flex' : 'relative flex flex-col gap-1.5 min-w-0 w-full max-w-[520px]'
      }
    >
      <span id={`${id}-label`} className={compact ? 'sr-only' : 'text-sm font-semibold text-ink2'}>
        {label}
      </span>
      {compact ? (
        <button
          ref={button}
          type="button"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-labelledby={`${id}-label ${id}-value`}
          onClick={toggleOpen}
          className="press self-start inline-flex items-center gap-1.5 h-9 rounded-full border border-line px-3.5 text-[13px] font-semibold text-ink hover:border-ink2"
        >
          <span id={`${id}-value`}>
            <span className="sr-only">{current ? `${current.name}, ` : ''}</span>
            Change<span className="max-sm:hidden"> mess</span>
          </span>
          <ChevronDown
            size={15}
            className={`shrink-0 text-ink2 transition-transform ${open ? 'rotate-180' : ''}`}
          />
        </button>
      ) : (
        <button
          ref={button}
          type="button"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-labelledby={`${id}-label ${id}-value`}
          onClick={toggleOpen}
          className="press flex items-center gap-3 min-h-14 w-full rounded-2xl bg-surface border-[1.5px] border-line px-4 py-2 text-left hover:border-ink2 focus-visible:border-teal outline-none"
        >
          <span id={`${id}-value`} className="flex-1 min-w-0 flex flex-col">
            {current ? (
              <>
                <span className="font-semibold text-[16px] text-ink truncate">{current.name}</span>
                <span className="text-[13px] text-ink2 truncate">
                  {KIND_LABEL[current.kind]}
                  {current.place ? ` · ${current.place}` : ''}
                </span>
              </>
            ) : (
              <span className="text-[15px] text-ink2">{placeholder}</span>
            )}
          </span>
          <ChevronDown
            size={18}
            className={`shrink-0 text-ink2 transition-transform ${open ? 'rotate-180' : ''}`}
          />
        </button>
      )}

      {open && !sheet && (
        <div className="mt-1 rounded-2xl bg-surface shadow-[0_18px_34px_-22px_var(--shadow),0_0_0_1px_var(--line)] p-2 flex flex-col gap-2">
          {searchBox}
          {filters}
          <div
            id={`${id}-list`}
            role="listbox"
            tabIndex={-1}
            aria-label="Messes"
            className="overflow-y-auto overscroll-contain"
            style={{ maxHeight: listMax }}
          >
            {options}
          </div>
        </div>
      )}

      {open &&
        sheet &&
        createPortal(
          <div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-label="Choose your mess"
            className="fixed inset-x-0 z-50 flex flex-col bg-bg text-ink"
            style={{ top: view?.top ?? 0, height: view?.height ?? '100dvh' }}
          >
            <div className="flex-none flex flex-col gap-3 px-4 pb-3 pt-[calc(env(safe-area-inset-top)+12px)] shadow-[0_1px_0_var(--line)]">
              <div className="flex items-center justify-between gap-3">
                <p className="m-0 font-display text-[22px] font-extrabold tracking-[-0.02em]">
                  Choose your mess
                </p>
                <button
                  type="button"
                  aria-label="Close"
                  onClick={() => {
                    setOpen(false);
                    setQuery('');
                  }}
                  className="press grid size-11 flex-none place-items-center rounded-full border-0 bg-sunk text-ink2 cursor-pointer"
                >
                  <Cross size={18} />
                </button>
              </div>
              {searchBox}
              {filters}
            </div>
            <div
              id={`${id}-list`}
              role="listbox"
              tabIndex={-1}
              aria-label="Messes"
              className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-2 pt-1 pb-[calc(env(safe-area-inset-bottom)+16px)] [-webkit-overflow-scrolling:touch]"
            >
              {options}
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
