import { type MessOrderDto, REVIEW } from '@ss/contracts';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { api, friendly } from '../../lib/api';
import { Button } from '../../shared/ui/button';
import { StarInput, Stars } from './stars';

/**
 * Rate a finished order: stars, an optional comment, and the place's reply under it. Shown on the
 * order once it's delivered (only the student who bought it sees this). Can be changed for
 * REVIEW.withinDays days.
 */
export function RateOrder({ order, place = 'restaurant' }: { order: MessOrderDto; place?: string }) {
  const qc = useQueryClient();
  const existing = order.review ?? null;
  const [editing, setEditing] = useState(!existing);
  const [stars, setStars] = useState(existing?.stars ?? 0);
  const [comment, setComment] = useState(existing?.comment ?? '');
  const save = useMutation({
    mutationFn: () => api.reviewOrder(order.id, { stars, comment: comment.trim() }),
    onSuccess: (review) => {
      qc.setQueryData<MessOrderDto[]>(['my-mess-orders'], (old) =>
        old?.map((o) => (o.id === order.id ? { ...o, review } : o)),
      );
      void qc.invalidateQueries({ queryKey: ['place-reviews', order.messSlug] });
      void qc.invalidateQueries({ queryKey: ['messes'] });
      setEditing(false);
    },
  });

  if (!existing && !order.canReview) return null;

  if (existing && !editing)
    return (
      <section aria-label="Your rating" className="flex flex-col gap-2 rounded-2xl bg-sunk px-4 py-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2 text-[14px] font-semibold text-ink">
            Your rating <Stars value={existing.stars} size={17} />
          </span>
          {order.canReview && (
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="border-0 bg-transparent p-0 text-[13.5px] font-semibold text-ink2 underline underline-offset-4 cursor-pointer"
            >
              Change
            </button>
          )}
        </div>
        {existing.comment && (
          <p className="m-0 text-[14.5px] leading-relaxed text-ink">“{existing.comment}”</p>
        )}
        {existing.reply && (
          <p className="m-0 border-l-[3px] border-teal pl-3 text-[14px] leading-relaxed text-ink2">
            <strong className="text-ink">{order.messName} replied:</strong> {existing.reply}
          </p>
        )}
      </section>
    );

  return (
    <form
      aria-label="Rate this order"
      className="flex flex-col gap-3 rounded-2xl border-[1.5px] border-marigold/60 bg-marigold-soft/50 px-4 py-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (stars) save.mutate();
      }}
    >
      <div className="flex flex-col gap-0.5">
        <p className="m-0 text-[16px] font-bold text-ink">How was your order?</p>
        <p className="m-0 text-[13px] text-ink2">
          Only people who bought can rate. It shows on the {place}'s page with your first name.
        </p>
      </div>
      <StarInput value={stars} onChange={setStars} />
      {stars > 0 && (
        <>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            maxLength={REVIEW.commentMax}
            rows={3}
            placeholder={stars >= 4 ? 'What did you like? (optional)' : 'What went wrong? (optional)'}
            aria-label="Your comment"
            className="w-full rounded-xl border-[1.5px] border-line bg-surface px-3.5 py-2.5 text-[15px] text-ink outline-none focus:border-teal resize-y"
          />
          <div className="flex flex-wrap items-center gap-3">
            <Button type="submit" variant="brand" size="sm" disabled={save.isPending}>
              {save.isPending ? 'Saving…' : existing ? 'Save rating' : 'Post rating'}
            </Button>
            {existing && (
              <Button variant="ghost" size="sm" onClick={() => setEditing(false)}>
                Cancel
              </Button>
            )}
            <span className="text-[12px] text-ink2 tabular-nums">
              {comment.length}/{REVIEW.commentMax}
            </span>
          </div>
        </>
      )}
      {save.error && (
        <p role="alert" className="m-0 text-[13.5px] text-blush-text">
          {friendly(save.error)}
        </p>
      )}
    </form>
  );
}
