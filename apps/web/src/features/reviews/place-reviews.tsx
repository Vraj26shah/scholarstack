import type { RatingSummaryDto, ReviewDto } from '@ss/contracts';
import { useQuery } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { api } from '../../lib/api';
import { Skeleton } from '../../shared/ui/feedback';
import { Stars } from './stars';

const when = (iso: string) =>
  new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' });

/** The big number, the stars and a bar per star count. */
export function RatingSummary({ summary }: { summary: RatingSummaryDto }) {
  const most = Math.max(1, ...summary.stars);
  return (
    <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
      <div className="flex flex-col gap-1">
        <span className="font-display text-[52px] leading-none font-extrabold tracking-[-0.04em] text-ink tabular-nums">
          {summary.average?.toFixed(1) ?? '–'}
        </span>
        <Stars value={summary.average ?? 0} size={18} />
        <span className="text-[13px] text-ink2">
          {summary.count} rating{summary.count === 1 ? '' : 's'} from real orders
        </span>
      </div>
      <ol
        className="m-0 p-0 list-none flex flex-col gap-1 min-w-[200px] flex-1 max-w-[340px]"
        aria-label="Ratings by stars"
      >
        {[5, 4, 3, 2, 1].map((n) => (
          <li key={n} className="grid grid-cols-[18px_1fr_28px] items-center gap-2 text-[12.5px] text-ink2">
            <span className="tabular-nums">{n}★</span>
            <span className="h-2 rounded-full bg-sunk overflow-hidden">
              <span
                className="block h-full rounded-full bg-marigold"
                style={{ width: `${(summary.stars[n - 1]! / most) * 100}%` }}
              />
            </span>
            <span className="text-right tabular-nums">{summary.stars[n - 1]}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** One review: stars, first name, when, what they bought, the comment and the place's reply. */
export function ReviewItem({ r, place, children }: { r: ReviewDto; place: string; children?: ReactNode }) {
  return (
    <li className={`flex flex-col gap-1.5 py-4 ${r.hidden ? 'opacity-60' : ''}`}>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <Stars value={r.stars} size={15} />
        <span className="text-[14px] font-bold text-ink">{r.name}</span>
        <span className="text-[13px] text-ink2">{when(r.at)}</span>
        {r.hidden && (
          <span className="rounded-full bg-sunk px-2 py-0.5 text-[11.5px] font-semibold text-ink2">
            Hidden by admin
          </span>
        )}
      </div>
      {r.comment && <p className="m-0 text-[15px] leading-relaxed text-ink">{r.comment}</p>}
      {r.items && <p className="m-0 text-[12.5px] text-ink2 line-clamp-1">Ordered: {r.items}</p>}
      {r.reply && (
        <p className="m-0 mt-1 border-l-[3px] border-teal pl-3 text-[14px] leading-relaxed text-ink2">
          <strong className="text-ink">Reply from {place}:</strong> {r.reply}
        </p>
      )}
      {children}
    </li>
  );
}

/** A restaurant's or shop's reviews for students: summary, then the latest reviews. */
export function PlaceReviews({ slug, name }: { slug: string; name: string }) {
  const q = useQuery({
    queryKey: ['place-reviews', slug],
    queryFn: () => api.placeReviews(slug),
    staleTime: 60_000,
  });
  if (q.isLoading) return <Skeleton className="h-40" />;
  if (q.isError || !q.data) return <p className="m-0 text-[14px] text-ink2">Couldn't load the reviews.</p>;
  const { summary, reviews } = q.data;
  if (!summary.count)
    return (
      <div className="flex flex-col gap-1 py-2">
        <p className="m-0 text-[17px] font-bold text-ink">No ratings yet</p>
        <p className="m-0 text-[14.5px] text-ink2 max-w-[520px]">
          Ratings come only from students who ordered here. After your order arrives, you can rate it from the
          order screen.
        </p>
      </div>
    );
  return (
    <div className="flex flex-col gap-4">
      <RatingSummary summary={summary} />
      <ul className="m-0 p-0 list-none divide-y divide-line max-w-[760px]">
        {reviews.map((r) => (
          <ReviewItem key={`${r.at}${r.name}`} r={r} place={name} />
        ))}
      </ul>
    </div>
  );
}
