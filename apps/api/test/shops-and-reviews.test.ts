import { deflateSync } from 'node:zlib';
import { shopSchedule } from '@ss/contracts';
import { beforeEach, describe, expect, it } from 'vitest';
import { countPdfPages, pdfPages } from '../src/application/order-service';
import type { memoryContainer } from '../src/composition/memory';
import type { createApp } from '../src/http/app';
import { Browser, type TestClock, setup } from './harness';

let app: ReturnType<typeof createApp>;
let env: ReturnType<typeof memoryContainer>;
let clock: TestClock;
const MIN = 60_000;
const SHOP = 'test-print-shop';
const OWNER = 'print.owner@gmail.com';

beforeEach(() => {
  ({ env, app, clock } = setup());
});
const signedIn = async (email: string) => {
  const b = new Browser(app);
  await b.signIn(email);
  return b;
};
const live = (key: string) => {
  const f = env.db.features.get(key);
  if (f) env.db.features.set(key, { ...f, status: 'live' });
  else env.db.features.set(key, { key, title: key, blurb: '', status: 'live', sort: 9 });
};
const pdf = (pages: number) =>
  new TextEncoder().encode(
    `%PDF-1.4\n${Array.from({ length: pages }, (_, i) => `${i + 3} 0 obj << /Type /Page /Parent 2 0 R >> endobj`).join('\n')}\n2 0 obj << /Type /Pages /Count ${pages} >> endobj\n%%EOF`,
  );

async function makeShop() {
  const admin = await signedIn('admin@vitbhopal.ac.in');
  const created = await admin.call('POST', '/admin/mess', {
    slug: SHOP,
    name: 'Test Print Shop',
    kind: 'shop',
    shopType: 'printing',
    opens: '09:00',
    closes: '21:00',
    printRates: { bw: 2, colour: 10, bwDouble: 1, binding: 30 },
    place: 'Gate 2',
    source: 'owner',
    order: [
      { title: 'Extras', items: [{ name: 'Lamination', price: 20, note: '', photo: '', available: true }] },
    ],
    ownerEmails: [OWNER],
    ordersOpen: true,
    cycleStart: '2026-10-12',
    published: true,
    ...shopSchedule('09:00', '21:00'),
  });
  expect(created.status).toBe(200);
  return admin;
}

