import type {
  OrderReviewFields,
  OrderReviewKey,
  OrderReviewRecord,
  OrderReviewRepository,
} from '../domain/campus-ports';

/** Reviews kept in memory (tests and the demo server). */
export class MemoryOrderReviews implements OrderReviewRepository {
  readonly rows = new Map<string, OrderReviewRecord>();
  constructor(private readonly now: () => Date = () => new Date()) {}
  async find(orderId: string) {
    const r = this.rows.get(orderId);
    return r ? structuredClone(r) : null;
  }
  async findMany(orderIds: string[]) {
    return orderIds.flatMap((id) => (this.rows.has(id) ? [structuredClone(this.rows.get(id)!)] : []));
  }
  async listRated(slug: string | null, limit: number) {
    return structuredClone(
      [...this.rows.values()]
        .filter((r) => r.stars > 0 && (!slug || r.messSlug === slug))
        .sort((a, b) => (b.reviewedAt?.getTime() ?? 0) - (a.reviewedAt?.getTime() ?? 0))
        .slice(0, limit),
    );
  }
  async starsByPlace() {
    return [...this.rows.values()]
      .filter((r) => r.stars > 0 && !r.hidden)
      .map((r) => ({ messSlug: r.messSlug, stars: r.stars }));
  }
  async customerStars(userIds: string[]) {
    const want = new Set(userIds);
    return [...this.rows.values()]
      .filter((r) => r.customerStars > 0 && want.has(r.userId))
      .map((r) => ({ userId: r.userId, stars: r.customerStars }));
  }
  async upsert(key: OrderReviewKey, fields: OrderReviewFields) {
    const current: OrderReviewRecord = this.rows.get(key.orderId) ?? {
      ...key,
      stars: 0,
      comment: '',
      name: '',
      items: '',
      reviewedAt: null,
      reply: '',
      replyAt: null,
      hidden: false,
      customerStars: 0,
      customerNote: '',
      updatedAt: this.now(),
    };
    const next = { ...current, ...fields, updatedAt: this.now() };
    this.rows.set(key.orderId, next);
    return structuredClone(next);
  }
}
