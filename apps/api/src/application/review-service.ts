import {
  type CustomerRatingInput,
  type MessDto,
  type MessOrderDto,
  type MessSummaryDto,
  type PlaceReviewsDto,
  REVIEW,
  type RatingSummaryDto,
  type ReviewDto,
  type ReviewInput,
  summarise,
} from '@ss/contracts';
import type {
  MessOrderRecord,
  MessOrderRepository,
  MessRepository,
  OrderReviewRecord,
  OrderReviewRepository,
} from '../domain/campus-ports';
import type { Principal } from '../domain/entities';
import type { Clock } from '../domain/ports';
import { fail } from './errors';

const DAY_MS = 24 * 3600 * 1000;

/** The part of the order service reviews need: may this person run that place? */
interface OwnerCheck {
  ownedMess(p: Principal, admin: boolean, slug: string): Promise<unknown>;
}

const keyOf = (o: MessOrderRecord) => ({ orderId: o.id, messSlug: o.messSlug, userId: o.userId });
const firstName = (name: string) => name.trim().split(/\s+/)[0]?.slice(0, 30) || 'Student';
const itemsOf = (o: MessOrderRecord) =>
  o.lines
    .map((l) => `${l.qty} × ${l.name}`)
    .join(', ')
    .slice(0, 300);

/**
 * Ratings and reviews, one per order. Only the student who bought can rate, and only once the
 * order is finished; the owner replies and can rate the customer (privately). Averages show on
 * every restaurant and shop page.
 */
export class ReviewService {
  /** Averages per place, cached briefly (every page view asks for them). */
  private cache: { at: number; value: Map<string, RatingSummaryDto> } | null = null;

  constructor(
    private readonly reviews: OrderReviewRepository,
    private readonly orders: MessOrderRepository,
    private readonly messes: MessRepository,
    private readonly owners: OwnerCheck,
    private readonly clock: Clock,
  ) {}

  /** A finished order the student may still rate (or change their rating on). */
  canReview(o: MessOrderRecord) {
    return (
      o.status === 'done' && this.clock.now().getTime() - o.updatedAt.getTime() < REVIEW.withinDays * DAY_MS
    );
  }

  // ── Students ──

  async review(p: Principal, orderId: string, input: ReviewInput) {
    const order = await this.orders.find(orderId);
    if (!order || order.userId !== p.userId) throw fail.notFound('That order');
    if (order.status !== 'done') throw fail.badRequest('You can rate an order once you have it.');
    if (!this.canReview(order))
      throw fail.badRequest(`Orders can be rated for ${REVIEW.withinDays} days after they arrive.`);
    const saved = await this.reviews.upsert(keyOf(order), {
      stars: input.stars,
      comment: input.comment,
      name: firstName(order.name),
      items: itemsOf(order),
      reviewedAt: this.clock.now(),
    });
    this.cache = null;
    return { stars: saved.stars, comment: saved.comment, reply: saved.reply };
  }

  /** The student's own orders, with their ratings and whether each can be rated. */
  async decorateMine(list: MessOrderDto[]): Promise<MessOrderDto[]> {
    const rows = new Map((await this.reviews.findMany(list.map((o) => o.id))).map((r) => [r.orderId, r]));
    const now = this.clock.now().getTime();
    return list.map((o) => {
      const r = rows.get(o.id);
      return {
        ...o,
        review: r && r.stars > 0 ? { stars: r.stars, comment: r.comment, reply: r.reply } : null,
        canReview: o.status === 'done' && now - Date.parse(o.updatedAt) < REVIEW.withinDays * DAY_MS,
      };
    });
  }

  // ── Owners ──

  /** The owner's board and lists: the student's rating, the owner's own rating of the customer,
   *  and the average stars owners gave each customer (next to their no-shows). */
  async decorateForOwner(list: MessOrderDto[], slug: string): Promise<MessOrderDto[]> {
    if (!list.length) return list;
    const since = new Date(this.clock.now().getTime() - 90 * DAY_MS);
    const records = await this.orders.listForMess(slug, since, 2000);
    const userIds = new Map(records.map((o) => [o.id, o.userId]));
    const [rows, given] = await Promise.all([
      this.reviews.findMany(list.map((o) => o.id)),
      this.reviews.customerStars([...new Set(userIds.values())]),
    ]);
    const byOrder = new Map(rows.map((r) => [r.orderId, r]));
    const byUser = new Map<string, number[]>();
    for (const g of given) byUser.set(g.userId, [...(byUser.get(g.userId) ?? []), g.stars]);
    return list.map((o) => {
      const r = byOrder.get(o.id);
      const stars = byUser.get(userIds.get(o.id) ?? '');
      return {
        ...o,
        review: r && r.stars > 0 && !r.hidden ? { stars: r.stars, comment: r.comment, reply: r.reply } : null,
        customerRating: r && r.customerStars > 0 ? { stars: r.customerStars, note: r.customerNote } : null,
        trust: o.trust ? { ...o.trust, stars: stars?.length ? summarise(stars).average : null } : o.trust,
      };
    });
  }