describe('campus shops', () => {
  it('stay hidden from students until Campus shops is launched, even with the mess menu live', async () => {
    await makeShop();
    live('mess-menu');
    const student = await signedIn('asha.25bce10001@vitbhopal.ac.in');
    const list = (await student.call('GET', '/mess')).json as { slug: string }[];
    expect(list.some((m) => m.slug === SHOP)).toBe(false);
    expect((await student.call('GET', `/mess/${SHOP}`)).status).toBe(404);
    live('shops');
    const after = (await student.call('GET', '/mess')).json as {
      slug: string;
      kind: string;
      shopType: string;
    }[];
    expect(after.find((m) => m.slug === SHOP)).toMatchObject({ kind: 'shop', shopType: 'printing' });
  });

  it('a print job: the server counts the pages and prices it from the shop’s rates; only the owner and the student can open the file', async () => {
    await makeShop();
    live('shops');
    const student = await signedIn('asha.25bce10001@vitbhopal.ac.in');
    const up = await student.call('POST', `/messes/${SHOP}/print-file`, pdf(12));
    expect(up.status).toBe(200);
    expect(up.json.pages).toBe(12);
    expect(up.json.file).toMatch(/^[a-f0-9]{24}\.pdf$/);
    // Not a PDF or picture: refused.
    expect(
      (await student.call('POST', `/messes/${SHOP}/print-file`, new TextEncoder().encode('hello'))).status,
    ).toBe(400);

    const placed = await student.call('POST', `/mess/${SHOP}/orders`, {
      lines: [{ name: 'Lamination', qty: 1, detail: '' }],
      // The browser claims 1 page: the server counts 12.
      print: [
        {
          file: up.json.file,
          fileName: 'lab.pdf',
          pages: 1,
          copies: 2,
          colour: false,
          doubleSided: true,
          binding: true,
        },
      ],
      mode: 'pickup',
      name: 'Asha',
      phone: '9876543210',
      phoneConfirmed: true,
    });
    expect(placed.status).toBe(200);
    const print = placed.json.lines.find((l: { file?: string }) => l.file);
    // 12 pages × ₹1 (both sides) + ₹30 binding = ₹42 a copy, 2 copies.
    expect(print).toMatchObject({ qty: 2, price: 42, fileName: 'lab.pdf' });
    expect(placed.json.total).toBe(20 + 84);

    const owner = await signedIn(OWNER);
    expect((await owner.call('GET', `/print-files/${SHOP}/${up.json.file}`)).status).toBe(200);
    expect((await student.call('GET', `/print-files/${SHOP}/${up.json.file}`)).status).toBe(200);
    const other = await signedIn('ravi.25bce10002@vitbhopal.ac.in');
    expect((await other.call('GET', `/print-files/${SHOP}/${up.json.file}`)).status).toBe(404);

    // The owner's list knows it's a shop.
    expect((await owner.call('GET', '/owner/messes')).json[0]).toMatchObject({
      kind: 'shop',
      shopType: 'printing',
    });

    // A week later the file is deleted.
    clock.advance(8 * 24 * 60 * MIN);
    expect(await env.container.orders.prunePrintFiles()).toBe(1);
    expect((await owner.call('GET', `/print-files/${SHOP}/${up.json.file}`)).status).toBe(404);
  });

  it('shop owners get Partner app logins (hostel messes do not), and students read "shop", not "restaurant"', async () => {
    const admin = await makeShop();
    live('shops');
    const login = await admin.call('POST', '/admin/owner-logins', { phone: '9876501234', messSlug: SHOP });
    expect(login.status, JSON.stringify(login.json)).toBe(200);
    expect(login.json.code).toMatch(/^\d{6}$/);
    expect(
      (
        await admin.call('POST', '/admin/owner-logins', {
          phone: '9876501235',
          messSlug: 'safal-hostel-mess',
        })
      ).status,
    ).toBe(404);

    const student = await signedIn('asha.25bce10001@vitbhopal.ac.in');
    const placed = await student.call('POST', `/mess/${SHOP}/orders`, {
      lines: [{ name: 'Lamination', qty: 1, detail: '' }],
      mode: 'pickup',
      name: 'Asha',
      phone: '9876543210',
      phoneConfirmed: true,
    });
    expect(placed.status).toBe(200);
    const owner = await signedIn(OWNER);
    expect(
      (
        await owner.call('PUT', `/owner/orders/${placed.json.id}`, {
          status: 'rejected',
          note: 'Out of sheets',
        })
      ).status,
    ).toBe(200);
    const chat = (await student.call('GET', `/chats/${placed.json.id}`)).json;
    const said = (chat.messages as { body: string }[]).map((m) => m.body).join(' | ');
    expect(said).toContain('The shop declined this order.');
    expect(said).not.toMatch(/restaurant/i);
  });

  it('counts PDF pages from page objects, or the page tree when they are packed', () => {
    expect(pdfPages(pdf(3))).toBe(3);
    expect(pdfPages(new TextEncoder().encode('%PDF-1.5 << /Type /Pages /Kids [] /Count 7 >>'))).toBe(7);
    expect(pdfPages(new TextEncoder().encode('%PDF-1.5 nothing readable'))).toBe(0);
  });

  it('counts pages hidden in compressed object streams, so a long file cannot be priced as one page', async () => {
    const inner = Array.from({ length: 12 }, (_, i) => `<< /Type /Page /Parent 2 0 R >> % ${i}`).join('\n');
    const packed = deflateSync(Buffer.from(`<< /Type /Pages /Count 12 >>\n${inner}`, 'latin1'));
    const head = Buffer.from(
      `%PDF-1.7\n5 0 obj\n<< /Type /ObjStm /N 13 /First 10 /Filter /FlateDecode /Length ${packed.length} >>\nstream\n`,
      'latin1',
    );
    const file = new Uint8Array(Buffer.concat([head, packed, Buffer.from('\nendstream\nendobj\n%%EOF')]));
    expect(pdfPages(file)).toBe(0);
    expect(await countPdfPages(file)).toBe(12);
    expect(await countPdfPages(pdf(3))).toBe(3);
  });
});

