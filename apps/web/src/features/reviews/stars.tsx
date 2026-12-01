import { STAR_WORDS } from '@ss/contracts';
import { useState } from 'react';

const STAR =
  'M12 2.6l2.82 5.72 6.31.92-4.57 4.45 1.08 6.29L12 17.01l-5.64 2.97 1.08-6.29L2.87 9.24l6.31-.92L12 2.6z';

/** One star, filled by `fill` (0–1), in marigold. */
function Star({ size, fill }: { size: number; fill: number }) {
  const id = `s${Math.round(fill * 100)}`;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className="shrink-0">
      <defs>
        <linearGradient id={id}>
          <stop offset={`${fill * 100}%`} stopColor="var(--marigold)" />
          <stop offset={`${fill * 100}%`} stopColor="var(--line)" />
        </linearGradient>
      </defs>
      <path d={STAR} fill={`url(#${id})`} />
    </svg>
  );
}

/** Stars for a rating (halves and partials show), read out as "4.3 out of 5". */
export function Stars({ value, size = 16 }: { value: number; size?: number }) {
  return (
    <span role="img" aria-label={`${value} out of 5`} className="inline-flex items-center gap-[1px]">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} size={size} fill={Math.max(0, Math.min(1, value - i + 1))} />
      ))}
    </span>
  );
}

/** "★ 4.3 (28)": the compact badge on lists and headers. */
export function RatingBadge({
  rating,
  className = '',
}: { rating: { average: number; count: number } | null | undefined; className?: string }) {
  if (!rating) return null;
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full bg-marigold-soft px-2 py-0.5 text-[13px] font-bold tabular-nums text-marigold-text ${className}`}
      title={`${rating.average} out of 5 from ${rating.count} review${rating.count === 1 ? '' : 's'}`}
    >
      <span aria-hidden="true">★</span> {rating.average.toFixed(1)}
      <span className="font-semibold opacity-80">({rating.count})</span>
    </span>
  );
}

/** Pick 1–5 stars: big tap targets, the word for the choice beside them. */
export function StarInput({
  value,
  onChange,
  label = 'Your rating',
  size = 34,
}: { value: number; onChange: (n: number) => void; label?: string; size?: number }) {
  const [hover, setHover] = useState(0);
  const shown = hover || value;
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <div role="radiogroup" aria-label={label} className="inline-flex" onPointerLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={value === n}
            aria-label={`${n} star${n === 1 ? '' : 's'}: ${STAR_WORDS[n]}`}
            onPointerEnter={() => setHover(n)}
            onClick={() => onChange(n)}
            className="press grid place-items-center border-0 bg-transparent p-1 cursor-pointer"
          >
            <Star size={size} fill={n <= shown ? 1 : 0} />
          </button>
        ))}
      </div>
      {shown > 0 && <span className="text-[15px] font-semibold text-ink">{STAR_WORDS[shown]}</span>}
    </div>
  );
}
