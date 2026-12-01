import { z } from 'zod';

// ════════════════════════════════════════════════════════════════════════════
// Ratings and reviews, one per order
//
// Only someone who actually bought can review: the student rates a finished order (1–5 stars and
// an optional comment) within REVIEW.withinDays. The restaurant or shop sees every review and can
// reply once (editable); the reply shows under the review on their page. The owner can also rate
// the customer (private: only owners see a student's customer rating, as a trust signal next to
// no-shows). Admins can hide a review that breaks the rules.
// ════════════════════════════════════════════════════════════════════════════

export const REVIEW = {
  /** A finished order can be reviewed (or the review changed) for this long. */
  withinDays: 30,
  commentMax: 500,
  replyMax: 500,
  customerNoteMax: 200,
  /** Reviews shown on a place's page. */
  pageSize: 30,
} as const;

export const STAR_WORDS = ['', 'Bad', 'Not good', 'Okay', 'Good', 'Loved it'] as const;

const stars = z.number().int().min(1, 'Pick 1 to 5 stars').max(5);

export const ReviewBody = z.object({
  stars,
  comment: z.string().trim().max(REVIEW.commentMax).default(''),
});
export type ReviewInput = z.infer<typeof ReviewBody>;

export const ReviewReplyBody = z.object({ reply: z.string().trim().max(REVIEW.replyMax) });

export const CustomerRatingBody = z.object({
  stars,
  note: z.string().trim().max(REVIEW.customerNoteMax).default(''),
});
export type CustomerRatingInput = z.infer<typeof CustomerRatingBody>;

export const ReviewHiddenBody = z.object({ hidden: z.boolean() });

/** Average stars and how many, with the count at each star (index 0 = 1 star). */
export interface RatingSummaryDto {
  average: number | null;
  count: number;
  stars: [number, number, number, number, number];
}

export interface ReviewDto {
  orderId: string;
  stars: number;
  comment: string;
  /** The reviewer's first name only. */
  name: string;
  /** What they bought, e.g. "2 × Paneer butter masala, 1 × Lassi". */
  items: string;
  at: string;
  reply: string;
  replyAt: string | null;
  /** Owners and admins only: an admin hid it from the public page. */
  hidden: boolean;
  /** Owners and admins only: the order's short code. */
  code: string;
}

export interface PlaceReviewsDto {
  summary: RatingSummaryDto;
  reviews: ReviewDto[];
}

/** On an order: the student's review, and whether they may write or change one now. */
export interface OrderReviewDto {
  stars: number;
  comment: string;
  reply: string;
}

/** What the owner said about the customer on one order (owners only). */
export interface CustomerRatingDto {
  stars: number;
  note: string;
}

export const emptySummary = (): RatingSummaryDto => ({ average: null, count: 0, stars: [0, 0, 0, 0, 0] });

/** Adds up star counts into a summary (average to one decimal). */
export function summarise(all: number[]): RatingSummaryDto {
  const out = emptySummary();
  for (const s of all) if (s >= 1 && s <= 5) out.stars[s - 1]! += 1;
  out.count = out.stars.reduce((a, b) => a + b, 0);
  out.average = out.count
    ? Math.round((out.stars.reduce((n, c, i) => n + c * (i + 1), 0) / out.count) * 10) / 10
    : null;
  return out;
}
