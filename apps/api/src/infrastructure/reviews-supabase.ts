import type { SupabaseClient } from '@supabase/supabase-js';
import type {
  OrderReviewFields,
  OrderReviewKey,
  OrderReviewRecord,
  OrderReviewRepository,
} from '../domain/campus-ports';
import { type Row, must } from './supabase';

const isUuid = (s: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);
const date = (v: unknown) => (v ? new Date(v as string) : null);

const toReview = (r: Row): OrderReviewRecord => ({
  orderId: r.order_id as string,
  messSlug: r.mess_slug as string,
  userId: r.user_id as string,
  stars: Number(r.stars ?? 0),
  comment: (r.comment as string) ?? '',
  name: (r.name as string) ?? '',
  items: (r.items as string) ?? '',
  reviewedAt: date(r.reviewed_at),
  reply: (r.reply as string) ?? '',
  replyAt: date(r.reply_at),
  hidden: !!r.hidden,
  customerStars: Number(r.customer_stars ?? 0),
  customerNote: (r.customer_note as string) ?? '',
  updatedAt: new Date(r.updated_at as string),
});

const COLUMNS: Record<keyof OrderReviewFields, string> = {
  stars: 'stars',
  comment: 'comment',
  name: 'name',
  items: 'items',
  reviewedAt: 'reviewed_at',
  reply: 'reply',
  replyAt: 'reply_at',
  hidden: 'hidden',
  customerStars: 'customer_stars',
  customerNote: 'customer_note',
};

/** public.order_reviews (server only). */
export class SupabaseOrderReviews implements OrderReviewRepository {
  constructor(private readonly db: SupabaseClient) {}
  async find(orderId: string) {
    if (!isUuid(orderId)) return null;
    const row = must(
      await this.db.from('order_reviews').select('*').eq('order_id', orderId).maybeSingle(),
    ) as Row | null;
    return row ? toReview(row) : null;
  }
  async findMany(orderIds: string[]) {
    const ids = orderIds.filter(isUuid);
    if (!ids.length) return [];
    return (must(await this.db.from('order_reviews').select('*').in('order_id', ids)) as Row[]).map(toReview);
  }
  async listRated(slug: string | null, limit: number) {
    let q = this.db
      .from('order_reviews')
      .select('*')
      .gt('stars', 0)
      .order('reviewed_at', { ascending: false })
      .limit(limit);
    if (slug) q = q.eq('mess_slug', slug);
    return (must(await q) as Row[]).map(toReview);
  }
  async starsByPlace() {
    const rows = must(
      await this.db
        .from('order_reviews')
        .select('mess_slug, stars')
        .gt('stars', 0)
        .eq('hidden', false)
        .limit(50_000),
    ) as Row[];
    return rows.map((r) => ({ messSlug: r.mess_slug as string, stars: Number(r.stars) }));
  }
  async customerStars(userIds: string[]) {
    const ids = userIds.filter(isUuid);
    if (!ids.length) return [];
    const rows = must(
      await this.db
        .from('order_reviews')
        .select('user_id, customer_stars')
        .in('user_id', ids)
        .gt('customer_stars', 0),
    ) as Row[];
    return rows.map((r) => ({ userId: r.user_id as string, stars: Number(r.customer_stars) }));
  }
  async upsert(key: OrderReviewKey, fields: OrderReviewFields) {
    const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
    for (const [k, v] of Object.entries(fields)) {
      const col = COLUMNS[k as keyof OrderReviewFields];
      if (col) patch[col] = v instanceof Date ? v.toISOString() : v;
    }
    const existing = await this.find(key.orderId);
    const row = existing
      ? must(
          await this.db.from('order_reviews').update(patch).eq('order_id', key.orderId).select('*').single(),
        )
      : must(
          await this.db
            .from('order_reviews')
            .insert({ order_id: key.orderId, mess_slug: key.messSlug, user_id: key.userId, ...patch })
            .select('*')
            .single(),
        );
    return toReview(row as Row);
  }
}