describe('ratings and reviews', () => {
  it('only the buyer rates a finished order; the owner replies and rates the customer; the page shows the average', async () => {
    await makeShop();
    live('shops');
    const student = await signedIn('asha.25bce10001@vitbhopal.ac.in');
    const owner = await signedIn(OWNER);
    const placed = (
      await student.call('POST', `/mess/${SHOP}/orders`, {
        lines: [{ name: 'Lamination', qty: 1, detail: '' }],
        mode: 'pickup',
        name: 'Asha Verma',
        phone: '9876543210',
        phoneConfirmed: true,
      })
    ).json;
    // Not finished yet: can't rate.
    expect((await student.call('PUT', `/me/mess-orders/${placed.id}/review`, { stars: 5 })).status).toBe(400);
    await owner.call('PUT', `/owner/orders/${placed.id}`, { status: 'accepted', note: '' });
    await owner.call('POST', `/owner/orders/${placed.id}/handover`, { code: placed.handoverCode });

    const mine = (await student.call('GET', '/me/mess-orders')).json;
    expect(mine[0]).toMatchObject({ canReview: true, review: null });
    // Someone else can't rate it.
    const other = await signedIn('ravi.25bce10002@vitbhopal.ac.in');
    expect((await other.call('PUT', `/me/mess-orders/${placed.id}/review`, { stars: 1 })).status).toBe(404);
    expect((await student.call('PUT', `/me/mess-orders/${placed.id}/review`, { stars: 6 })).status).toBe(400);
    const rated = await student.call('PUT', `/me/mess-orders/${placed.id}/review`, {
      stars: 4,
      comment: 'Quick',
    });
    expect(rated.json).toMatchObject({ stars: 4, comment: 'Quick' });

    const reply = await owner.call('PUT', `/owner/orders/${placed.id}/reply`, { reply: 'Thanks!' });
    expect(reply.json).toMatchObject({ reply: 'Thanks!', name: 'Asha' });
    const cust = await owner.call('PUT', `/owner/orders/${placed.id}/customer-rating`, {
      stars: 5,
      note: 'Polite',
    });
    expect(cust.json).toEqual({ stars: 5, note: 'Polite' });

    const pub = (await student.call('GET', `/mess/${SHOP}/reviews`)).json;
    expect(pub.summary).toMatchObject({ average: 4, count: 1 });
    expect(pub.reviews[0]).toMatchObject({
      stars: 4,
      comment: 'Quick',
      reply: 'Thanks!',
      name: 'Asha',
      orderId: '',
    });
    // The owner's private rating never reaches the public page.
    expect(JSON.stringify(pub)).not.toContain('Polite');
    expect(
      (await student.call('GET', '/mess')).json.find((m: { slug: string }) => m.slug === SHOP).rating,
    ).toEqual({
      average: 4,
      count: 1,
    });

    // The admin hides it: gone from the page and the average.
    const admin = await signedIn('admin@vitbhopal.ac.in');
    await admin.call('PUT', `/admin/reviews/${placed.id}`, { hidden: true });
    expect((await student.call('GET', `/mess/${SHOP}/reviews`)).json.summary.count).toBe(0);
    expect((await owner.call('GET', `/owner/messes/${SHOP}/reviews`)).json.reviews[0].hidden).toBe(true);

    // After 30 days it can't be changed.
    clock.advance(31 * 24 * 60 * MIN);
    expect((await student.call('PUT', `/me/mess-orders/${placed.id}/review`, { stars: 1 })).status).toBe(400);
  });
});
