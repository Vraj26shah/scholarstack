import { type MessOrderDto, type PlaceReviewsDto, REVIEW, type ReviewDto } from '@ss/contracts';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { api, friendly } from '../../lib/api';
import { Button } from '../../shared/ui/button';
import { ErrorState, Skeleton } from '../../shared/ui/feedback';
import { RatingSummary, ReviewItem } from './place-reviews';
import { StarInput, Stars } from './stars';

/** The owner's answer under one review: write, change or remove it. */
function ReplyBox({ slug, r }: { slug: string; r: ReviewDto }) {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState(r.reply);
  const save = useMutation({
    mutationFn: (reply: string) => api.ownerReply(r.orderId, reply),
    onSuccess: (saved) => {
      qc.setQueryData<PlaceReviewsDto>(['owner-reviews', slug], (old) =>
        old ? { ...old, reviews: old.reviews.map((x) => (x.orderId === r.orderId ? saved : x)) } : old,
      );
      setOpen(false);
    },
  });
  if (!open)
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="self-start mt-1 border-0 bg-transparent p-0 text-[13.5px] font-semibold text-teal-text underline underline-offset-4 cursor-pointer"
      >
        {r.reply ? 'Change reply' : 'Reply'}
      </button>
    );
  return (
    <form
      className="flex flex-col gap-2 mt-1"
      onSubmit={(e) => {
        e.preventDefault();
        save.mutate(text.trim());
      }}
    >
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        maxLength={REVIEW.replyMax}
        rows={2}
        placeholder="Thank them, or say what you changed. Everyone sees your reply."
        aria-label="Your reply"
        className="w-full max-w-[620px] rounded-xl border-[1.5px] border-line bg-surface px-3.5 py-2.5 text-[15px] text-ink outline-none focus:border-teal"
      />
      <div className="flex flex-wrap gap-2">
        <Button type="submit" size="sm" variant="brand" disabled={save.isPending}>
          {save.isPending ? 'Saving…' : 'Post reply'}
        </Button>
        {r.reply && (
          <Button size="sm" variant="ghost" onClick={() => save.mutate('')} disabled={save.isPending}>
            Remove reply
          </Button>
        )}
        <Button size="sm" variant="ghost" onClick={() => setOpen(false)}>
          Cancel
        </Button>
      </div>
      {save.error && <p className="m-0 text-[13px] text-blush-text">{friendly(save.error)}</p>}
    </form>
  );
}

/** The owner's Reviews tab: their average, every review, and a reply on each. */
export function OwnerReviews({ slug, name }: { slug: string; name: string }) {
  const q = useQuery({ queryKey: ['owner-reviews', slug], queryFn: () => api.ownerReviews(slug) });
  const [filter, setFilter] = useState<'all' | 'unanswered' | 'low'>('all');
  if (q.isLoading) return <Skeleton className="h-60" />;
  if (q.isError || !q.data)
    return (
      <ErrorState
        title="Couldn't load your reviews"
        message={friendly(q.error)}
        onRetry={() => q.refetch()}
      />
    );
  const { summary, reviews } = q.data;
  const shown = reviews.filter((r) =>
    filter === 'unanswered' ? !r.reply : filter === 'low' ? r.stars <= 3 : true,
  );
  return (
    <div className="flex flex-col gap-5">
      {summary.count ? (
        <RatingSummary summary={summary} />
      ) : (
        <p className="m-0 text-[15px] text-ink2 max-w-[560px]">
          No ratings yet. Students can rate an order once it's handed over. Good food and quick replies bring
          good ratings, and they show at the top of your page.
        </p>
      )}
      {reviews.length > 0 && (
        <>
          <div
            role="tablist"
            aria-label="Show"
            className="inline-flex self-start rounded-full border border-line p-1"
          >
            {(
              [
                ['all', `All ${reviews.length}`],
                ['unanswered', `Not replied ${reviews.filter((r) => !r.reply).length}`],
                ['low', `3★ or less ${reviews.filter((r) => r.stars <= 3).length}`],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={filter === k}
                onClick={() => setFilter(k)}
                className={`h-8 rounded-full px-3.5 text-[13px] font-semibold ${filter === k ? 'bg-ink text-bg' : 'text-ink2'}`}
              >
                {label}
              </button>
            ))}
          </div>
          <ul className="m-0 p-0 list-none divide-y divide-line max-w-[820px]">
            {shown.map((r) => (
              <ReviewItem key={r.orderId} r={r} place={name}>
                <ReplyBox slug={slug} r={r} />
              </ReviewItem>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

/**
 * On a finished order in the owner's lists: what the student said, and the owner's own private
 * rating of the customer (other places see the average, next to no-shows).
 */
export function OrderRatings({
  order,
  slug,
  compact = false,
}: { order: MessOrderDto; slug: string; compact?: boolean }) {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [stars, setStars] = useState(order.customerRating?.stars ?? 0);
  const [note, setNote] = useState(order.customerRating?.note ?? '');
  const rate = useMutation({
    mutationFn: (s: number) => api.ownerRateCustomer(order.id, { stars: s, note: note.trim() }),
    onSuccess: (customerRating) => {
      // The website board and the Partner app keep their own copies of the list.
      for (const key of ['owner-orders', 'partner-orders'])
        qc.setQueryData<MessOrderDto[]>([key, slug], (old) =>
          old?.map((o) => (o.id === order.id ? { ...o, customerRating } : o)),
        );
      setOpen(false);
    },
  });
  const done = order.status === 'done' || order.noShow;
  if (!done && !order.review) return null;
  return (
    <div className={`flex flex-col gap-2 ${compact ? '' : 'rounded-xl bg-sunk px-3.5 py-3'}`}>
      {order.review ? (
        <p className="m-0 flex flex-wrap items-center gap-2 text-[14px] text-ink">
          <span className="font-semibold">Student rated</span> <Stars value={order.review.stars} size={15} />
          {order.review.comment && <span className="text-ink2">“{order.review.comment}”</span>}
        </p>
      ) : (
        done && <p className="m-0 text-[13px] text-ink2">Not rated by the student yet.</p>
      )}
      {done &&
        (open ? (
          <div className="flex flex-col gap-2">
            <span className="text-[13px] font-semibold text-ink2">
              Rate this customer (only restaurants and shops see it)
            </span>
            <StarInput value={stars} onChange={setStars} size={28} label="Customer rating" />
            <input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={REVIEW.customerNoteMax}
              placeholder="Private note (optional): polite, paid on time…"
              aria-label="Private note"
              className="h-10 w-full max-w-[460px] rounded-xl border-[1.5px] border-line bg-surface px-3 text-[14px] text-ink outline-none focus:border-teal"
            />
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="brand"
                disabled={!stars || rate.isPending}
                onClick={() => rate.mutate(stars)}
              >
                Save
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setOpen(false)}>
                Cancel
              </Button>
            </div>
            {rate.error && <p className="m-0 text-[13px] text-blush-text">{friendly(rate.error)}</p>}
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="self-start border-0 bg-transparent p-0 text-[13.5px] font-semibold text-teal-text underline underline-offset-4 cursor-pointer"
          >
            {order.customerRating ? (
              <span className="inline-flex items-center gap-1.5">
                You rated the customer <Stars value={order.customerRating.stars} size={13} /> · change
              </span>
            ) : (
              'Rate this customer'
            )}
          </button>
        ))}
    </div>
  );
}
