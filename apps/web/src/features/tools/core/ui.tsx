import type { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { appMode } from '../../../lib/app-mode';
import { BackLink } from '../../../shared/ui/back-link';
import { PageTitle } from '../../../shared/ui/page-title';

/** The input style every tool uses. */
export const field =
  'h-11 w-full min-w-0 rounded-xl bg-surface border-[1.5px] border-line px-3 text-[15px] text-ink outline-none focus:border-teal';

/** A labelled input wrapper. */
export function Labelled({
  label,
  className = '',
  children,
}: { label: string; className?: string; children: ReactNode }) {
  return (
    // biome-ignore lint/a11y/noLabelWithoutControl: the control is passed in as children
    <label className={`flex flex-col gap-1.5 text-sm font-semibold text-ink2 min-w-0 ${className}`}>
      {label}
      {children}
    </label>
  );
}

/** The tool's title block: the name, one plain line, and what it costs (nothing). */
export function ToolHeader({
  title,
  lead,
  aside,
  footnote,
  compactOnPhone = false,
}: {
  title: string;
  lead: string;
  aside?: ReactNode;
  /** A place is open (a mess, a shop): on phones only the title stays, so its food shows sooner. */
  compactOnPhone?: boolean;
  /** Replaces "Everything you enter stays on this device" for tools where that isn't the whole story. */
  footnote?: ReactNode;
}) {
  const { pathname } = useLocation();
  // Inside the student app the top bar already has the back arrow and the tool's name, so the
  // page starts with what the tool does and gets to the tool itself straight away.
  if (appMode() === 'student')
    return (
      <header data-tool-header="" className="flex flex-col gap-3 pt-3 pb-3">
        <h1 className="sr-only">{title}</h1>
        {!compactOnPhone && <p className="m-0 text-[15px] leading-relaxed text-ink2">{lead}</p>}
        {aside}
      </header>
    );
  return (
    <header
      data-tool-header=""
      className={`flex flex-col pt-1 sm:pt-4 sm:pb-10 ${compactOnPhone ? 'pb-1' : 'pb-6'}`}
    >
      <BackLink fallback="/#toolbox" className="mb-3 sm:mb-5 print:hidden" />
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-2 sm:gap-3 max-w-[720px]">
          <PageTitle className="max-sm:!text-[34px]">{title}</PageTitle>
          <p
            className={`mt-0.5 sm:mt-1 mb-0 text-[15.5px] sm:text-[17px] leading-relaxed text-ink2 ${compactOnPhone ? 'max-sm:hidden' : ''}`}
          >
            {lead}
          </p>
          <p className={`m-0 text-[13px] sm:text-[14px] text-ink2 ${compactOnPhone ? 'max-sm:hidden' : ''}`}>
            <span className="font-semibold text-teal-text">Free</span>, no sign-in needed.{' '}
            {footnote ?? 'Everything you enter stays on this device.'}
          </p>
        </div>
        {aside}
      </div>
      <Link
        to={`/help?topic=feature&page=${encodeURIComponent(pathname)}`}
        className="mt-4 self-start text-[13px] font-semibold text-ink2 hover:text-ink print:hidden max-sm:hidden"
      >
        Something not working? Tell us
      </Link>
    </header>
  );
}

/** A ruled index card, the same paper as the catalogue. */
export function ToolCard({
  title,
  children,
  className = '',
}: { title?: string; children: ReactNode; className?: string }) {
  return (
    <section
      className={`rounded-[20px] bg-card p-4 sm:p-6 shadow-[0_18px_34px_-26px_var(--shadow),0_0_0_1px_var(--line)] flex flex-col gap-4 min-w-0 ${className}`}
    >
      {title && (
        <h2 className="m-0 font-display font-extrabold text-[24px] tracking-[-0.03em] leading-none">
          {title}
        </h2>
      )}
      {children}
    </section>
  );
}

/** The navy result panel with the big number, like the price stamp on a course. */
export function ResultPanel({
  label,
  value,
  children,
}: { label: string; value: string; children?: ReactNode }) {
  return (
    <div className="rounded-[18px] bg-brand text-white p-6 flex flex-col gap-3" aria-live="polite">
      <span className="font-mono text-[12px] text-on-brand2">{label}</span>
      <span className="font-display font-extrabold text-[clamp(56px,10vw,84px)] leading-none tracking-[-0.05em] tabular-nums">
        {value}
      </span>
      {children}
    </div>
  );
}

/** Segmented choice used for sections inside a tool. */
export function Tabs<K extends string>({
  value,
  onChange,
  items,
}: { value: K; onChange: (k: K) => void; items: [K, string][] }) {
  return (
    // Phones: equal segments across the width (never a ragged wrap); wider screens: a compact pill.
    <div
      role="tablist"
      className="grid grid-flow-col auto-cols-fr gap-1 w-full rounded-2xl bg-sunk p-1 sm:inline-flex sm:w-auto sm:self-start sm:rounded-full"
    >
      {items.map(([k, label]) => (
        <button
          key={k}
          type="button"
          role="tab"
          aria-selected={value === k}
          onClick={() => onChange(k)}
          className={`min-h-10 rounded-xl sm:rounded-full px-2 sm:px-4 py-1.5 text-[13px] sm:text-sm leading-tight font-semibold transition-colors ${value === k ? 'bg-surface text-ink shadow-[0_0_0_1px_var(--line)]' : 'text-ink2 hover:text-ink'}`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

/** A numeric input value: '' while empty, otherwise a non-negative number. */
export const toNumber = (v: string): number | '' => (v === '' ? '' : Math.max(0, Number(v)));