  async reply(p: Principal, admin: boolean, orderId: string, reply: string) {
    const order = await this.orders.find(orderId);
    if (!order) throw fail.notFound('That order');
    await this.owners.ownedMess(p, admin, order.messSlug);
    const current = await this.reviews.find(orderId);
    if (!current || current.stars === 0)
      throw fail.badRequest('There is no review on that order to reply to.');
    const saved = await this.reviews.upsert(keyOf(order), {
      reply,
      replyAt: reply ? this.clock.now() : null,
    });
    return this.toDto(saved, true);
  }

  async rateCustomer(p: Principal, admin: boolean, orderId: string, input: CustomerRatingInput) {
    const order = await this.orders.find(orderId);
    if (!order) throw fail.notFound('That order');
    await this.owners.ownedMess(p, admin, order.messSlug);
    if (order.status !== 'done' && !order.chat.noShowAt)
      throw fail.badRequest('Rate the customer once the order is handed over.');
    const saved = await this.reviews.upsert(keyOf(order), {
      customerStars: input.stars,
      customerNote: input.note,
    });
    return { stars: saved.customerStars, note: saved.customerNote };
  }

  /** Every review of the owner's place (hidden ones marked), newest first. */
  async ownerReviews(p: Principal, admin: boolean, slug: string): Promise<PlaceReviewsDto> {
    await this.owners.ownedMess(p, admin, slug);
    const rows = await this.reviews.listRated(slug, 300);
    return {
      summary: summarise(rows.filter((r) => !r.hidden).map((r) => r.stars)),
      reviews: rows.map((r) => this.toDto(r, true)),
    };
  }

  // ── Everyone ──

  /** A place's public reviews: the summary and the latest ones (hidden ones left out). */
  async forPlace(slug: string, admin: boolean): Promise<PlaceReviewsDto> {
    const mess = await this.messes.find(slug);
    if (!mess || mess.kind === 'hostel' || (!mess.published && !admin)) throw fail.notFound('That place');
    const rows = (await this.reviews.listRated(slug, 500)).filter((r) => !r.hidden);
    return {
      summary: summarise(rows.map((r) => r.stars)),
      reviews: rows.slice(0, REVIEW.pageSize).map((r) => this.toDto(r, admin)),
    };
  }

  async summaries(): Promise<Map<string, RatingSummaryDto>> {
    const now = this.clock.now().getTime();
    if (this.cache && now - this.cache.at < 60_000) return this.cache.value;
    const by = new Map<string, number[]>();
    for (const r of await this.reviews.starsByPlace())
      by.set(r.messSlug, [...(by.get(r.messSlug) ?? []), r.stars]);
    const value = new Map([...by].map(([slug, stars]) => [slug, summarise(stars)]));
    this.cache = { at: now, value };
    return value;
  }

  private short(s: RatingSummaryDto | undefined) {
    return s?.average ? { average: s.average, count: s.count } : null;
  }

  async withRatings(list: MessSummaryDto[]): Promise<MessSummaryDto[]> {
    const all = await this.summaries();
    return list.map((m) => ({ ...m, rating: m.kind === 'hostel' ? null : this.short(all.get(m.slug)) }));
  }

  async withRating(m: MessDto): Promise<MessDto> {
    if (m.kind === 'hostel') return { ...m, rating: null };
    return { ...m, rating: this.short((await this.summaries()).get(m.slug)) };
  }

  // ── Admins ──

  async adminList(): Promise<(ReviewDto & { messSlug: string })[]> {
    return (await this.reviews.listRated(null, 300)).map((r) => ({
      ...this.toDto(r, true),
      messSlug: r.messSlug,
    }));
  }

  async adminHide(orderId: string, hidden: boolean) {
    const r = await this.reviews.find(orderId);
    if (!r) throw fail.notFound('That review');
    await this.reviews.upsert(r, { hidden });
    this.cache = null;
    return { ok: true as const };
  }

  private toDto(r: OrderReviewRecord, insider: boolean): ReviewDto {
    return {
      orderId: insider ? r.orderId : '',
      stars: r.stars,
      comment: r.comment,
      name: r.name || 'Student',
      items: r.items,
      at: (r.reviewedAt ?? r.updatedAt).toISOString(),
      reply: r.reply,
      replyAt: r.replyAt?.toISOString() ?? null,
      hidden: insider ? r.hidden : false,
      code: '',
    };
  }
}
