import { type Page, expect, test } from '@playwright/test';

// Pictures for review go here when SHOTS is set (e.g. SHOTS=../../shots pnpm test:e2e mess-menu).
const shots = process.env.SHOTS;
const shot = async (page: Page, name: string, project: string) => {
  if (shots) await page.screenshot({ path: `${shots}/${project}-${name}.png`, fullPage: true });
};

async function signIn(page: Page, username: string) {
  await page.goto('/sign-in?next=%2Fadmin');
  await page.locator('#email').fill(username);
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await page.waitForURL((u) => u.pathname !== '/sign-in');
}

test('mess menu: students see "coming soon"; an admin picks a mess, reads the day and reports a change', async ({
  page,
}, info) => {
  // A long journey (ordering, chat, the owner board); full-page pictures make it longer still.
  test.setTimeout(90_000);
  // Not signed in: the tool isn't launched yet.
  await page.goto('/tools/mess-menu');
  await expect(page.getByText('Coming soon')).toBeVisible();

  // Own demo admin (two-device limit): admins use tools before launch.
  await signIn(page, info.project.name === 'phone' ? 'reviewer' : 'keeper');
  await page.goto('/tools/mess-menu');
  await page.evaluate(() => {
    localStorage.removeItem('ss_tool_mess_choice');
    // Details saved by an earlier version of the order form (no phone field): must not crash.
    localStorage.setItem(
      'ss_tool_mess_order_details',
      JSON.stringify({ name: 'Old', mode: 'delivery', address: '', note: '' }),
    );
  });
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Mess menu' })).toBeVisible();
  await expect(page.getByText('Admin preview.')).toBeVisible();
  await shot(page, 'mess-empty', info.project.name);

  // The picker searches, and splits hostellers from day scholars.
  await page.getByRole('button', { name: /Your mess/ }).click();
  await page.getByRole('radio', { name: 'Day scholars' }).click();
  await expect(page.getByRole('option')).toHaveCount(1);
  await page.getByRole('radio', { name: 'All' }).click();
  await page.getByRole('combobox').fill('safal');
  await expect(page.getByRole('option')).toHaveCount(1);
  await shot(page, 'mess-picker', info.project.name);
  await page.getByRole('combobox').press('Enter');

  // Hostel mess: four meals, honest about accuracy, unsure dishes marked.
  await expect(page.getByRole('heading', { name: 'Safal hostel mess' })).toBeVisible();
  await expect(page.getByText("This may not be exactly what's served.")).toBeVisible();
  const phone = info.project.name === 'phone';
  // The week grid, like the timetable: meals across, days down, today marked (phones start on Day,
  // which already lists today's meals, so the "Meals now" summary shows from Week on).
  if (phone) await page.getByRole('tab', { name: 'Week', exact: true }).click();
  await expect(page.getByRole('region', { name: 'Meals now' })).toBeVisible();
  const grid = page.getByRole('table');
  for (const meal of ['Breakfast', 'Lunch', 'High tea', 'Dinner'])
    await expect(grid.getByRole('columnheader', { name: new RegExp(meal) })).toBeVisible();
  await expect(grid.getByRole('rowheader', { name: /^Mon/ })).toBeVisible();
  await expect(grid.locator('tr[aria-current="date"]')).toHaveCount(1);
  await expect(grid.getByText('Dal fry').first()).toBeVisible();
  // Both weeks of Safal's menu have dishes marked hard to read (which week shows depends on the date).
  await expect(grid.locator('[title*="Hard to read"]').first()).toBeVisible();
  await shot(page, 'mess-hostel', info.project.name);
  // One day at a time.
  await page.getByRole('tab', { name: 'Day' }).click();
  await page.getByRole('tab', { name: 'Monday' }).click();
  for (const meal of ['Breakfast', 'Lunch', 'High tea', 'Dinner'])
    await expect(page.getByRole('heading', { name: meal, exact: true })).toBeVisible();
  await shot(page, 'mess-hostel-day', info.project.name);

  // Restaurant: lunch and dinner only, the owner's prices.
  await page.getByRole('button', { name: /Your mess/ }).click();
  await page.getByRole('option', { name: /Radha Rani/ }).click();
  await expect(page.getByText('Menu as given by the owner.')).toBeVisible();
  // Every mess has its own address: the page's URL names it, and /m/<slug> opens it directly.
  await expect(page).toHaveURL(/[?&]mess=radha-rani-ka-dhaba/);
  await page.goto('/m/safal-hostel-mess');
  await expect(page.getByRole('heading', { name: 'Safal hostel mess' })).toBeVisible();
  await page.goto('/m/radha-rani-ka-dhaba');
  await expect(page.getByRole('heading', { name: /Radha Rani/, level: 2 })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Share', exact: true }).first()).toBeVisible();
  await expect(page.getByText('Mess thali ₹80')).toBeVisible();
  // A restaurant taking orders opens on Order; its week is the next tab, and it has reviews.
  await expect(page.getByRole('tab', { name: 'Order', exact: true })).toHaveAttribute(
    'aria-selected',
    'true',
  );
  await expect(page.getByRole('tab', { name: /^Reviews/ })).toBeVisible();
  await page.getByRole('tab', { name: "This week's menu" }).click();
  await page.getByRole('tab', { name: 'Day', exact: true }).click(); // a fresh page opens on the week (laptop)
  await page.getByRole('tab', { name: 'Thursday' }).click();
  await expect(page.getByRole('heading', { name: 'Lunch', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Breakfast', exact: true })).toHaveCount(0);
  await expect(page.getByText('Chhole bhature').first()).toBeVisible();
  await page.getByRole('tab', { name: 'Week', exact: true }).click();
  await expect(page.getByRole('table').getByRole('columnheader')).toHaveCount(3); // day, lunch, dinner
  await shot(page, 'mess-restaurant', info.project.name);

  // Ordering: the current thali, an order slip, a confirmed number, then the restaurant's own screen.
  await expect(page.getByText('Mess thali ₹80')).toBeVisible();
  await page.getByRole('button', { name: 'Order now' }).click();
  await expect(page.getByRole('tab', { name: 'Order', exact: true })).toHaveAttribute(
    'aria-selected',
    'true',
  );
  await page.getByRole('button', { name: /^Add .*thali/ }).click();
  await page.getByRole('button', { name: /^One more .*thali/ }).click();
  await page.getByRole('button', { name: 'Add Butter roti' }).click();
  // The cart bar; on a phone it opens the cart screen (like food apps), on a laptop the slip is beside the menu.
  if (info.project.name === 'phone') {
    const cartBar = page.getByRole('button', { name: /3 items · ₹172.*View cart/ });
    await expect(cartBar).toBeInViewport();
    await cartBar.click();
    const cart = page.getByRole('dialog', { name: 'Your cart' });
    await expect(cart).toBeVisible();
    // Amounts change right in the cart.
    await cart.getByRole('button', { name: 'Add one more Butter roti to the cart' }).click();
    await expect(cart.getByText('₹184', { exact: true }).first()).toBeVisible();
    await cart.getByRole('button', { name: 'Remove one Butter roti from the cart' }).click();
  }
  const bill = page.getByRole('complementary', { name: 'Order slip' });
  await expect(bill.getByText('₹172', { exact: true }).first()).toBeVisible();
  await bill.getByRole('button', { name: /Confirm order/ }).click();
  await expect(bill.getByText('Add where to deliver it.')).toBeVisible();
  await bill.getByLabel('Deliver to').fill('Block B, room 214');
  await bill.getByLabel('Name').fill('Asha');
  // The number box takes any way of writing it and says what's missing (SMS codes are on hold).
  const mobile = bill.getByLabel(/Mobile number/);
  await mobile.fill('98765');
  await expect(bill.getByText('5 more digits')).toBeVisible();
  await mobile.fill('+91-98765-43210');
  await expect(mobile).toHaveValue('98765 43210');
  await expect(bill.getByText('✓ Looks right')).toBeVisible();
  await bill.getByRole('button', { name: /Confirm order/ }).click();
  await expect(bill.getByText('Tick to confirm your number.')).toBeVisible();
  await bill.getByRole('checkbox', { name: /\+91 98765 43210 is my number/ }).check();
  await shot(page, 'mess-order', info.project.name);
  await bill.getByRole('button', { name: /Confirm order · ₹172/ }).click();
  await expect(bill.getByText('Sent, waiting for the restaurant')).toBeVisible();
  const code = (await bill.locator('p.font-display').textContent())!.trim();
  expect(code).toMatch(/^[A-Z0-9]{4}$/);
  // No WhatsApp: the order lives on the site, with its chat and a Call button.
  await expect(page.getByRole('link', { name: /WhatsApp/ })).toHaveCount(0);
  await expect(bill.getByRole('link', { name: 'Call' })).toHaveAttribute('href', /^tel:\+91\d{10}$/);
  await shot(page, 'mess-order-placed', info.project.name);

  // The order's chat: a message goes through; a phone number is stopped before sending.
  await bill.getByRole('button', { name: 'Chat with restaurant' }).click();
  const chat = page.getByRole('dialog', { name: `Chat about order ${code}` });
  await chat.getByLabel('Message').fill('Less spicy please');
  await chat.getByRole('button', { name: 'Send', exact: true }).click();
  await expect(chat.getByText('Less spicy please')).toBeVisible();
  await chat.getByLabel('Message').fill('call me on 98765 43210');
  await expect(chat.getByText("Phone numbers can't be shared in chat.")).toBeVisible();
  await expect(chat.getByRole('button', { name: 'Send', exact: true })).toBeDisabled();
  await chat.getByLabel('Message').fill('');
  await shot(page, 'order-chat-student', info.project.name);
  await chat.getByRole('button', { name: 'Back' }).click();
  await expect(chat).toHaveCount(0);

  // The restaurant's screen (admins see every restaurant): accept, and the student sees it.
  await page.goto('/orders');
  const ticket = page.getByRole('article', { name: `Order ${code}` });
  await expect(ticket).toBeVisible();
  await expect(ticket.getByText('Block B, room 214')).toBeVisible();
  await shot(page, 'orders-board', info.project.name);
  // The restaurant sees the unread message on the ticket and replies (as the restaurant).
  await ticket.getByRole('button', { name: 'Chat, 1 unread' }).click();
  const ownerChat = page.getByRole('dialog', { name: `Chat about order ${code}` });
  await expect(ownerChat.getByText('Less spicy please')).toBeVisible();
  await ownerChat.getByRole('button', { name: 'Ready in 10 minutes' }).click();
  await expect(ownerChat.getByText('Ready in 10 minutes').last()).toBeVisible();
  await shot(page, 'order-chat-owner', info.project.name);
  await ownerChat.getByRole('button', { name: 'Back' }).click();
  await ticket.getByRole('button', { name: 'Accept · 15 min' }).click();
  await expect(page.getByRole('region', { name: /Making/ }).getByText(code)).toBeVisible();
  // The owner's ticket has the student's number and a Call button.
  await expect(ticket.getByRole('link', { name: 'Call Asha' })).toHaveAttribute('href', 'tel:+919876543210');
  // Customers and the tiffin sheet.
  await page.getByRole('tab', { name: 'Customers' }).click();
  await expect(page.getByText('Asha').first()).toBeVisible();
  await shot(page, 'owner-customers', info.project.name);
  // A phone swipes between the dashboard's tabs (a real touch swipe, right to left).
  if (info.project.name === 'phone') {
    await page.getByRole('tab', { name: 'Customers' }).scrollIntoViewIfNeeded();
    const cdp = await page.context().newCDPSession(page);
    const y = 600;
    const touch = (type: string, x: number) =>
      cdp.send('Input.dispatchTouchEvent', {
        type,
        touchPoints: type === 'touchEnd' ? [] : [{ x, y }],
      } as never);
    await touch('touchStart', 360);
    for (const x of [320, 260, 200, 140, 80]) await touch('touchMove', x);
    await touch('touchEnd', 80);
    await expect(page.getByRole('tab', { name: 'Menu card' })).toHaveAttribute('aria-selected', 'true');
  }
  await page.getByRole('tab', { name: 'Tiffin' }).click();
  await expect(page.getByText('Active plans')).toBeVisible();
  await shot(page, 'owner-tiffin', info.project.name);
  // Insights: today, then this month (the demo has three months of sample orders and visits).
  await page.getByRole('tab', { name: 'Insights' }).click();
  await expect(page.getByText('Takings', { exact: true }).first()).toBeVisible();
  await expect(page.getByText('Visitors who ordered')).toBeVisible();
  await page.getByRole('tab', { name: 'Month', exact: true }).click();
  await expect(page.getByRole('img', { name: 'Takings chart' })).toBeVisible();
  await expect(page.getByText('What sells')).toBeVisible();
  await page.getByRole('button', { name: 'Show as a table' }).click();
  await expect(page.getByRole('columnheader', { name: 'Day' })).toBeVisible();
  await page.getByRole('button', { name: /Previous month/ }).click();
  await expect(page.getByRole('img', { name: 'Takings chart' }).or(page.getByRole('table'))).toBeVisible();
  await shot(page, 'owner-insights', info.project.name);
  // Offers: the demo's code, deal and combos.
  await page.getByRole('tab', { name: 'Offers' }).click();
  await expect(page.getByText('WELCOME20').first()).toBeVisible();
  await expect(page.getByText('Paneer meal')).toBeVisible();
  await shot(page, 'owner-offers', info.project.name);
  await page.getByRole('tab', { name: 'Orders', exact: true }).click();

  // The owner's own menu card (a dish this test doesn't order): a new price and a photo, saved, and on the student page at once.
  await page.getByRole('tab', { name: 'Menu card' }).click();
  const roti = page.getByRole('listitem', { name: 'Tawa roti' });
  await roti.getByLabel('Price of Tawa roti in rupees').fill('15');
  await roti.locator('input[type=file]').setInputFiles({
    name: 'roti.png',
    mimeType: 'image/png',
    buffer: Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAYAAABytg0kAAAAFklEQVR4nGP4z8Dwn4GBgYGJAQoAAAw0AQHsnrH7AAAAAElFTkSuQmCC',
      'base64',
    ),
  });
  await expect(roti.locator('img')).toBeVisible();
  await shot(page, 'owner-menu', info.project.name);
  await page.getByRole('tab', { name: 'Weekly menu' }).click();
  // A phone edits one day at a time; a laptop types into the whole week's chart.
  if (info.project.name === 'phone') await page.getByRole('tab', { name: 'Sunday' }).click();
  await page.getByLabel('Sunday dinner').locator('visible=true').fill('Paneer masala\nJeera rice');
  await shot(page, 'owner-week', info.project.name);
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(page.getByText('Saved. Your page shows it now.')).toBeVisible();
  await page.getByRole('tab', { name: 'Details & timings' }).click();
  await expect(page.getByLabel('Phone number for orders')).toBeVisible();
  await shot(page, 'owner-details', info.project.name);

  await page.goto('/tools/mess-menu#order');
  // On a phone the order's progress is one tap away: the bar says where it is and opens it.
  if (info.project.name === 'phone') {
    await page.getByRole('button', { name: /Order .* · Accepted, being made.*Track/ }).click();
    await expect(page.getByRole('dialog', { name: 'Your cart' })).toBeVisible();
  }
  await expect(page.getByText('Accepted, being made · “Ready in 15 min”')).toBeVisible();
  if (info.project.name === 'phone') await page.getByRole('button', { name: 'Back to the menu' }).click();

  // Meal reminders live in the menu page itself (a restaurant's "This week's menu" tab).
  await page.getByRole('tab', { name: "This week's menu" }).click();
  await expect(page.getByRole('heading', { name: 'Meal reminders' })).toBeVisible();

  // "Something changed? Tell us" reaches Admin › Campus › Menu reports.
  await page.getByRole('button', { name: 'Menu wrong or changed? Tell us' }).click();
  await page.locator('#mess-report select').nth(1).selectOption('dinner');
  await page.getByLabel("What's different?").fill('Thursday dinner had dal makhani too, thali is ₹90 now.');
  await page.getByRole('button', { name: 'Send', exact: true }).click();
  await expect(page.getByText("Thanks, we've got it.")).toBeVisible();

  await page.goto('/admin?section=mess-reports');
  await expect(page.getByText('Thursday dinner had dal makhani too').first()).toBeVisible();
  await shot(page, 'admin-reports', info.project.name);
  await page.goto('/admin?section=mess');
  await expect(page.getByText('Safal hostel mess')).toBeVisible();
  await page.getByRole('button', { name: 'Edit' }).first().click();
  await expect(page.getByText('Meals and times')).toBeVisible();
  await shot(page, 'admin-editor', info.project.name);
  // A restaurant: who runs it, added by email, and the way into its dashboard.
  await page.getByRole('button', { name: 'Back to all menus' }).click();
  await page.getByRole('button', { name: 'Edit' }).nth(1).click();
  const owners = page.getByRole('region', { name: 'Restaurant owners' });
  await owners.getByLabel("Owner's email").fill('new.owner@gmail.com');
  await owners.getByRole('button', { name: 'Add owner' }).click();
  await expect(owners.getByText('new.owner@gmail.com')).toBeVisible();
  await expect(page.getByRole('link', { name: /Open the restaurant's dashboard/ })).toBeVisible();
  // The admin edits the menu card and the week right here, like the owner does.
  await expect(
    page.getByRole('region', { name: 'Menu card' }).getByRole('listitem', { name: 'Tawa roti' }),
  ).toBeVisible();
  if (info.project.name === 'phone') await page.getByRole('tab', { name: 'Saturday' }).click();
  await page.getByLabel('Saturday lunch').locator('visible=true').fill('Kadhai paneer\nJeera rice');
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.getByText('Saved. Students see it now.')).toBeVisible();
  await shot(page, 'admin-restaurant', info.project.name);

  // Admin › Reminders shows the numbers.
  await page.goto('/admin?section=reminders');
  await expect(page.getByText('Sent today')).toBeVisible();
  await shot(page, 'admin-reminders', info.project.name);
});
