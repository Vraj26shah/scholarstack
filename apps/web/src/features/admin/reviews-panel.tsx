import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { api, friendly } from '../../lib/api';
import { Button } from '../../shared/ui/button';
import { ErrorState, Skeleton } from '../../shared/ui/feedback';
import { ReviewItem } from '../reviews/place-reviews';
import { Panel } from './ui';

/** Admin › Campus › Reviews: every rating from every restaurant and shop, with Hide for abuse. */
export function ReviewsPanel() {
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ['admin-reviews'], queryFn: api.adminReviews });
  const messes = useQuery({ queryKey: ['admin-messes'], queryFn: api.adminMesses });
  const [place, setPlace] = useState('');
  const hide = useMutation({
    mutationFn: ({ id, hidden }: { id: string; hidden: boolean }) => api.adminHideReview(id, hidden),
    onSuccess: () => void qc.invalidateQueries({ queryKey: ['admin-reviews'] }),
  });
  const name = (slug: string) => messes.data?.find((m) => m.slug === slug)?.name ?? slug;
  const list = (q.data ?? []).filter((r) => !place || r.messSlug === place);
  const slugs = [...new Set((q.data ?? []).map((r) => r.messSlug))];

  return (
    <Panel title="Ratings & reviews">
      <p className="m-0 text-[14px] text-ink2 max-w-[720px]">
        Only students who received an order can rate it. Hide a review that is abusive, fake or shares
        someone's details: it leaves the page and the average, and the owner sees it marked hidden.
      </p>
      {slugs.length > 1 && (
        <select
          value={place}
          onChange={(e) => setPlace(e.target.value)}
          aria-label="Place"
          className="self-start h-10 rounded-xl border-[1.5px] border-line bg-surface px-3 text-[14px]"
        >
          <option value="">Every place</option>
          {slugs.map((s) => (
            <option key={s} value={s}>
              {name(s)}
            </option>
          ))}
        </select>
      )}
      {q.isLoading ? (
        <Skeleton className="h-40" />
      ) : q.isError ? (
        <ErrorState title="Couldn't load reviews" message={friendly(q.error)} onRetry={() => q.refetch()} />
      ) : !list.length ? (
        <p className="m-0 text-ink2">No ratings yet.</p>
      ) : (
        <ul className="m-0 p-0 list-none divide-y divide-line max-w-[860px]">
          {list.map((r) => (
            <ReviewItem key={r.orderId} r={r} place={name(r.messSlug)}>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <span className="text-[13px] font-semibold text-ink2">{name(r.messSlug)}</span>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={hide.isPending}
                  onClick={() => hide.mutate({ id: r.orderId, hidden: !r.hidden })}
                >
                  {r.hidden ? 'Show again' : 'Hide'}
                </Button>
              </div>
            </ReviewItem>
          ))}
        </ul>
      )}
    </Panel>
  );
}
