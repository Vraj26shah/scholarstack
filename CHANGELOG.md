# Changelog

All notable changes. Versions follow [Semantic Versioning](https://semver.org).

## [Unreleased]

### Turning on notifications in the app (5 Dec)
- The Meal reminders switch now says what went wrong right under it, instead of flipping back silently.
- In the apps, a refused notification permission is remembered: the reminders card shows "Open notification settings" (straight to the phone's settings) instead of a "Turn on" that Android would ignore, and it notices on return when notifications were allowed.
- Firebase failures read as phone advice (internet, Google Play services) rather than "The browser couldn't…"; each try now stops listening when done, so an old answer can't confuse a new try.
- The "new version" card shows only on the main tabs once signed in, never over sign-in, a PIN or a form (it covered the Sign in button); its text now matches 1.0.7.

### Restaurant header and a quicker app start (5 Dec)
- A restaurant's or mess's header is calmer on phones: smaller icon and name, prices as one line of text instead of big pills, one row of buttons (Order now, round Call and Share, Change), the meal reminders switch as a quiet line under them, and the owner's note cut to two lines with "More".
- In the app, the intro line above the mess goes once a place is open; tabs read Order · Weekly menu · Reviews ★ and fit the screen.
- Apps 1.0.7 (student and Partner): the phone's own splash shows the logo again from the first moment, so a tap clearly starts the app even while the page loads. The page carries that logo on instead of building it, and the whole opening now takes about 1.5 s instead of 2.4–2.9 s. App 1.0.6 still builds the logo, just faster. New APKs are in /download and apps/mobile-config/apk.

### Mess page tidier on phones (5 Dec)
- Once a mess, restaurant or shop is open, phones keep only the page title above it (the intro lines hide), so the food starts sooner.
- "Change mess" sits in the same row as Share and Call instead of on a line of its own.
- Day view on phones no longer repeats today's meals in a summary above the same list; the summary still shows in Week view and on laptops.
- Restaurant offers stack as full-width cards on phones instead of a row cut off at the edge.

### Shops & restaurants polish, safer codes, app numbers and settling to zero (5 Dec)
- **Mess picker on phones**: choosing or changing a mess opens its own full screen (title, ×, search, All / Hostellers / Day scholars). The list scrolls with the finger, the page behind stays still, and the keyboard waits for a tap on search. Bigger rows, a tick on the chosen mess, equal filters. Campus shop filters sit on one swipeable row.
- **Shop owners in the Partner app**: Admin › Owner logins now lists shops too (it only listed restaurants, so shop owners couldn't get a PIN login, and so no order alerts). Hostel messes are refused.
- **Order alerts open the right place**: tapping an alert in the Partner app lost which restaurant or shop it was for, so an owner with two places landed on the first and didn't see the order. It now opens that place and its chat. An owner with two places sees a banner for new orders at the other one.
- **Words for shops**: shop customers read "The shop declined this order" and "Order handed over", not "restaurant" or "Enjoy your meal". The Partner app's sign-in says restaurant or shop.
- **Partner sign-in and handover codes no longer fail the first time**: the phone's keyboard could send the 4th digit twice, so the code went twice; the second send failed ("wrong code", or "already handed over") and people typed it all again, losing a try. Each code is now sent once, the keyboard closes, and a full-screen "Checking your PIN…" screen shows until it's done. The server also treats the same setup code + new PIN sent twice as a sign-in, not a wrong code.
- **Print orders priced honestly**: PDFs from Word, scanners and "Save as PDF" keep their page list compressed, so the server counted 0 pages and used the number the student typed (a 100-page file could be paid as one). The server now reads compressed PDFs and counts the real pages.
- **Security**: owner review replies and customer ratings are rate limited; print files are served with a sandboxing content policy.
- **App downloads and use** (Admin › Campus › Apps & restaurants › Apps in use): downloads from /get-app, students using the app and app opens (7 and 30 days), Partner app use and app updates. Counted from this release on.
- **Settling to zero**: paying a creator starts at the exact amount owed (paise included) with "Pay all"; leftovers under ₹1 can be paid, so "Owe" reaches zero. Restaurant fees have "Fill full balance".
- **This month / This year** in Money › Discounts (now the default), each creator's uses and earnings in that period, and a Refresh button (also on Restaurant fees and Apps & restaurants). Records are never deleted: a month or year simply starts from zero.

### Campus shops, print orders, ratings & reviews, and a cleaner mess page (1 Dec)
- **Campus shops**: a third kind of partner next to hostel messes and restaurants. Admin › Campus › Messes, restaurants & shops → Add → "Shop", then what it sells: Printing & xerox, Snacks & drinks, Stationery or General store, with opening hours. Shops use the same orders, chat, handover codes, fees, sales and Partner app as restaurants, but have no tiffin or weekly menu. Students find them at **/tools/shops** (filter by type, open/closed, rating), and in the app's Tools tab and a Shops shortcut on Today. Own launch switch `shops` (starts as coming soon), so the mess menu and shops launch separately.
- **Print orders**: a printing shop sets per-side prices (B&W, colour, B&W both sides) and spiral binding. Students upload a PDF, JPG or PNG (up to 15 MB); the server counts the pages and prices each copy from the shop's rates, never the browser's numbers. The shop opens the file from the order on the dashboard or in the Partner app. Only the shop's owners, admins and that student can open a file; files are deleted 7 days after upload (daily run).
- **Ratings & reviews, one per order**: only the student who received an order can rate it (1–5 stars and an optional comment), for 30 days after it arrives; it shows on the order screen and in My orders. The restaurant or shop replies from its Reviews tab (website and Partner › More); replies show under the review. Owners can also rate the customer privately; other places see the average next to the no-shows. Every restaurant and shop page shows its average and a Reviews tab. Admin › Campus › Ratings & reviews hides abusive reviews.
- **Mess page redesign**: one header with the place's icon, rating, open/closed, price chips and Order / Call / Share / Change in one row. Restaurants are split into tabs (Order · This week's menu · Reviews) instead of one very long page; hostel messes keep the week grid. The owner dashboard and Partner app adapt to shops (Items, Details & hours, no Tiffin or Weekly menu).
- Migrations `20261201000100_campus_shops` (shop kind, shop type, hours, print rates, `shops` feature) and `20261201000200_order_reviews`. Demo build: Campus Print Point and Chauraha Snack Corner (owner `shop.demo@gmail.com`, Partner app 98765 00000 / PIN 1234) and sample reviews on the dhaba.

### Download page: student app only (29 Nov)
- The SS Partner (restaurant) download is no longer shown on /get-app. The file stays at its address for owners who are sent the link, and for the Partner app's update card.

### Theme follows the phone, with System / Light / Dark in Me (29 Nov)
- **System by default**: the site and both apps open in light or dark to match the phone's or computer's setting, and change with it (sunset schedules, the quick-settings tile). Before, everyone got light until they switched.
- **Me → Appearance**: System, Light or Dark; a Light or Dark choice is kept on the device, System clears it. The header's sun/moon button still switches and keeps the choice.
- The browser's address bar colour follows the theme.

### Attendance: timetable import is its own optional tab (29 Nov)
- **Three tabs**: Exam planner (CAT 1, CAT 2, Term End), From timetable, Quick check. The exam planner works on its own with numbers typed from VTOP: subjects added by hand now start in that mode, so nobody has to make a timetable.
- **From timetable** holds only the import and the semester start date (classes are counted from it); CAT and Term End dates stay in the exam planner. Importing takes you to the exam planner with the subjects counting themselves.
- The exam planner shows one small "Optional: bring in your subjects from the Timetable maker" line until something is imported; the Timetable maker's "Count my attendance from this" opens the From timetable tab directly.

### WhatsApp check: the typed number must send it, and a log to see what Meta sends (29 Nov)
- **Number first**: the student types their WhatsApp number, then taps Verify with WhatsApp. Only a "VERIFY <code>" message from that same number counts; a message from another number is refused and the screen says so ("That message came from a different number"). Change number gives a new code. Too many messages from wrong numbers end the code.
- **Admin check** `GET /api/admin/whatsapp`: whether WhatsApp checks are on, whether the app secret and verify token are set, when Meta last reached the site, and the outcome of the last 30 calls (handshake_ok, bad_signature, verified, wrong_number, unknown_code, expired, no_text_message). Outcome words only: no message text, no numbers. Table `whatsapp_webhook_log` (migration `20261129000300`).
- **Live delivery tracking (server side, screens next)**: `order_rider_locations` (one row per order, deleted when the order leaves "ready" and by the cron after 3 hours); `POST/DELETE /api/owner/orders/:id/location` for the person delivering, `GET /api/me/mess-orders/:id/rider` for the student of that order.

### Verify your number with WhatsApp anywhere, and before ordering (29 Nov)
- **Me tab → Mobile number** and an Account page section: verify free with WhatsApp any time; the row shows the number with ✓ Verified once done.
- **Cart**: while the number isn't verified, the button reads "Verify your number to order" and takes you to the WhatsApp step; the order goes through only after that (the server already refused unverified orders; its message now names WhatsApp).

### Attendance: its own "Import from your timetable" section (29 Nov)
- **A section of its own** under "Your semester": every registered Timetable maker course with its days (Mon–Sat strip), classes a week, classes held so far and a New / Changed / Added tag; tick the ones you want and import in one tap. A checklist shows what the counting uses (courses, semester start, holidays).
- **Stays in step**: when the timetable changes, the section lists what changed (days moved, renamed, a course dropped) and updates subjects in place, keeping missed days and marks; a dropped course can be removed too. When nothing changed it folds to one line.
- **No twins**: a subject typed by hand with the same name is linked to its course instead of added again.
- **Timetable maker → attendance**: "Count my attendance from this" card under the course list. With no timetable yet, the section explains the three steps and links there.

### Bottom bar always there, attendance that counts itself, order slip on laptops (29 Nov)
- **Fix: the bottom tab bar went missing.** It waited for the account check, so a first visit on a phone showed no bar for ~9 s (measured on the live site), and a failed or refused check (like "phone in use") hid it for good. It now shows from the first frame, in the app and on the website.
- **Attendance counts itself**: each subject's classes held are worked out from its weekly timetable (semester or exam-window start to today, Sundays and holidays left out); the student only marks missed classes ("I missed today's class", or any earlier day; tap a missed day to take it back). Held / Missed / Attended show at a glance and every plan number follows. Typing numbers from VTOP stays one tap away per subject; subjects with numbers typed before keep them.
- **Adding a subject** opens it right where you are, with its name ready to type; "Add another subject" also sits at the end of the list.
- **Order slip on laptops**: the slip fits the screen and scrolls inside, and "Confirm order" stays in sight at its bottom (it was reachable only at the very end of the page).

### Sign-in after sign-out, one instant device switch, works offline (29 Nov)
- **Fix: signing in again in the app after signing out.** The app tied a phone to the last account used on it, and signing out never let go, so another student (or a second account) signing in on that phone got "This phone is in use", shown only as the generic "can't reach us" screen. Now signing out tells the server (`POST /me/sign-out`) and the phone is free at once; a phone the other account hasn't used for a day is free by itself; the device stays on its own account's list, so signing out never skips the three-day rule. A phone still in use gets its own screen saying exactly what to do.
- **One instant device switch**: when the account is full, the student picks a device to sign out. The first time ever it signs out right away and this device signs in at once; every switch after that takes three days (the old device keeps working till then). The sign-in screen and Account › Devices explain it before anything is tapped ("Sign out now" vs "Sign out in 3 days"). This replaces the app's automatic first-sign-in swap. Migration `20261129000200_device_free_switch` (`devices.free_switch`, `devices.signed_out_at`); `GET /me/device-switch`; `MeDto.freeSwitch`.
- **Works with no connection**: the offline cache saves every file of the site in the background after the first visit (`/precache.json`, cache `ss-shell-v2`), so the site and both apps open offline; a signed-in student stays signed in with the account saved on the phone (re-checked as soon as the phone is back online); restaurant and mess menus are kept for reading offline. The apps' first-launch offline page says it needs the internet only once and retries by itself (Hindi in the Partner app).

### Two-way handover codes, no cancelling once ready, cart Back, splash built from nothing (29 Nov)
- **Two-way codes ("to and fro")**: every open order and every tiffin meal now has two 4-digit codes, both worked out on the server: the student's (only on the student's phone) and the restaurant's (only on the restaurant's screen, website and Partner app, Hindi too). At the counter **either** side types the other's code and the order is done, proved for both. "I got my food" now needs the restaurant's code, so a student can't close an order they never collected (to dodge a "didn't collect" strike), and once they have, the restaurant can't mark it "didn't collect". The student's wrong codes have their own 5-a-day count, so they can never use up the restaurant's tries. Orders from before codes work as before. Migration `20261129000100_restaurant_handover_code` (`handover_how`/`tiffin_marks.how` 'restaurant', `student_tries`).
- **No cancelling once an order is ready** (at the counter or out for delivery): the restaurant can cancel only until then (students already couldn't after it was accepted). "Didn't collect" still works.
- **Cart on phones**: the cart is a screen with its own address, so the phone's Back (browser or app) returns to the menu; a back arrow at the top; no card inside the screen; **Confirm order stays at the bottom** while you fill in the details.
- **Splash, apps 1.0.6**: the phone's own splash is now plain navy and the page builds the logo from nothing (the five bars stack in, the bookmark drops, a light passes, the name rises), so the logo appears once. Older apps keep the version that carries their logo on. `theme-init.js?v=4`.
- **Tools on phones (website)**: a shorter header (smaller title, the tool starts on the first screen).

### Order alerts that arrive, the phone's Back key, apps 1.0.6, smoother splash (29 Nov)
- **Fix: students missed "accepted" / "ready" alerts.** The header's My orders badge and the app's Today card check the orders every 10–15 s, and each check told the server "they're looking at the orders screen", so status notifications were skipped while any page was open (even in the background). Only My orders and the restaurant page's order tracker, while on screen, now say so (`GET /me/mess-orders?here=1`). New-order alerts to owners were never skipped.
- **The phone's Back key works in both apps** (it used to close the app from any screen): it closes an open chat, cart or photo first, then steps back (a More page → More → Orders; a sign-in step → the step before; the page before), and from the home screen it sends the app to the background instead of closing it. Needs the 1.0.6 APKs.
- **A back arrow on every Partner screen** except Orders, in the header with the screen's name (More pages, Sales, Menu, More, and the setup-code / new-PIN steps of sign-in).
- **Apps 1.0.6** (versionCode 7): Back key, apps say their version, and an "Update" link downloads through the phone's browser. Older apps get an in-app card (Hindi in the Partner app) with the download link to open in Chrome; "Later" hides it for 3 days.
- **Splash carries on from the native logo** instead of restarting it (the bars no longer scatter and the bookmark no longer drops in again): a light passes over the logo, it rises while the name appears; about 0.45 s quicker.
- **Tools on phones:** inside the app the tool's name is no longer repeated under the top bar; tool cards use less padding; the Timetable maker hides its (empty, greyed) export buttons on phones until there is a timetable; CGPA rows put the subject and credits on one line.
- Removed the `marketing/` folder (Instagram posters and captions).

### Link previews actually reach crawlers, sitemap, "Who comes back" (28 Nov)
- **Fix: tool and restaurant link previews were never served.** The Worker only ran before the static site for `/api`, `/c` and `/b`, so a shared `/tools/…`, `/get-app`, `/contribute` or `/m/…` link still showed the home page's "semester notes" card (checked live with a WhatsApp crawler). `run_worker_first` in `wrangler.jsonc` now lists every shared page, and a test fails if a page with its own preview is missing from it. A page path the static site doesn't have falls back to the app shell (missing files stay 404).
- **sitemap.xml** for Google: home, the four tools, /get-app, /contribute, /help and every live course (`/c/…`), bundle (`/b/…`) and published restaurant (`/m/…`), built from what is live and cached for an hour. Never lists reading, checkout, account or admin pages. `robots.txt` points to it.
- **Who comes back** (Admin › Insights › Students): students grouped by the week they signed up, with how many opened anything again within 7 days and how many were still around in week 4 ("too soon" until a week can be judged), plus one headline figure and what it means. Admins and restaurant owners are left out; only students who joined after activity counting started (22 Nov) are included. Carried inside the existing `admin_activity()` call (still one request). Migration `20261128000100_retention` (in apply-all.sql); until it is applied the section simply doesn't show.

### Marketing: link previews, tagged links, reminders up front (28 Nov)
- **Every tool link has its own preview card**: links to the Timetable maker, Attendance and CGPA calculators, Mess menu, /get-app and /contribute shared on WhatsApp, Instagram, Telegram and the like now show that page's own title and description (e.g. "Timetable maker + class reminders") instead of the home page's "semester notes" card. Crawlers only; people get the page as before.
- **Class reminders at the top of the Timetable maker**: before any course is added, a "Get class reminders" line sits right under the header with a **Sign in for reminders** button (it was near the bottom of the page). Signing in returns to the reminders card.
- **Where people come from** (Admin › Insights, new tab): links tagged `?utm_source=…&utm_campaign=…` (or `?ref=whatsapp-ece-25`) are counted when someone lands and again if they sign in within 30 days on the same device, per source (WhatsApp, Instagram, poster…) and per group or post, with the page they landed on. A **Make a link to share** box builds the tagged link for a page, source and group and copies it. Each student's Activity shows "Came from a link (whatsapp · ece-25)". Uses the existing activity table (`from:…`, `signin_from:…` actions); no migration.
- `.env.example` documents `WHATSAPP_NUMBER`, `WHATSAPP_VERIFY_TOKEN`, `WHATSAPP_APP_SECRET`.

### Header draws once; steadier database jobs (27 Nov)
- **The header no longer shifts under your finger**: My orders and My restaurant used to appear a moment after the page, pushing Admin and the account button sideways so a click landed on the wrong one. The account answer (`GET /me`, new `nav: { owner, orders }`) now says which buttons to show, and the launch switches load alongside it, so My shelf, My orders, Admin and the account button appear together. `/me` also does its database reads in parallel.
- **Cron jobs spread out**: each job in a run starts after its own short random wait (about 4 s apart) instead of all hitting Supabase in the same second, which is what timed out on the free plan. The hourly keep-alive is now a real tiny query (no cached read) that retries twice after random 3–15 s pauses before it counts as a failure.

### Restaurant fees and settlements (27 Nov)
- **A fee per restaurant, set by the admin** (Admin › Campus › Restaurant fees › Change fee): none, **per order** (a fixed ₹ and/or a % of what the student pays, with its own ₹ for tiffin plans), or a **monthly plan** (charged by the day when each month ends), with an optional **free period**. A new fee starts today or later and is kept as history: orders already accepted keep the fee they were accepted at.
- **An append-only ledger** (`mess_ledger`, paise): each order's fee is written once, the moment the restaurant accepts it (the five-minute cron writes any a failed request missed; one fee per order is enforced by the database). Waivers, undoing a waiver, monthly charges, adjustments (+/−) and payments received (UPI, cash, bank transfer, with a note) are all new entries: the database refuses any change or delete, so the balance always adds up from its entries.
- **Not charged automatically:** an order the restaurant cancels within 15 minutes of accepting (ran out, closed), and food the admin decides never reached the student (charged again if the admin changes their mind). The admin can waive any order with a reason.
- **Closing a month** (once it's over, in order): opening balance, fees, credits, payments and the closing balance are written down for good and carried into the next month; nothing more can be added to a closed month. Each restaurant's account shows every entry by month, closed months, unclosed months and the fee history; the overview lists what each restaurant owes and this month's orders, sales and fees.
- **The owner sees their own account** read only (website dashboard › Fees, Partner app › More › Fees & settlement), with what students paid for orders through the site.
- **Students' numbers stay with the site until the restaurant accepts**: owners see a student's mobile number only on an accepted order (until a day after it ends) or a running tiffin plan, not on new orders or in the customer list afterwards; blocked students show only the last four digits. Chat works throughout.
- New: `GET/POST /admin/fees…`, `GET /owner/messes/:slug/fees`; `mess_orders.accepted_at`. Migration `20261127000700_restaurant_fees` (in apply-all.sql).

### Handover codes: proof the food reached the student (27 Nov)
- **A secret 4-digit code on every order**: the student's order screen (My orders, the restaurant page's slip) shows "Your handover code" while the order is open; the restaurant never sees it (it is worked out on the server from a per-order secret, `mess_orders.handover_secret`). On a Ready order the website dashboard and the Partner app (Hindi/English) ask for the code: the right one finishes the order as *Handed over · code matched*; 5 wrong codes a day lock the code box. **No code?** (phone dead, left at the door) the restaurant can still hand over, and the student is asked "Did you get it?". The old Ready → Done buttons still work as a handover without code.
- **Tiffin meals have a code each** (today's lunch, dinner and any make-up meal), shown on the student's plan. The tiffin sheet's Delivered asks for it, or "No code? Mark it without one" (the student gets a notification to confirm). Each row says how it was proved.
- **Students can say "I got my food"** on an accepted order, **"It never came"** when it was marked handed over without their code (within 48 hours) or is 45+ minutes late, and **contest a "didn't collect"** within 48 hours: until the admin decides, a contested no-show doesn't count against them. The restaurant is told, can still type the code later (that settles it), and can't mark a no-show in the first 20 minutes after accepting.
- **Admin › Campus › Orders & chats › Disputes**: every contested order and tiffin meal (90 days) with the student's note, the chat, and how many disputes the student and the restaurant have had, with *Student is right* / *Restaurant is right*. Siding with the student on a tiffin meal makes it count as missed.
- **No notification for what's already on screen**: while a student has My orders or the chat open, or an owner has the order board or the chat open, the matching notification isn't sent (they see it live); leaving the screen (another app, tab hidden) tells the server at once (`app_presence`, `POST /me/presence/leave`).
- New: `POST /owner/orders/:id/handover`, `POST /me/mess-orders/:id/received`, `POST /me/mess-orders/:id/dispute`, `POST /me/tiffin/confirm`, `GET /admin/disputes`, `POST /admin/disputes/orders/:id`, `POST /admin/disputes/tiffin`. Migration `20261127000600_handover_codes_and_presence` (in apply-all.sql).

### The website stays the website on phones (27 Nov)
- **SS Partner stops asking for notifications again and again**: the app turns order alerts on by itself only once per phone, and only after it has checked whether they are already on (before, it could ask again after every PIN unlock); the "Tap once to switch the order bell on" banner no longer shows in the app when notifications are on (Android rings by itself), and elsewhere the first tap anywhere arms the bell for the whole app start.
- **Paying by UPI, clearer**: the pay box says the UPI PIN is entered only in the student's UPI app (never in Scholars Stack, as UPI rules require); if no UPI app opens after "Pay by UPI" (none installed) it says to copy the UPI ID and pay from any UPI app; coming back from the UPI app highlights "I've paid".
- **Every sale shown, and the admin sees everything**: the Partner app's Sales and the website's Insights list every sale in the period (time, order code, customer, items, amount; UPI-paid, tiffin, offer and "paid, not collected" tags) with the period's real count and takings; orders paid by UPI and then never collected now count as sales everywhere (one rule, `isSold`, shared with the admin totals). Admin › Apps & restaurants shows, for every restaurant, who can open it with each owner's PIN status, a warning when nobody can, and Orders / Sales / Owners buttons.
- **Owner logins: "A restaurant can have at most 5 owners" fixed**: up to 10 people can open one restaurant (MAX_OWNERS); Admin › Campus › Owner logins now shows "Who can open <restaurant> · n of 10" (Partner app numbers and email addresses) with Remove, and a full restaurant's message says where to make room. Removing an owner login also takes its number off every restaurant, and both lists refresh at once.
- **Partner app PIN lock**: after the splash, a signed-in owner types their 4-digit PIN every time the app opens and after more than a minute away; a wrong PIN shows the tries left (5 wrong lock the number for 15 minutes), Forgot PIN leads to the setup code, Change number signs out. The PIN and setup-code boxes take the phone's own keyboard (the on-screen number pad tried briefly was removed: simpler). Students who open /partner still see "restaurant owners only".
- **Partner sign-in like Groww**: the number first (it says what comes next: unknown numbers are told at once), then the setup code and a new PIN entered twice the first time; after that the phone remembers the number and only the 4-digit PIN is asked, signing in on the last digit (Change number, Forgot PIN → setup code). New `POST /api/partner/lookup`. The Partner app never leaves for the website: after sign-in it opens its own screen, and any other page sends it back (help pages excepted).
- **The student app knows its phone**: the app sends the phone's own Android ID (kept only as a hash, `devices.phone_hash`, migration `20261127000500`), so clearing the app's data or reinstalling returns to the same device at once, and one phone can't be signed in to two students' accounts (PHONE_IN_USE). The app's first sign-in on an account takes priority: with two devices in use, the browser used least recently is signed out at once; after that the three-day rule applies. The Partner app is never tied to a phone.
- The apps' splash now switches on reliably: theme-init.js is loaded with ?v= so phones never keep the old copy. Apps 1.0.5 (versionCode 6).
- **The app on one phone, the website on two devices**: a student's Scholars Stack app can be signed in on one phone at a time (APP_MAX_DEVICES = 1); the website keeps two devices, and the total stays two (two browsers, or the app plus one browser). A second phone with the app is refused with "The app is on another phone." and can schedule the first one's sign-out (three days); the same phone reinstalling the app gets back in after a day unused. Staff (admins, restaurant owners) are not limited.
- **A premium, animated splash in both apps**: the native splash is now the website's logo drawn as a vector (sharp on every phone, no stretched picture) and hands over, in the same spot, to an animated splash in the website's style: the S's five bars fan out and stack back up, the bookmark drops in, "Scholars **Stack**" and "semester notes, stacked" rise (a gold PARTNER tag in the Partner app), with a soft glow and a loading line. When the app is ready it plays backwards and folds into the header: the navy shrinks into the student app's logo tile (the Partner app's header bar) as the logo flies into place. It waits until the app knows who is signed in, never shows a blank screen or spinner, can't get stuck (10 s native, 12 s web), and honours reduce-motion. Apps 1.0.4 (versionCode 5) with @capacitor/splash-screen.
- **Sign-in inside the Android apps comes back to the app**: Google (which refuses sign-in inside apps) and the emailed link finish in the phone's browser and return to `com.scholarstack.app://auth/callback` (Partner: `com.scholarstack.partner://…`); the app opens /auth/callback inside itself, where the sign-in's one-time key is kept, so the student ends up signed in in the app, not on the website in Chrome. `pnpm ops db:apply` adds both addresses to Supabase's allowed redirects. The sign-in screen in the app has no theme switch, a plain Back, room for the status bar, and says Google and the email link bring you back. Apps 1.0.3 (versionCode 4).
- **Admin decides what students see, on the website and in the app at once**: Admin › Campus › Apps & restaurants has a switch per feature (Live · Coming soon · Hidden). The Android app loads the live website, so a change reaches it within a minute with no app update. The app's Today follows every switch (Classes, Attendance, Food, the CGPA shortcut, order trackers); empty glance tiles are filled with Notes, Tools and Earn.
- **Food stays hidden until the mess menu is live**: no Food tab, Order food buttons, order trackers, My orders links or Food section on Today while its launch switch is off (admins still see it to set it up). /my-orders says ordering isn't open yet.
- Phone browsers get the normal website again (its header, phone tab bar and pages). The student app screens (Today · Food · Notes · Tools · Me) are only inside the Android app; the app is an extra students can download from **Get the app**. Android phone browsers see one closable "Get the Android app" line on the home page.
- Old app links opened in a browser go to the matching website page (`/app` → home, `/app/notes` → catalogue, `/app/tools` → toolbox, `/app/me` → account). `?app=on` previews the app screens in a browser (for checking without a phone), `?app=off` ends it. The Partner app at `/partner` is unchanged.

### Pay-first orders, no-shows, swipes in the apps (27 Nov)
- **"Didn't collect"** on accepted orders (website dashboard and Partner app, with a confirm): the order ends as *Not collected* and counts against the student at every restaurant for 60 days. 1 is a warning, 2 means every order is paid first, 3 pauses ordering until the oldest is 60 days old. Owners see each new order's record ("New customer", "12 orders · 1 not collected"), and the customer record shows not-collected counts here and everywhere. New `GET /me/order-standing`.
- **Pay first by UPI**, straight to the owner (no fees, no money through the site): owners add their **UPI ID** and a **pay-first amount** (Details; Admin › Campus too). Orders above it, every tiffin plan and students with 2 no-shows pay first. The student gets a "Pay ₹X by UPI" button (opens GPay / PhonePe / Paytm), the UPI ID to copy, and **I've paid**; the owner is alerted, checks their own UPI app ("never a screenshot") and taps **Payment received**, and only then can accept. Unpaid orders cancel after 20 minutes; once a student says they paid, they can't cancel in the app (call the restaurant). Cancelling a paid order reminds the owner to return the money. Migration `20261127000400_order_pay_first_and_no_shows`.
- **Swipe between tabs in both apps**, like the website on phones: the student app's Today · Food · Notes · Tools · Me, and the Partner app's Orders · Sales · Menu · More (off inside More's forms and while menu prices are unsaved). The notes list still swipes between branches and hands over to the tabs at the ends.
- Apps 1.0.2 (versionCode 3), same signing key.

### Free WhatsApp number check, tiffin records, app downloads (27 Nov)
- **Verify with WhatsApp** on the order form (free, no SMS): one tap opens WhatsApp with `VERIFY <code>` typed; the student taps Send and the number it came from is kept on the account. The page ticks itself (checks every 2 s and on return). Meta's webhook `/api/whatsapp/webhook` is checked with the app secret's signature; anything but a waiting code is ignored and never answered. Codes last 10 minutes and work once. On only when `WHATSAPP_NUMBER` and `WHATSAPP_APP_SECRET` are both set (`WHATSAPP_VERIFY_TOKEN` for Meta's handshake); migration `20261127000300_phone_whatsapp_codes` adds the lookup index. Demo: `DEMO_WHATSAPP=1`, message stand-in at `/api/dev/whatsapp`.
- **Each student's tiffin record** on the owner's tiffin sheet (website and Partner app): meals given of the whole plan, delivered, missed, made up, lapsed (missed and not made up in time), not marked and left.
- **Get the app** page (`/get-app`) with both APKs to download (`/download/ScholarsStack.apk`, `/download/SSPartner.apk`, 1.0.1), install steps, a footer link, a row on Me and a closable line on Today for Android phone browsers.
- **Notification switches show at once and never hang**: the last push status is kept on the device, the service worker is warmed up while idle, the switch turns on the moment it's tapped, and a browser that never answers gives up after 15 s with a clear message.
- Apps 1.0.1 (versionCode 2), same signing key.

### The Android apps: Scholars Stack and SS Partner (27 Nov)
- **Two signed APKs** (`apps/app-student`, `apps/app-partner`, Capacitor 8, ~1.6 MB each after code and resource shrinking): native shells around the live site (`/app`, `/partner`), so every deploy reaches them at once. Their own icons (navy for students, marigold for owners), splash screens, a bundled offline screen with Try again (Hindi + English for owners), app backups off so sessions never leave the phone.
- **Notifications through Firebase**: the site's push code asks the app for its Firebase token (`fcm:<token>`) instead of Web Push, so order alerts, chat messages and class / meal reminders all reach the apps. Arrivals refresh open pages at once; a tap opens the right screen; deliveries and taps are counted. The Partner app turns order alerts on by itself when an owner signs in.
- **The order ring**: the Partner app's `new_orders` channel (importance max, its own bell sound `order_ring`, vibration, light), and a **Phone setup** checklist under Order alerts (notifications on, not limited by battery saver, the maker's autostart screen: Xiaomi, Vivo, Oppo, Realme, Samsung…).
- **No screenshots of notes in the app**: the reader, course and bundle pages turn on Android's secure screen (screenshots and recordings come out black); off again elsewhere.
- Tested on an Android 37 emulator with Google Play: PIN sign-in, a real Firebase order notification with the app closed (right channel, sound, icon), tap to open, the student app's screens and the black screenshot on notes.
- Devices show as "Partner app · Android" / "Scholars Stack app · Android".

### Two apps on one site: the student app and the Partner app for restaurants (27 Nov)
- **On a phone the website is the student app**: a slim top bar (logo tile, screen name and date; orders and profile in one capsule), five tabs (**Today · Food · Notes · Tools · Me**), no website header or footer. Old links land in the right place (`/#catalogue` → Notes with its batch and branch, `/#toolbox` → Tools). Laptops are unchanged; `?app=off` brings the classic site back on a phone (`?app=on` undoes it). The Android app opens the same pages (`ScholarsStackApp/student` in its user agent).
- **Today**: one navy card with a greeting and three glance tiles (next class, next meal, days to the next exam), then a live order tracker (Sent → Being made → Ready), today's classes as a timeline with "Now", the current meal's dishes with Order food, attendance per subject for the next exam, and shortcuts. Anything not set up yet says how to set it up.
- **Notes**: search, then the year as four buttons, then the branch from a **searchable picker** (a sheet that slides up, never runs off the screen; type "CSE" or "AI"), then a plain course list. Signed-in students start on their own year and branch. Swiping the list sideways changes branch. The course page in the app has no swipe slider or index-card box.
- **Tools** and **Me** screens hold everything the website's menus did: orders, shelf, contribute & earn, dark mode, devices, email updates, help, contact, terms, privacy, sign out (and Admin / My restaurant when they apply).
- **Website catalogue on phones** (classic site): the same year buttons and branch picker; swiping the courses still changes branch and the picker follows. Laptops keep the drawer cards, branch tabs, ‹ › and trackpad swipe.
- **Partner app (`/partner`) for restaurant owners**, Hindi first with a one-tap switch to English: a big **Open / Closed** switch, then four tabs. **Orders** (big cards, Accept / Reject with quick reasons, Ready, Handed over, Call, Chat, a bell for every new order and every minute one waits), **Sales** (today, week, month and **year**: earnings and orders vs before, best seller, sales by dish with ▲/▼ against the period before, slow dishes, busiest hour and day), **Menu** (Available / Sold out per dish, quick prices) and **More** (order alerts, menu & photos, weekly menu, offers, tiffin, customers, details & timings, blocked: all inside the app).
- **Customer records for owners**: a searchable customer list (name or number, tiffin and blocked tags), and for each student their last 12 months: total spent, orders, average order, days they visited the menu, first and last order, completed / cancelled by them / declined / not answered, delivery vs pickup, usual time, favourite dishes, spending by month and every order with its status. New `GET /owner/messes/:slug/customers/:userId`.
- **Owners sign in with mobile number + 4-digit PIN** (no SMS): the admin adds the number and reads them a 6-digit setup code (24 hours); 5 wrong tries lock the number for 15 minutes; the admin can unlock or give a new code. PINs are HMACs with a server pepper (`OWNER_PIN_PEPPER`). A student's or admin's website session never opens the Partner app. Migration `20261127000100_owner_logins`. Admin › Campus › **Owner logins** adds a number (pick the restaurant, optional email), shows the setup code once, and can give a new code, unlock or remove. Demo: 98765 43210 / PIN 1234.
- **Owner sign-in screen like an OTP screen**: the mobile number has a +91 tag, spaces itself ("98765 43210") and ticks green when complete; the PIN is **4 boxes** (dots, a blinking cursor in the next box, paste and the phone's code suggestion fill them all, red on a wrong PIN) and the setup code 6 boxes.
- **Admin › Campus › Apps & restaurants**: takings today, this month and this year across restaurants, customers this year, restaurants open now, owner logins (with a PIN, signed in this week, locked), devices getting notifications (Android apps vs browsers, owners' devices) and each restaurant's year. New `GET /admin/apps-summary`.
- **Chat**: the restaurant's initial in the header, the order status as a coloured pill, navy bubbles for you and white for them, one rounded message bar with the photo button inside, softer quick replies and a compact notification notice.
- **You never fall out of the app**: opening the Partner app no longer left the rest of the site looking like the website (partner mode now belongs to `/partner` only); the website footer never shows inside the app; Contribute puts the app bar above its navy panel. A crawl of every link from every app screen and an end-to-end check of 13 screens keep it that way.
- **Header buttons no longer pop in late or crowd the logo**: "My orders" (with unread chat) and "My restaurant" show at once from the last answer kept on the device, then refresh; the unread count updates the moment a notification arrives, when the tab comes back, and every 10 s while an order is going. On narrow screens, and up to laptop width when the header also has My restaurant, My orders or Admin, it shows the logo mark instead of the full name (checked at 390–1366 px for owners and admins: no overlaps).
- **App notifications through Firebase**: Android devices are stored as `fcm:<token>` beside browsers (migration `20261127000200_push_app_devices`), so reminders, order alerts and chat messages reach the apps; new orders ring on a loud `new_orders` channel. Secrets `FCM_PROJECT_ID`, `FCM_SERVICE_ACCOUNT`.

### Attendance calculator 2.0: CAT 1, CAT 2 and Term End (27 Nov)
- **Exam planner**: each student types their semester start, exam dates, an optional "count classes from" date per exam, and holidays (removable). Subjects come from the Timetable maker in one tap (which days each class is on) or by hand; labs count as 1 or 2 classes, the student's choice.
- **Per subject, for the next exam**: one plain sentence ("You can skip 5 of the next 6 classes", "Attend all 8 classes left", "Even attending all 4 classes left, you can't get above 75% before CAT 2"), plus the % if you attend all, attendance marks and the % if you skip the next class. "+ Attended / − Missed" after each class updates every exam it counts for.
- Same rules as before (rounded, must be above 75; marks 1–5), with CAT (below 75 → teacher approval) and Term End (below 75 → can't sit) rules shown. Quick check (one subject) stays as a second tab; old saved subjects move into the planner. Credits Prateek Kumar's calculator, which inspired it.

### Class reminders launch with the Timetable maker, built for the whole campus (26 Nov)
- **Own launch switch**: class reminders open to students when the **Timetable maker** goes live (Admin › Emails › Tools › Launch); meal reminders still wait for the Mess menu. `/push/status` now says `classes` and `meals` separately.
- **Signed-in students only**: turning reminders on asks signed-out visitors to sign in first ("Sign in to turn on reminders", then straight back); the server refuses signed-out devices. At most **3 devices per account**.
- **Never spammy**: at most **9 class reminders a day** per device: tomorrow's list the night before plus up to 8 nudges before classes. Said on the page and in the launch email.
- **Every student gets theirs on time**: the soonest classes go first; each five-minute run sends 5 itself and hands the rest to a Cloudflare Queue (`scholarstack-push`) in batches of 5, each sent by a run of its own (its own request and CPU budget on the free plan). Every reminder is claimed in the send log before it is queued, so none goes twice; a failed one is taken back and retried while there is still time. If the queue refuses (daily allowance), nothing is lost: the next run picks them up.
- **No silent cut-off past 1,000**: devices and the day's send log are read page by page (the database returns at most 1,000 rows per request).
- **Tracking**: Admin › Reminders shows students with class reminders on, devices active in the last 7 days, and per day: class reminders sent, reached the screen, tapped, failed; meal reminders; whether the queue is on. Phones report "shown" and "tapped" with the kind only. Migration `20261125000900_push_daily` (counts only, no devices or people).
- **Launch email written for students**: launching the Timetable maker drafts "You asked for it: class reminders are live" (what it does, the daily cap, 4 set-up steps, iPhone steps) and refreshes its home-page line to mention reminders.
- **Empty timetable hint**: before any course is added, the page says where class reminders will appear (and to sign in first).

### Tiffin deliveries, a cart screen on phones, an easier phone box (25 Nov)
- **Tiffin deliveries**: the owner's Tiffin tab lists each day's lunch and dinner by address; each meal is marked **Delivered** or **Missed** in one tap (tap again to undo), with today's delivered / still to do / missed counts. A missed meal can be made up within the next 4 days (it shows under **Make-up meals** with its last date, marked Delivered when given) and lapses after that. The student's order shows meals delivered and missed, and any make-up still to come. Migration `20261125000800_tiffin_marks`.
- **Change amounts in the cart**: each item in the cart has − and + (down to removing it), like food apps.
- **Cart screen on phones**, like food apps: the cart bar ("3 items · ₹172 · View cart →") opens a full cart with the items, offer, total, promo code, details and Confirm order; "+ Add more" goes back to the menu. After ordering, the bar becomes "Order AB12 · … · Track →". Laptops keep the slip beside the menu. The bar never covers the bottom of the page any more.
- **Restaurant phone number**: owners type just the 10 digits; +91 is added for them, pasting any format works, and it says "✓ Looks right".

### Restaurant insights, offers and cancelling at any step (25 Nov)
- **Insights tab for owners**: any day, week (Mon–Sun), month or year in Indian time, with ← → to go back and a Today button. Takings, orders (of those placed), average order, customers (new and returning), visitors and page views, signed-in visitors (and how many had ordered before), visitors who ordered (%), reply time, each compared with the period before. An interactive chart (Takings / Orders / Visitors; hover or tap a bar; "Show as a table"), what sells, offers & combos used, how orders ended, delivery vs pickup, busiest hours, busiest weekdays and top customers. Names of people who only looked are never shown.
- **Page views counted**: each restaurant page open is counted once per visitor per day (signed-in by account, signed-out by a daily network hash); the owner's own and admins' visits don't count. Migration `20261125000600_mess_views`.
- **Offers**: owners add promo codes (% or ₹ off, minimum order, cap, first order only, dates), automatic deals ("₹30 off above ₹299") and combos (dishes together for one price, with "students save ₹N"). Students see them above the menu, tap "Use WELCOME20" or type a code on the slip, and combos are a section of their own. One discount per order, never on combos; the same sum runs on the slip and on the server, which re-checks everything. Orders keep what was taken off; owners see "Offer · −₹N" on the ticket and what each offer brought in under Insights. Admin saves never touch the owner's offers. Migration `20261125000700_mess_offers`.
- **The restaurant can cancel at any step**: "Cancel this order" on accepted and ready orders (and a running tiffin plan), with quick reasons; the student is told "The restaurant cancelled this order. “Ran out of an item”".
- **Demo for showing restaurants**: the demo dhaba has three months of made-up orders and visits and sample offers (WELCOME20, ₹30 off above ₹299, two combos). Demo build only.

### Sign-in popup, a cart that's always there, owner dashboard on phones (25 Nov)
- **"Sign in to continue?" instead of being thrown out**: a page that needs an account (shelf, my orders, account…) opened while signed out shows a sheet: **Sign in** (and come straight back to that exact page, with its query and #section) or **Not now** (back where you were). Buttons that already say "Sign in" still go straight to the sign-in page, and the header's Sign in now returns to the page you were on.
- **Back where you started, even from the email link**: the page to return to is kept in localStorage, so the emailed sign-in link (which opens in a new tab) lands on it too, not the home page. Admins also return to the page they signed in from.
- **Ordering needs an account, the cart doesn't**: anyone can fill the order slip; **Place order** asks signed-out visitors to sign in and brings them back to the slip with the cart intact. The cart is kept per restaurant on the device for a day (reloads, switching mess, signing in).
- **The cart is always in reach**: a "🛒 3 items · ₹172 · View cart →" bar on every screen size whenever the slip is out of view; with an order on its way it becomes "Order AB12 · Accepted · Track →".
- **Easier mobile number**: type or paste it any way (+91, 0, spaces, dashes) and it tidies itself to "98765 43210", says "5 more digits" or "✓ Looks right" as you type, and a number you confirmed before is remembered on this device. SMS codes are on hold: the demo matches live (tick to confirm).
- **Owner dashboard on phones**: swipe left/right between tabs (unsaved menu edits ask before leaving), the chosen tab stays in sight, and the board shows New · Making · Ready as a switch, one list at a time, instead of one long scroll.
- **Cancellations on the open board**: a red notice "❌ Order AB12 was cancelled by Asha. Don't make it: …" with Got it, plus the chime; several new orders or cancellations in one refresh are all shown, with one chime.
- **Notifications that hold up under load**: the service worker handles pushes one at a time (a burst of chat messages can't drop a line), a slow receipt never holds up the next notification, tapping a notification opens its page inside an already open tab (or a new window when that tab can't be moved), and open pages refetch the moment any notification arrives.

### Checked mobile numbers, restaurant links, clearer order alerts (25 Nov)
- **Mobile numbers are checked with an SMS code** (on hold, see above): before a student's first order, "Send code" texts a 6-digit code; once verified, the number is shown locked ("✓ Verified") on every order and the server always uses it, whatever the form sends. Limits: a resend after 45 s, 5 wrong tries, codes last 10 min, 5 codes a day per account and per number. Admin › Orders › Blocked can reset a student's number (new SIM). Works with 2Factor.in (`TWOFACTOR_API_KEY`) or Twilio Verify (`TWILIO_*`); with neither set, ordering keeps the old "tick to confirm" box. Migration `20261125000500_user_phones`.
- **Every mess and restaurant has its own link**: `/m/<slug>` opens the menu with it chosen, the address bar always names the chosen mess, a **Share link** button sits by the name, and owners see **Your link** with Copy / share on their dashboard. WhatsApp/Instagram previews show the restaurant's name and place. Signing in from the order form comes back to the same restaurant.
- **Owners hear about cancellations**: a student cancelling rings the owner's devices and stays on screen ("❌ Order AB12 cancelled by Asha · Don't make it: 2× Thali…"); an order cancelled after 10 minutes unanswered is told to the owner too. New-order alerts list the dishes.
- **Chat notifications carry the conversation**: several messages while the site is closed stack in one notification (last five lines) instead of each replacing the last.
- **"Turn on alerts" says what went wrong**: the browser's refusal is retried once and then explained (Brave's push setting, an offline or private window), and reported to Sentry, instead of "Something went wrong".
- The owner dashboard's tab row no longer shows scrollbar arrows on Windows (also the admin Insights tabs).

### Glitch fixes from a real click-through (25 Nov)
- **"Send a test" matches the tool**: from the Timetable maker it sends your next class ("Test · Operating Systems today 10:00 am", room, nudge time) and opens the timetable; from the Mess menu, the next meal.
- **Changing mess works after opening a reminder link**: a `?mess=` link (from a notification) chose the mess and then undid every new choice, so the picker looked broken. The link now applies once.
- **No more jumping**: the reminders switch sits beside the mess name instead of in the picker row (it was shoved down when the picker opened), and pages reserve their height while loading so the footer no longer leaps down. Unexpected layout shift on the Mess menu and Timetable: desktop 0.09 / 0.04, phone 0 (was up to 0.6).
- Clicked through the Mess menu and Timetable on desktop and phone in a real browser: no console errors.

### Timetable maker polish, separate reminder switches (25 Nov)
- **Picked slots are unmistakable**: solid dark with "✓ Picked" in the week grid and the day view, and every slot presses visibly when tapped (before, a picked slot was a faint outline that looked like nothing happened).
- **A floating "N slots picked · Add course · Clear" bar** appears as soon as a slot is picked, so phones don't have to scroll back up for the button.
- The export buttons say why they're off until a course is added.
- **Meal and class reminders are separate**: "Turn off class reminders" in the Timetable maker and "Turn off meal reminders" in the Mess menu stop only their own kind; the device is let go only when neither is on (order alerts stay).
- **Chat fixes**: a message is never shown twice when the background refresh beats the send, and the next message you're typing is no longer wiped when the previous one finishes sending.

### Ordering without WhatsApp, tiffin plans, customers (25 Nov)
- **WhatsApp is gone**: orders go to the restaurant's screen and ring there; students track them and chat with the restaurant on the site; both sides have a Call button. The 3-minute nudge now re-alerts the owner and offers the student Call.
- **The ordering screen, redesigned**: a category rail (chips on phones), dish search, food-app style rows with the photo on the right and Add on it, no stand-in letters for dishes without photos, sold-out dishes greyed, today's thali first.
- **Three kinds of restaurant handled**: taking orders on the site (full ordering); a menu card but not taking orders (menu & prices to read, Call to order); only a weekly menu (no ordering section, just Call).
- **Monthly tiffin plans**: owners mark a dish "Monthly tiffin plan"; students pick lunch, dinner or both and a first day (within two weeks); accepting it switches it on for 30 days. The owner's new **Tiffin** tab lists each day's lunch and dinner deliveries by address (printable), plans ending in 3 days, and plans waiting to be accepted. Migration `20261125000400_tiffin_plans`.
- **Customers** tab for owners: everyone who ordered in 90 days, with their number, orders, spending, tiffin plan, blocked status, Call and Chat.
- **Admins clear all chats at once** (Orders & chats › Orders), and read every chat in full; owners and students only ever see their own.
- Signed-out students see "Sign in to order" instead of a form that can't be sent.

### Notification tests you can trust (25 Nov)
- **Checked with real Google Chrome against the live site**: the server's push is accepted by Google, reaches the service worker, decrypts correctly, and is handed to the browser to show. When nothing appears, the device is hiding it (Windows/phone notification settings, Do Not Disturb, browser closed).
- **Delivery receipts**: every device's service worker now reports each notification it actually shows (`POST /push/receipt`, `push_subscriptions.seen_at`, migration `20261125000300_push_receipts`).
- **"Send a test" says what happened**: "✓ It arrived on this device" (with how to unhide pop-ups), or "✗ It didn't arrive" with the exact fixes (keep the browser open, allow the site, Do Not Disturb, iPhone Home Screen).
- **Admin › Campus › Reminders › Test anyone's notifications**: type a student's or owner's email; every device of theirs gets a test and shows "✓ Showed it" or "✗ Not confirmed" within seconds. The owner test alert in Orders & chats lists the owner's devices the same way.

### Mess menu, reminders and restaurant tools, round two (25 Nov)
- **The week's menu is a real table**: a framed grid with a header band of meals and times, ruled columns, alternating rows, today's row and the meal being served (or next) outlined, and a "With every meal" footer. Dishes you ticked are highlighted with ⭐.
- **Meal reminders by dish**: choose **Every dish** or **Only dishes I tick**, then tick the mess's own dishes meal by meal (searchable, most common first). With "only", a meal is announced only when it serves a ticked dish. Typed words (paneer, biryani) still work.
- **One switch at the top** of the Mess menu (meal reminders) and the Timetable maker (class reminders): on and off without scrolling; "Settings" jumps to the details.
- **Fix**: turning reminders off no longer switches off order alerts and chat notifications on the same device.
- **Admins edit like owners**: Admin › Campus › Mess menus now has the menu card editor (categories, dishes, prices, photos, sold out) and the week typed straight into the chart. The owner's newer card is never overwritten unless the admin edits it.
- **Daily order limit**: owners (and admins) set "Most orders a day"; past it, students are asked to call.
- **Owners on any number of devices** (up to 100, removed at once), so a kitchen can stay signed in on every phone, tablet and laptop; new-order alerts reach up to 30 of the owner's devices.
- "Send a test" reminder checked on devices that also get order alerts.
- Migration `20261125000200_owner_devices_and_order_cap`.

### Order chat, alerts and the orders workflow (25 Nov)
- **Why notifications never worked on the live site**: the server answered `configured: false` (no push keys) and not one device had ever subscribed. The keys were added to GitHub on 24 Nov *after* the last good deploy, and the next deploy failed on an out-of-date contracts test (menu items gained `photo` and `available`), so the keys never reached the Worker. The test is fixed; the next deploy copies the keys.
- **Chat on every restaurant order**, like a messaging app: text, photos (private, only the two sides and admins can load them), one-tap quick replies, ✓ sent / ✓✓ read, unread badges (ticket, Orders tab, page title, header "My orders"), and a Call button on both sides. Links, phone numbers and email addresses are refused in messages; 20 messages a minute and 300 a day per person.
- **Clear chat** hides messages only for whoever cleared it; the other side and the admin keep everything. **Admins clear a chat for everyone** (messages and photos deleted, a line says so).
- **Owners block and unblock students** (by account and phone number): a blocked student can't order there or message it. Owners see their list in the new **Blocked** tab; admins see every block.
- **Report** from either side goes to **Admin › Campus › Orders & chats › Reports**, with the student's email and number and the full chat.
- **New-order alerts**: every owner device gets a notification that stays on screen; the open dashboard sounds and vibrates every minute until the order is accepted or declined; at 3 minutes the owner is alerted again and the student gets a one-tap **Nudge on WhatsApp** (a link to the owner's dashboard); at 10 minutes the order cancels itself and the student is told. The five-minute cron runs the same timers.
- **Notifications for every message and status change**, tagged per order, opening that chat; held back while that chat is open in front of you. Owners and students turn them on with one tap (`POST /push/account`).
- **Live updates**: Supabase Realtime broadcast pings (no content, unguessable channel names); pages fetch through the API, and fall back to checking every few seconds.
- **Public reply time** on each restaurant ("Usually replies in 4 min"): the median of order answers and chat replies over 30 days, timed-out orders counted as 10 minutes.
- **Students: /my-orders** lists their orders with each chat; the tracker has Chat, Call and the 3-minute nudge. Menu categories (Snacks, Sandwiches, Main course…) now show as a sticky row from two sections up.
- **Admin › Campus › Orders & chats**: per restaurant, the owner devices that hear orders (0 is flagged), reply time, today's and the week's orders by step, time-outs, reports and blocks, and **Send a test alert to the owner**; every order of the last 14 days with the student's email and phone, what happened to the owner's alert, and the full chat.
- Admins testing their own restaurant answer as the restaurant from its dashboard (`x-chat-side: owner`).
- **Security review (OWASP Top 10)**: push addresses are limited to the real browser push services (Google, Mozilla, Apple, Microsoft), so nobody can make the server send requests to other hosts (SSRF), for reminders too; the chat filter normalises text first, so hidden characters and full-width digits can't slip a phone number through; photo uploads over 1.5 MB are refused before being read; chat photos are private and kept out of the storage clean-up; Hono upgraded to 4.13.21 (fixes advisories including middleware being skipped). Access to every chat is checked on each request (strangers get "not found"), only admins see students' emails, and live channels carry no data.
- Migration `20261125000100_order_chat`: `mess_order_messages`, `mess_blocks`, `mess_chat_reports`, chat columns on `mess_orders`, `push_subscriptions.email`, `mess_chat_post()` (server only).

### Books for every course
- **Every live course now has a researched reading list** (99 books across 39 courses): the standard textbooks Indian B.Tech courses use, and the best free ones (OpenStax, BCcampus, OSTEP, Open Data Structures, Erickson's *Algorithms*, Think Python, ISLR, VMLS, the CSES handbook, NIST SP 800-86 and more). Every ISBN was checked against Open Library and every free link loaded (22 Nov). Added only to courses with no list of their own (migration `20261122000400_reference_books`).
- **What was wrong**: 21 courses showed no books; the rest showed titles guessed from file names ("Module 2 Handwritten notes", "Reference book", "B5N3Y3 Elementary Linear Algebra"), DBMS listed two organisational-behaviour books, and every link was a search. Guessed titles that aren't books are now left out, and download-site tags are cleaned off.
- **Course page**: "Free to read and download" first, with a **Download free PDF** / **Read free online** button; then textbooks with their **real cover**, **Preview** (Google Books), **Borrow free** (Open Library) and **Buy**. Covers come through our own server (`/api/covers/<isbn>`, cached a month), so the site's image rules are unchanged and students' browsers never contact a third party; a drawn spine shows while a cover loads or when there is none. Never a pirated copy.
- **Admin › course › Recommended books**: ISBN with **Look up** (fills the name and author), a free legal copy (read online or PDF), and the shop link now optional; covers and a FREE badge in the list.

### Admin, easier to read
- **Insights is split into tabs**: Overview, Pages & tools, Students, Sales, Errors & speed. The overview opens with **At a glance**, a few plain sentences on what happened (who was active, the most opened page, sign-ups that bought, unpaid checkouts and what to check), then six headline numbers, the daily chart (a note instead of an empty chart) and the looking-to-buying funnel.
- Tables drop secondary columns on phones instead of being cut off; the chart's choices scroll in one row.
- **Students**: six figures that are also filters (People, Seen this week, With a course, No course yet, Shared notes, Asked a question); tap one to list exactly those people.

### Toolbox
- **The attendance calculator is live** for every student (migration `20261122000500`); an announcement can be sent from Admin › Emails.
- **Mess menu is announced as coming soon** in the toolbox (with "Notify me"); not built yet.
- Sentry tags everything recorded while a tool is open with `tool: <key>`, so each tool's errors and page speed can be filtered on their own; opening a tool is a `tool_open` event in Google Analytics.

### Student activity for the admin
- **Admin › Students lists everyone who has signed up**, not only buyers, with "seen 2 h ago" (or "not seen yet") on each row and two new filters: *Seen this week* and *Signed up, no course yet*. Admin accounts aren't listed.
- **Each student's Activity** (open their row): last seen, days active, and every page and tool they opened and what they did (peeked inside, started checkout, applied a promo code, paid, opened a file, signed in), day by day, for 7, 30 or 90 days.
- **Admin › Students › Insights** adds active students per day, pages by students and by visitors, a *Pages and tools* table (every page; each tool under /tools appears by itself, including new ones), *What students do*, and *Active students* (most recent first, each opening into their Activity).
- **Privacy**: signed-in students are recorded against their account (known from their sign-in token, never from what the page sends); visitors are counted together with nothing that identifies them; admins aren't counted; file and order ids are never stored (only "reader" and "checkout"); robots are ignored; each network and browser is rate-limited. Everything is deleted after 180 days by the nightly clean-up. The privacy page says so.
- Migration `20261122000300_student_activity`: `activity_daily` (row level security on, no student access), `record_activity()`, `admin_activity()`, `admin_student_activity()`, `admin_people()` (server only), and `prune_history()` now also drops activity older than 180 days.

### Fixes from the Sentry review (22 Nov)
- **The account page (or any screen) no longer crashes on a tab opened before a deploy** (Sentry SCHOLARSTACK-WEB-4, "Cannot read properties of undefined (reading 'AccountPage')"). On a missing code file the site called `preventDefault()` on Vite's preload error, which made the import resolve to nothing; the screen then crashed while the reload was on its way. The import now fails normally and waits for the reload.
- **Applying pack changes can't run past the Worker's limit any more** (the 500s on `/api/admin/bundles/packs`, 16 Nov). One Apply saved every pack in one request, about 5 database calls for each new pack, past Cloudflare's 50. Each request now spends at most 25 calls on saving and says how many are left; the admin screen sends the next round itself, so it is still one click. The hourly run uses the same budget (it counted packs, not calls).
- **Admin › Today can't hang** (it took up to 43 s, and returned 503s for a minute on 20 Nov). Each count has 6 s; a slow one shows as "couldn't check", is logged with its time, and is reported to Sentry by name. The admin overview refreshes every 30 s instead of every 10 s (any admin change still refreshes it at once).

### Insights for the admin
- **Admin › Students › Insights**: new students, course and bundle page views, checkouts started and paid, revenue, and readers, for today or the last 7, 30 or 90 days. A per-day chart (views, new students, checkouts, paid) with a table view, "From looking to buying" with the drop-off at each step, the most viewed courses and bundles (with each one's views → paid rate), and the most read courses after buying.
- **Links to the rest**: Sentry (errors, page speed / Web Vitals, replays) and Google Analytics (traffic sources, events), with what to look for in each.
- **Privacy**: a page view is a count per course per day. No student, e-mail, IP or device is stored with it. Admins aren't counted, robots and link-preview crawlers are ignored, a refresh in the same tab isn't another view, and each network and browser is limited to 40 a minute. The counter never slows or breaks a page.
- Migration `20261122000200_insights`: `item_views_daily` (row level security on, no student access), `record_item_view()` and `admin_insights()` (server only), so the whole report is one database call.

### Welcome promo codes
- **A promo code can be for new students only** (Admin › Courses › Promo codes › "New students only (first purchase)"). Combined with "Each student can use it once" and "Everything", a code like `NEW10` takes 10% off whatever a student buys first, course or bundle, once. A student who has already paid for something is told "The code NEW10 is only for your first purchase."; one who used it is told they already did.
- Migration `20261122000100_promo_new_students_only`: adds `promo_codes.new_students_only` (default off, so existing codes are unchanged) and an index for the "has this student paid before?" check.

### Gentler pack prices
- **Drawer packs take a little more off each course as they grow**, instead of a steep cut: against ₹99 courses, 2 for ₹179 (10% off), 3 for ₹249, 5 for ₹389 (21%), 10 for ₹709 (28%). Was ₹149 / ₹199 / ₹299 / ₹549 (up to 45% off). Live packs re-price on the next hourly run.
- **Fixed: the hourly pack update stopped after a handful of packs**, silently. A Worker run may make only 50 database calls on Cloudflare's free plan; each pack saved its courses again (4–5 calls) and shared the run with five other hourly jobs, so a new price list reached 9 of 49 packs. A price or name change now writes the pack row only (one call), packs update in their own run at :45 past the hour, and each run changes at most 25 packs (the rest the next hour) so it always finishes.
- A pack must now be under 92% of its courses one by one (was 85%, which forced at least 15% off); when courses are on sale, a bundle stays about 8% under their sale prices (was 15%).

### Check-out slip
- **A close (×) button**, for students who want to go back.
- **A code the admin switched off says so**: "The code X was valid, but its validity is now over." A code that was never in the admin panel is still "isn't a valid promo code", and one that hasn't started yet stays unknown. A code that ends mid-checkout shows as a spent coupon with a "Validity over" tag.

### Peek inside, link previews, speed
- **Peek inside with many units and files**: cards name their file when a unit shows several, pages load only as they come near the screen (and stay under the per-visitor preview limit), and big galleries show 12 pages first with "Show all".
- **Link previews**: course and bundle links shared on LinkedIn, WhatsApp, X, Telegram or Slack show that course's own title, price and description (the Worker fills them in for link-preview crawlers only; people get the page as before). The card image URL is versioned so apps that cached it fetch it again; added the image alt, type and Twitter tags.
- **Faster repeat visits**: theme-init.js, the icons, the share card and the manifest are cached at Cloudflare's edge and in the browser instead of re-checked on every page load. Deployed with the site by GitHub Actions (`_headers`, generated from `security-headers.ts`).
- **No more "Install app" offer**: the site was installable by accident, and an installed copy counted as another of a student's two devices and didn't receive sign-in links. The manifest now says `display: browser`; the offline cache stays.

### Check-out slip
- **Buy now opens a check-out slip before Razorpay**: the price, the running offer and what it takes off, the promo code, and the total, one line each, then "Pay ₹…". Every line comes from the server (`POST /api/checkout/quote`), worked out exactly as the order is, so the slip and the payment window always show the same amount.
- **The promo box is on every slip**, closed behind "Have a promo code?", so a student with a code always finds it and one without goes straight to Pay. It replaces the small link under the buy button that only showed while a code was running (and was easy to miss).
- A code that ends or runs out between Apply and Pay is dropped on the slip with the reason, and the slip shows the new total instead of charging it; the next tap pays the normal price on purpose.
- **An applied code shows as a coupon**: a ticket with a tick, the code, "You save ₹… · 15% off · shared by <creator>", and Remove. The moment it goes on, a short burst comes off the tick and the total counts down to the new amount (both off with reduced motion). A wrong code shakes the field and says why in plain words.
- **Promo codes for creators** (Admin › Courses › Promo codes): a Creators summary at the top (each creator's codes, paid uses and earnings) and a filter for All / Creator codes / Other codes. Payouts stay in Money › Discounts.
- **Diwali 2026 set up as a real offer** (`supabase/seed/diwali-offer-2026.sql`): 20% off everything till 30 Nov, 11:59 pm IST, plus `DIWALI10` (a further 10%, once per student). The packs had been renamed "Diwali pack" through the pack-name setting, which changed only the name; that is back to "Semester pack", and the offer shows them as "Diwali pack · …" while it runs.

### Peek inside from several files
- **A unit can preview more than one file**: in a course's Free preview tab, look through any file of the unit and tick pages from as many as 4 files (up to 5 pages a file, 10 a unit). Picks show as numbered chips in the order students see them, each removable; "Use the default" goes back to page 1 of the first file. Peek inside shows every picked page, file by file.
- Database: `course_units.preview_files` (migration `20261120000100_unit_preview_files`), with existing single-file choices copied over. The old single-file columns keep mirroring the first pick, and the API still accepts the old `{ fileId, pages }` body.

### Faster on phones and laptops
- **Session Replay no longer runs in the background on every visit.** It was buffering every page change on all visits (to keep a replay of any error), which measured at about 7 ms extra work on every click (10 ms → 3 ms with it off, CPU slowed 4×). Now the recorder loads only on the 1 in 10 laptop visits that are recorded, and never on phones. Errors are still reported from every visit; page-speed tracing samples 1 visit in 5.
- **Swipes are cheaper to draw**: while a finger drags a page sideways it moves as one GPU layer and the margin doodles and paper plane hold still; doodles also stop drawing whenever their band is off screen; and on touch screens the paper grain is no longer blended into the blue (blending made the whole band redraw).

### Fixed
- **The end-to-end suite can run again.** The sign-in link budgets (15 per network an hour) also applied to the demo server, which sends no email, so a full run stalled at sign-in after 15 students (37 of 112 tests). The demo server now turns the budgets off (`signinLinkBudgets: false`); the real site and the unit tests keep them.

### Monitoring (Sentry)
- **Real-user monitoring now works.** Before, the CDN bundle never had tracing turned on, so Sentry recorded no page loads or Web Vitals at all. Sentry now records every page load and route change, grouped by route ("/c/:slug"), with LCP, INP, CLS, TTFB and FCP, the API calls under them, and "main thread blocked" warnings.
- **Session Replay:** 10% of laptop visits (phones never; see "Faster on phones and laptops"). All text and inputs are masked and media (notes pages) blocked.
- **Each event names the student** (account ID and email, plus a role tag of student, admin or visitor), cleared on sign-out. Events carry the deployed commit as the release and the environment.
- **Ad blockers no longer hide Sentry.** The SDK is bundled with the site (loaded after start as its own chunk, never on the first page) and reports through `/api/monitoring`, a tunnel on our own API. The tunnel forwards only to our Sentry project, keeps replay bytes intact, caps size and rate-limits each network.
- The security headers drop Sentry's CDN and ingest hosts, and allow `worker-src blob:` for replay compression.
- **Server errors reach Sentry too.** The Worker runs `@sentry/cloudflare` (same project, tag `runtime:worker`, release = the deployed commit). Unexpected 500s (with the route and request id), Razorpay refusing to create an order, and failed hourly jobs are reported; expected answers (signed out, not found, bad input) are not. Request headers, cookies and bodies are stripped before sending.
- **Readable stack traces.** With the `SENTRY_AUTH_TOKEN` GitHub secret set, the deploy builds hidden source maps, uploads them to Sentry for the release, and deletes them before publishing (they are never served). Without the secret the build is unchanged.
- **Ad blockers can't block the SDK by name.** No published file has "sentry" in its name any more (`vendor-monitor-*.js`, `mon-*.js`).

### Offers and Diwali
- **A sale banner above the catalogue** while an offer runs ("Diwali offer · 20% off on every course and bundle · 5 days left · ends 22 Nov, 11:59 pm"). It appears and disappears with the offer.
- **Admin › Today has a Sales block:** what's running, when it ends (highlighted on its last day, with "Extend or end"), how many students bought, and offers starting within a week.
- **Admin › Bundles shows what students pay now** during an offer, and the name they see.
- **Email students about an offer:** each live offer has "Email students" (and, in its last two days, "Last-day reminder"). It drafts an invitation written from the offer (name, percentage, what it covers, end time in IST, link to the catalogue) for review, test and sending in Emails, with the usual daily limit, delivery tracking and unsubscribe. An offer on everything, all courses or all bundles goes to every student with emails on. An offer on chosen drawers, courses or bundles goes only to the batches it reaches. Students who turned emails off never get offer emails.

### Added
- **Promo codes** (Admin → Courses → Promo codes): codes like `DIWALI20` for a percentage or a flat amount off, on everything, all courses, all bundles, or chosen courses and bundles. Each code has optional dates, an optional total limit, and can be once per student. Only paid orders count as a use, and the admin sees how many uses and how much was taken off.
- Students see a small "Have a promo code?" link under the buy button, **only while a code is switched on**; otherwise the course and bundle pages are unchanged. The code comes off the price they would pay right then (offers included), never below ₹1, and checkout charges exactly the price shown.
- **Offers on all courses or all bundles**: besides "Everything" and "Choose", a festival offer can now cover every course (and nothing else) or every bundle (and nothing else) in one click.

- **Money › Discounts**: for the last 7, 30 or 90 days or all time, how many students used a promo code, got an offer price or paid full price; every paid order with the student's name and email, what they bought, the price before discounts, what they paid and which offer or code lowered it; search and a CSV download.
- **Promo code creators**: a code can belong to a creator (campus ambassador, YouTuber) with a commission, either a % of what the student pays or ₹ per use. The commission is fixed when each order is placed. Discounts shows each creator's uses, sales, earnings, payments and what is still owed, and payments are recorded there (never more than is owed).
- Each offer and each promo code shows how many students bought with it, and the list of them.
- **Admins can use up to 10 devices**, and signing one out from Account is instant (no three-day wait). Students keep two devices and the three-day removal.

### Changed
- **Pack prices are editable** (Courses › Bundles › Drawer packs): one box per pack size from 2 to 10 courses. Each box shows its price per course, a bar showing that price stepping down, and what it saves against the real average course price. You can fill every size at once from a rule ("₹75 a course for 2, ₹2.50 less per size"), undo, or go back to the suggested prices.
- **Changes preview live:** the card checks every drawer a moment after you stop typing and says "If applied: …". The button reads "Apply to N packs", and the drawer list says why each pack changes (price ₹349 → ₹299, courses changed, renamed, status). One click applies the new prices to every pack, and the hourly sync keeps using them.
- Previews no longer clear the public catalogue cache, so editing prices never slows the site for students.
- The pack savings sentence is worked out from the live course prices instead of fixed text.

### Fixed
- **Promo codes show up for students within seconds.** "Have a promo code?" could stay hidden for up to about 10 minutes after a code was switched on: each Cloudflare instance kept its own 5-minute copy of the codes (an admin's save cleared only one), and the browser kept its answer another 5 minutes. Now every instance re-reads within 10 seconds and the browser asks again every 15 seconds and on returning to the tab. A failed database read is no longer remembered as "no codes".
- **A code that stops working after it was applied no longer blocks buying.** If it ends, runs out or was already used before the student taps Buy, the code is removed, the button goes back to the normal price and the student is told why; the next tap buys.
- Apply and Buy answer faster: the price, ownership, files and profile reads run side by side instead of one after another.
- **Bigger packs are always cheaper per course.** The old prices made 4 and 5 courses (₹69.75, ₹69.80 a course) dearer per course than 3 (₹66.33). The suggested prices are now ₹149, 199, 249, 299, 349, 399, 449, 499 and 549 (₹74.50 down to ₹54.90 a course). The rule (more in total, less per course) is enforced on screen and on the server, including for packs over 10 courses.
- The pack card no longer shows two warnings and a greyed-out button when packs had a festival name. The name box starts on an all-year name, and only the rename notice shows.
- **Drawer packs no longer show a festival name with no festival.** Packs used to keep whatever name they were built with ("Diwali pack · 2025 BCE") for good, even with no offer running. Now a pack has an all-year name ("Semester pack · 2025 BCE"). While an offer covers it, students see it under that offer's name ("Diwali offer" → "Diwali pack · 2025 BCE") on cards, the bundle page, search and the payment window, at the offer price. When the offer ends, the name goes back by itself. Hand-named bundles keep their own titles. Admins always see and edit the pack's own name.
- The pack builder refuses festival names, explaining why, and offers all-year names instead. If packs already carry a festival name, it shows a warning with a one-click "Rename every pack to 'Semester pack'" that changes nothing else.
- A section of Admin that fails while drawing now shows a "Try again" box in its own place. The tabs and every other section keep working, instead of the whole page turning into an error page.

### Database
- New migration `20261116000100_promo_codes_and_offer_scopes` (tables `promo_codes`, `promo_redemptions`; columns `offers.all_courses`, `offers.all_bundles`). Apply it before deploying the API.
- New migration `20261117000100_discount_tracking_creators_admin_devices` (tables `order_offers`, `promo_payouts`; creator and commission columns on `promo_codes` and `promo_redemptions`; the device-limit trigger allows admins 10). Apply it before deploying the API.
- New migration `20261117000200_offer_invitations` (`announcements.offer_id`, `announcements.batch_years`; `announcement_audience` respects the batch list). Apply it before deploying the API.
- New Worker setting `SENTRY_DSN` (copied from `VITE_SENTRY_DSN` on every deploy) so the monitoring tunnel only forwards to our project.

## [0.36.0] — 2026-11-10

### Changed
- **Where the site opens:**
  - Visitors who aren't signed in always open on the hero at the top of the home page, even from a `#catalogue` address or on a refresh. The `#catalogue` comes off the address, but the batch and branch the visitor picked stay.
  - Signed-in students on a phone open straight on the catalogue, after signing in and on every refresh, the way an app opens on its main screen. On a laptop, the page opens where the address says.
- After signing in, students go to the catalogue instead of the shelf (admins still go to Admin, and a page the student asked for still wins).
- On phones, the Catalogue tab is lit only once a visitor is actually in the catalogue, not while they are reading the welcome at the top.

### Fixed
- Opening the home page with a branch chosen no longer scrolls the page down to the branch tabs by itself. Only the tab row moves.
- On laptops, changing branch no longer jumps the page up to the tabs, so the courses stay under the pointer between trackpad swipes. A trackpad swipe also tolerates slower devices that send its events further apart.

## [0.35.0] — 2026-11-10

### Added
- **Bundle skeletons:** while a drawer's pack loads, a navy card with its ribbon holds its place, with soft bars where the course count, title, courses, price and button go, so nothing jumps when it arrives. The bundle page has its own skeleton too: breadcrumb, the ribbon-tied header with the price box, and the cards in the bundle.
- **Changing branch on laptops:**
  - "‹ BAI · 2 / 20 · BCG ›" buttons beside the drawer's title.
  - A two-finger sideways swipe on the trackpad (or Shift + mouse wheel) over the drawer moves to the next or previous branch and slides like the phone swipe. One swipe moves exactly one branch, and the browser's own "swipe to go back" stays out of the way.
  - Left and right arrow keys (and Home and End) on the branch tabs.
  - Round arrows at the ends of the tab row when more branches are hidden.
  - A one-time hint about all of this on laptops.

### Changed
- The drawer's pack now slides together with its courses when the branch changes.

## [0.34.0] — 2026-11-09

### Added
- **Faster pages from the CDN:** the Worker keeps public catalogue answers (home, drawers, search, bundles, features, and course/bundle pages for signed-out visitors) in Cloudflare's edge cache. They are served instantly and refreshed in the background after 60 seconds; an admin change clears them at once on the edge it was made from and everywhere within about a minute.
- **Faster pages from the student's own browser:** the home page, drawers and bundles are saved in the browser (per build, at most 600 KB) and shown straight away on the next visit while fresh data loads.
- **Recommended books link to legal places to get them:** "Borrow free" (Open Library), "Look inside" (Google Books) and "Buy" (Amazon.in), searched by the book's name and author without edition or file noise. A link an admin added comes first. No pirated downloads are linked.
- One-line summaries for 11 more course codes that are live but not on the Winter list (migration `20261109000400_more_course_descriptions`).

### Changed
- The server remembers the catalogue, offers and bundles between requests and shares one read among requests that arrive together, so a busy page no longer makes dozens of database calls (warm search: about 10 s → 15 ms).

### Fixed
- A unit's free preview could fail ("Notes" in Analog Electronics) when files in one unit carried different unit ranks: the course page and the preview check now list files in the same order.

## [0.33.0] — 2026-11-09

### Added
- **A one-line syllabus summary for every course** on the Winter 2026-27 list (all 173 codes), e.g. Operating Systems: "Processes, scheduling, synchronisation, deadlocks, memory and files." Cards, bundle pages and course pages show it whenever a course has no description of its own; an admin's own description always wins. Migration `20261109000300_course_descriptions` writes these lines into courses whose description is still empty (so they can be edited per course in Admin); it never overwrites one.
- Course cards show that line under the title (two lines at most).

### Changed
- **Bundle cards, redesigned for phones first:** course count and the offer as a pill, the title, what's inside ("DSA · DBMS · Maths III · OS"), files and pages with the offer's end date, then a clear price row: the price, the old price struck through, "Save 42%", "**₹54 a course** · about ₹94 alone", and a full-width "See what's inside" button. On wide screens the same card lays out side by side.
- **Bundle page on phones:** smaller, balanced title that never starts a line with "·", room for the ribbon, the offer as a banner across the top of the price box, "₹54 a course" under the price, and each course's one-line summary in "In this bundle".

### Fixed
- **A bundle is always the cheaper way to buy**, also per course: a drawer pack costs at most 85% of its courses one by one, and each course in it costs less than the cheapest course bought alone (two ₹79 courses: ₹129, not ₹149). While single courses are on sale, a bundle stays about 15% under their sale prices (ending in 9) instead of matching them. A bundle's own price is untouched when no course sale runs.

## [0.32.1] — 2026-11-09

### Fixed
- **Pack building fits Cloudflare's limits.** Every drawer is now worked out from one read of courses and files (it was three reads per drawer, about 240 database calls, over the Workers free plan's 50-call limit). The hourly sync uses the same path.
- **A course page shows your own drawer's pack**, never another branch's. Your drawer comes from your college email, or the drawer you last opened; bundles made by hand still show for everyone.
- **Search lists a drawer pack only when you name its batch or branch** ("2025 bce pack"), instead of two dozen look-alike packs for "pack" or "diwali".
- A pack's "Drawer 2025" link goes back to its own branch's drawer.
- **Offer prices end in 9** like every other price: the percentage off, then down to the nearest ₹…9 (₹279 at 20% off is ₹219, ₹79 is ₹59), so the saving is never less than promised. The admin preview uses the same rule.
- Admin on phones: the pack price list is a row of small tiles that wraps (it ran off the screen), the name presets no longer break mid-word, and the drawer table scrolls sideways inside its box.
- "till 14 Nov" never splits across lines. Checked in light and dark themes on desktop and phone.

## [0.32.0] — 2026-11-09

### Added
- **Drawer packs (Admin → Courses → Bundles → Drawer packs).** One bundle for every batch and programme with all the live courses that drawer shows, built from the Winter 2026-27 course list. Shared courses (Probability, Linux, OOP with C++ …) land in every drawer that takes them. One click builds them all; **Preview** shows every drawer first: its courses, the price one by one, the pack price and the saving.
- **Pack prices:** 2 courses ₹149 · 3 ₹199 · 4 ₹279 · **5 ₹349** · 6 ₹399 · 7 ₹449 · 8 ₹499 · 9 ₹549 · 10 ₹599 (and ₹50 more per extra course). Round "ends in 9" prices that get cheaper per course as the pack grows. A pack is always clearly under its courses bought one by one; odd prices fall back to about a quarter off, ending in 9.
- **Name for the season:** "Diwali pack · 2025 BCE". Build again later with "Semester pack" and every pack is renamed; links (`/b/pack-2025-bce`) stay the same.
- **Kept in step every hour** (optional): a course going live joins its drawers' packs, one that leaves is dropped and the price follows the ladder; a drawer that falls below two courses takes its pack off sale.
- **Make it a normal bundle:** freezes a pack as it is; the builder then leaves that drawer alone. A drawer that already has a bundle you made for it alone gets no pack beside it.

### Changed
- In a drawer the fullest bundle comes first, so the drawer pack leads.
- Drawer packs fold away in the admin bundle list behind "Show N drawer packs".

### Database
- `20261109000200_drawer_packs`: `bundles.auto_drawer` ("2025:bce", one pack per drawer). Added to `apply-all.sql`.

## [0.31.0] — 2026-11-09

### Added
- **Offers (Admin → Courses → Offers).** A sale such as a Diwali offer: a name students see, a percentage off (1–90%), a start and an end. It covers everything on sale, or any mix of chosen courses, chosen bundles and batches/programmes ("2025, every programme" or "2024 BCE" is one tap). Cards, course pages, bundles and search show the offer price with the old price struck through and "Diwali offer · 20% off · till 14 Nov". Checkout charges exactly that price, worked out on the server.
- Offers never edit stored prices, so when one ends (or is ended early, switched off or deleted) the normal prices come back by themselves. When two offers cover the same course the bigger saving wins; offers never add up. During a sale a bundle never costs more than its courses bought one by one. "Run again" copies an old offer with fresh dates.

### Changed
- **Bundles are no longer kept to one batch.** One course is often taken by several years and programmes, so a bundle can hold courses filed under any batch. Where it shows is its own setting: **Automatic** (every drawer that shows two or more of its courses) or **Choose batches & programmes**. The course picker filters by the drawers a course shows in, not only the batch it was filed under.
- The catalogue shows the bundles for the open drawer (batch and programme), not every bundle of the batch.
- A live bundle that no drawer would show is refused with a clear message. Older one-batch bundles keep showing where they did.

### Database
- `20261109000100_flexible_bundles_and_offers`: `bundles.offered_to` (jsonb list of drawers) and the `offers` table (server-only, RLS on). Added to `apply-all.sql`; CI applies it on the next push.

## [0.30.0] — 2026-11-09

### Changed
- **One heading style on every page.** Page titles now share one component (`PageTitle`): the same display face, size and tracking, and the full stop in teal, as on "Terms." and "Account.". Now also on Your shelf, Ask us anything, every tool, Admin, the 404 page, the error screen, checkout and unsubscribe. Headings ending in "?" or "…" keep their own mark. Course and bundle names stay as they are.
- **One label style above titles** (`Eyebrow`): "Updated 06 Nov 2026", "Borrower card", "Help & suggestions", "404 · Not in the catalogue" and the shelf greeting now look like the home page's section labels ("The catalogue", "The toolbox").
- `/tools` opens the toolbox on the home page instead of the 404 page.

## [0.29.0] — 2026-11-09

### Added
- **Open tabs survive a deploy.** Each release replaces the site's code files, and a tab opened before it used to break on its next screen ("Failed to fetch dynamically imported module"). Now a missing code file reloads the page once, quietly, onto the new release, and every tab checks `/version.json` when it comes back into view (and every 5 minutes): when a newer release is live it switches over on the next move between screens, never in the middle of a form or a payment. Tested by rebuilding the site under an open tab.
- `/version.json` is written by each build (the GitHub commit id in CI) and served with `no-store`.

### Changed
- **Students see admin changes when they come back to the tab**: data older than 30 seconds is fetched again on focus (prices, new courses, files, bundles). Admin changes already refresh every admin list and the public pages at once; other server instances follow within 20 seconds.
- Course previews are cached for an hour instead of a day, so a re-made preview shows the same day.

## [0.28.0] — 2026-11-09

### Added
- **Timetable maker: find your course.** Course name and course code are search boxes over this term's course list (and the catalogue). Picking one fills both; typing a name or code that matches exactly one course fills the other. "Other: my course isn't listed" is pinned at the bottom of every list; choosing it lets you add just a name, just a code, or both, with nothing filled in for you. Saved courses that aren't on the list open as "Other", so nothing gets rewritten. All-caps titles from the list are shown in normal case.
- **Deploys copy every Worker secret from GitHub to Cloudflare** in one step (`wrangler secret bulk`): Supabase, Razorpay, viewer/device/tile secrets, converter, admin emails, email settings and the app URL, whichever are set as GitHub secrets or variables. Values are trimmed of stray spaces and line breaks.

### Changed
- The site is always built with the same Razorpay key ID as the server (RAZORPAY_KEY_ID); an old VITE_RAZORPAY_KEY_ID can no longer cause a mismatch or stop a deploy. Razorpay's pair is still checked with Razorpay before anything is copied.
- **Only live notes are shown to students.** A course taken off sale (draft or archived) leaves the shelf as well as the catalogue, search and course pages, and comes back as soon as it is live again.

## [0.27.0] — 2026-11-09

### Added
- **Small offline cache** (`public/sw.js`): keeps the page shell and the site's own code (about 0.7 MB, at most 40 files) so repeat visits open instantly and a dropped connection still shows the site. Pages are always fetched fresh first; notes, account data and /api are never stored. Off in demo builds.
- `/sw.js` is served with `no-cache` so a new release is picked up at once; built files stay cached for a year (they carry a content hash).

### Fixed
- **No red lines in the console during normal use.** Session states that are part of everyday use (not signed in yet, device not registered, two devices already, signed in elsewhere, not bought yet) now come back to the site as 200 with the real status in a header; the site handles them exactly as before. Other callers still get real HTTP codes.
- Razorpay checkout: the security policy now allows its images (cdn.razorpay.com) and API calls (api.razorpay.com), which it needs inside the payment window.
- Contribute: if your account or uploads can't be loaded, you see what happened and a "Try again" button instead of an endless placeholder.

### Security
- Every JSON request is capped at 512 KB before it is parsed (413 otherwise). This also covers the open advisory for zod 3 (memory use on oversized collections) until the move to zod 4.
- Wording: dashes and stiff phrasing removed from the few places students and admins read them.

## [0.26.0] — 2026-11-09

### Fixed
- **A phone or laptop that was already signed in is recognised again.** A device used to be known only by its device cookie, so anything that lost it (cleared site data, a new browser profile, the move from scholarstack.vercel.app to the workers.dev address) looked like a third device and was locked out for three days. Now, when the account is full and one of its devices is the same kind (e.g. "Chrome on Android") and hasn't been used for a day, that record is retired and this device takes its place straight away. The kind is read from the browser's own User-Agent, not from what the page sends.
- The device cookie is SameSite=Lax (was Strict), so opening the site from a mail or chat link keeps the device known.
- Retiring a device on Supabase dates it a second in the past, so the database's own two-device check never counts it.

### Changed
- **"Two devices already" sheet:** says plainly when this device can sign in ("You can sign in here from 11 Nov, 9:41 PM"), offers "Sign this one out" only where it can work, has a "Try again" button, and explains that the same device comes back by itself after a day.
- Clearer wording when a sign-in was closed on this browser.
- The timetable browser test has its own demo admin, so the suite no longer trips the two-device limit (all 65 browser tests pass).

## [0.25.0] — 2026-11-07

### Added
- **Swipe hints on phones.** Wherever a swipe works, a small hint says so the first few visits (closable): between the four main tabs, between branches in the catalogue, to the next course in a drawer, and between admin screens. The reader already says "swipe to turn the page".

### Changed
- **CGPA calculator on phones:** each subject is a tidy card; the grade picker is one row of seven equal keys (S–F) with their points under each letter, so it never wraps; credits sit beside their label. The section tabs (This semester / Overall CGPA / What I need next) are equal segments on phones instead of a ragged wrap (all tools share this).
- **Keep-alive:** the GitHub check now runs twice a day and makes a real database query through Supabase's REST API (not only a health ping), on top of the Worker's own hourly database work.

### Checked
- Razorpay Standard Checkout was already complete (create order `POST /api/orders`, verify `POST /api/orders/verify` with HMAC-SHA256 of `order_id|payment_id`, webhook, cancel and failure handling). The new test keys were verified against Razorpay: an order was created, a correct signature was accepted and a wrong one refused.

## [0.24.0] — 2026-11-07

### Added
- **One course, many batches and branches.** The notes in R2 are one course; who reads them is now worked out per drawer. A course is shown to every batch and programme that takes its code in the Winter 2026-27 course list (e.g. CSE3003 Operating Systems → 2024 BCE and 2025 BCY), plus where it was filed. Each drawer shows it as that batch's course, with one card per subject even if two folders share a code.
- **Shown to** (course → Details): every batch and branch the course reaches, and why (course list, filed, or chosen by you). "Choose batches & branches" picks them by hand; "Follow the course list" goes back. Changing who sees a course never takes it off sale.
- **Courses → Course list:** the term's list programme by programme and batch by batch, with which listed courses have notes and their status; click one to open it.
- **All courses** lists where each course is shown, and the year and branch filters match any of those drawers.
- **Emails:** select all, untick the ones to keep, delete the rest in one go.
- Migration `20261107000200_course_offered_to` (adds `courses.offered_to`).

### Changed
- **Marker lines and highlights draw on every line they cover**, on phones too: the hero words ("stacked.", "drawer.") now use the same per-line stroke as highlighted phrases, and a highlight draws as soon as any part of it is on screen (before, a phrase that wrapped could stay blank).
- **Margin doodles are calmer:** each is written in at a pen's pace, stays longer and fades on its own rhythm, never in step with the others.
- **Inbox is as smooth as the other sections:** lists stay on screen while switching filters, and Questions and Uploads load each other ahead of time.

## [0.23.0] — 2026-11-07

### Changed
- **Reader watermark: clear to read, still in every screenshot.** A few faint diagonal lines of the reader's name, email and the time spread across each page (instead of a dense grid), plus a solid band above and below the page with the same identity and "sharing revokes access". The bands sit outside the notes, so they never cover writing, and can't be cropped off without cutting the page.
- **Storage → Clean-up covers R2 and the database.** One list of everything that can go, each tagged R2, Database or both: courses not on sale (draft or archived: their records, notes and pages), files whose note is gone from storage, pages of deleted files, unused files in course folders, upload and help-desk leftovers, and unpaid checkouts. Each kind opens to show every item (course names, not storage keys) and deletes one item or all; everything is checked again at the moment of deleting. Live courses and courses anyone bought are never removed.
- **Folders stay inside your notes.** The folder view starts and stays in drive-imports/ ("All notes"); the rest of the bucket (pages, uploads, backups) is looked after from Clean-up.
- **Tab badges clear when opened.** A tab shows what is new since you last opened it; opening it clears the badge (and its section's), and it comes back only when more arrives. Today still lists everything waiting. Folders and Page jobs no longer double-count the same files.
- **Uploads name the file at fault.** On Contribute, each file that is too big, the wrong type, or one of the largest pushing the total over the limit is marked on its own row, with a size meter; ZIPs show their largest folders and mark oversized files inside. In Admin → Folders, files over 40 MB or of the wrong type are listed by name with the reason, and the rest upload in batches the server accepts.
- **Contribute page:** the side column follows the form instead of leaving a blank stretch; the earnings slider shows the whole sum (sales → payment fee → your 30%).
- **Key words marked the same way everywhere.** The underlined key words in notes (site and admin) now use the hand-drawn marker line from the hero, which wraps line by line on phones.

## [0.22.0] — 2026-11-06

### Fixed
- **Admin no longer loses storage after a change.** Every admin change threw away the server's listing of storage, so the next screen walked tens of thousands of page images in R2 again; while pages were being made, every progress ping from the page maker did the same. That ran the Worker out of time, and the screen switched to "Storage didn't load" until it recovered. Now the page-image count keeps answering while a fresh one is read in the background (it only feeds sizes; deletes and moves still count fresh before acting), progress pings leave the listing alone, and notes are still re-read straight after a change.
- **A failed refresh no longer wipes the screen.** If a refresh fails for a moment, the admin keeps showing what it had, with one line ("Couldn't refresh part of this screen") that retries by itself after a few seconds. Requests also retry three times over ~5 s before giving up.
- **Full-screen reader no longer flickers.** The page was fitted to the scrolling area, so a scrollbar appearing on a slightly zoomed page shrank the fit, which removed the scrollbar, which grew the fit again, and so on. It is now fitted to a box that never scrolls, with the scrollbar's room kept. At 100% the whole page shows between the top and the toolbar (no 12 px overflow, no scrollbar), the gesture hint fades after 4 s, and on phones the toolbar stays on one row.
- **Zoom works properly.** + and − move between round sizes (110%, 125%, 150%…), keys + − 0 work outside full screen too, and a zoomed page outside full screen scrolls sideways so its left edge is always reachable.

- **A course you publish always shows to students.** The catalogue only lists a live course in the semesters its batch is studying now (2023 → 7–8), but since nobody picks a semester any more, new courses could be saved with semester 1 and stay invisible even while "Live". Every new course is now filed under its batch's current semesters, and changing a course's batch year moves its semester with it.
- **Contribute: a file turned away for its type no longer blocks sending.** Picking new files drops the rejected one, so students don't have to find it and remove it first.

### Added
- **Uploads: filing is guided.** Each upload in progress says what to do now and what happens next. Filing is three numbered steps: (1) the course, from a dropdown grouped by batch year with the guessed course marked "suggested" and "＋ Make a new course" at the end (with a list of what's still missing before it can be made); (2) the module, from a dropdown of the course's modules with "＋ New module…", a naming hint and a preview of how students will see it ("Unit 3 · Normalisation"); (3) where each file goes, folded away for big uploads. Before you press File, a short list says exactly what will happen.
- **Folders: clearer "New folder".** It works from the top of storage too (it goes into the notes area), its label says what kind of folder you're making at that level (batch, subject, module), and the top level explains why files go inside a batch folder.
- **Folders: any folder can become a course, or join one.** Any folder of notes inside the import folder can be made a course (not only ones two levels down), with programmes pre-ticked from the official course list. Folders that aren't a course show "Make course" and "Add to course" right on their row. "Add to a course" moves the notes into a unit of any course (search by name, code or year) and then adds them to that course and starts their pages, in one step. The server refuses a course inside another course's folder, or around one, so a file can never belong to two courses.
- **Courses: filters and bulk changes.** Filter by batch year and branch, plus "Ready to publish" and "Needs attention". Tick several courses (or a whole year) to publish the ready ones, take them off sale, archive them, or set one price. Year groups fold away. A course opens on the same tab after a refresh, and "Open its folder" jumps to it in Folders.
- **Inbox: clear a pile at once.** Questions and Uploads have a tick box on each item and "Tick all shown"; ticked questions can be closed, re-opened or deleted (with their attachments) in one go, and ticked uploads deleted.
- **Ready for the public:** `robots.txt` keeps admin, reading, checkout and accounts out of search engines; a web manifest lets students add the site to their home screen; link previews carry the site's address.

## [0.21.0] — 2026-11-04

### Changed
- **No more semester picker.** Admins used to have to choose a semester (1–10) for every imported course, every "make this folder a course," and every course edit — a step that rarely matched anything real and slowed the workflow down for nothing. That dropdown is gone from all three places; the server now works out a semester from the folder path when it can, and otherwise defaults it, so nothing blocks on it. Everywhere students see a course — the catalogue card's call number, the course page, the shelf spine — now shows the batch year and branch instead of "S{n}"; courses are organised by year and branch only.
- **BBA added**, from the official VIT Bhopal Winter Semester 2026-27 FFCS course list: Bachelor of Business Administration, with its 23 courses (Business Communication, Micro Economics, Human Resource Management, Digital Marketing, Customer Relationship Management, and the rest) mapped so imports land in the right programme automatically.
- **Folders and Page jobs now share one state engine.** The per-folder progress panel in Folders ("Pages for this folder") showed only ready/working/stuck/failed with a bare "Try again" button; the plain folder-tree row only ever said "Needs pages," "Ready" or "Couldn't make pages," even for a file that was actually paused, queued or mid-conversion. Both now show the exact same six states (working/queued/paused/stuck/failed/needs pages), the same colours and wording, and the same live progress bar as Page jobs — and the per-folder panel gained Start, Pause, Resume and Delete job on each file, matching Page jobs exactly instead of only "Try again."

### Noted for you
- The Winter 2026-27 course list also lists five programme codes we haven't seen before — BET, MEI, MIP, MIB, MSI — whose course content doesn't confirm an official full name on its own. Rather than guess at a name in front of your customer, these are left for you to add yourself (with the right name) in Admin → Courses → Years & branches, which needs no deploy.

## [0.20.0] — 2026-11-04

### Added
- **Page jobs: one screen for every file making pages, across every course.** Admin → Courses → Page jobs. Shows what's working, queued, paused, stuck or failed right now, with a live progress bar per file (same stage-by-stage progress the converter already reports — downloading, rendering, saving pages, verifying).
  - **Start** queues a waiting, failed or stuck file.
  - **Pause** pulls a queued file out of line before GitHub picks it up, and tells the system to ignore the result of one already running — nothing half-made gets published.
  - **Resume** lifts a pause and starts the file fresh; a late result from the paused run no longer matches and is thrown away.
  - **Delete job** cancels a job outright and puts the file back to "needs pages", with no half-made pages left behind.
  - Every action works on one file or on a bunch picked at once.
  - "Check storage for changes" re-reads every course folder first (moved, replaced or deleted files), so the board is never stale — the same storage check the publish checklist uses.

### Changed
- A file the admin pauses is skipped by every bulk "make pages" action until it's resumed, and says why in plain words.

### Fixed
- **UPI missing from the payment window.** NPCI switched off UPI Collect (typing a UPI ID) on 28 Feb 2026, and our payment window only listed UPI's Collect form, so Razorpay had nothing left to show under UPI. The window now hides Collect, as Razorpay asks, and shows UPI the way that works: a QR code to scan on a computer, and your UPI apps (GPay, PhonePe, Paytm…) on a phone.
- Razorpay's redirect for netbanking and wallets is allowed by the page's security rules.

## [0.19.3] — 2026-11-03

### Fixed
- **"Convert queued course files" failing every 10 minutes.** Two causes are handled:
  1. The workflow set a pnpm version and package.json sets one too; it now takes it from package.json like the other workflows.
  2. Missing repository secrets no longer fail the run (and email you every 10 minutes). The run lists exactly which secrets to add, in its summary and as a warning, and skips the rest.
- The admin's health line now says when files have waited more than half an hour for pages ("the page maker on GitHub isn't running"), so a stuck workflow shows up on Today, not only in email.

### Changed
- **Admin in fewer words.** Every section has one short line saying what it's for, and every screen's intro is one sentence. "Partners" is "Contributors" throughout Money.
- **Every admin section stays in step.** Any change you make (publish, file an upload, give access, delete files, answer a question) refreshes every admin list on screen and the public pages it affects, not only the badges.

## [0.19.2] — 2026-11-03

### Added
- **Every VIT Bhopal B.Tech programme**, so every student lands in their own drawer: CSE (Cyber Security and Digital Forensics) BCY, CSE (Health Informatics) BHI, CSE (Education Technology) BOE, ECE BEC, ECE (AI and Cybernetics) BAC, Mechanical BME, Mechanical (AI and Robotics) BMR and Aerospace BAS, next to the six already there. BAI and BCG take their official names (CSE (AI and Machine Learning), CSE (Gaming Technology)). New migration `20261103000200_vit_programmes.sql` adds only what's missing; codes and names can be corrected in Courses → Years & branches.
- **Students is now the admin's contact book (CRM).** One list of everyone who bought a course, shared notes or asked a question. Four totals on top (people, with a course now, shared notes, questions waiting), a "Who" filter (has a course / shared notes / asked a question), branch names next to codes, and each person opens to three equal columns: their courses (renew, end, block, unblock), their uploads with where each stands, and their questions, with links to Uploads and Queries. It reads the same lists those screens use, so everything stays in step.

### Changed
- **Shelf:** every book is the same size and stands straight in one even row, the "Add from catalogue" slot too.
- **Contribute, after uploading:** what you've uploaded sits inside the upload card, so the two columns stay even, instead of a lone card at the bottom.
- The Students filters sit in an even grid.

## [0.19.1] — 2026-11-03

### Changed
- **A student sees only their own programme.** The code in their college email ("BCE" in vraj.23bce11796) is matched against the programme codes set in the admin (Years & branches). When it matches, the branch tabs and branch swipes are gone and the drawer is theirs; the batch drawers stay so they can look at other years. Anyone we can't place (signed out, an admin's Gmail, a code not set up yet) gets the branch tabs as before.
- The programme's tagline and description above the cards are gone. Above the search box: "Notes you need not here? Search for them."
- **Course page:** the card's details sit in a small card at the top (call no., batch, branch, files, pages, formats, title). Below, **Modules** on the left and **Peek inside** on the right as a grid of every unit's free page. The price, what you get and the buy button are one wide bar across the page at the end, with the bundle offer under it. The price stamp no longer tilts.
- **Light by default.** The site opens light whatever the phone or laptop is set to; once a visitor picks dark it stays dark for them on that device (and light again if they switch back).
- **Contribute page is even:** the upload card and the rules/ZIP guide sit side by side at the same height, and the questions run full width in two columns underneath.

### Checked
- Every admin section and every course tab (Today, Courses, Folders and its filters, Bundles, Years & branches, Students, Earnings, Contributors, Queries, Uploads, Features & email, Clean-up, Problems) loads with no errors, failed requests or console errors. All 66 browser tests pass, including a new one for the student's own drawer.

## [0.19.0] — 2026-11-03

### Added
- **Your drawer opens first.** A signed-in student's college email says their batch and programme ("vraj.23bce11796@vitbhopal.ac.in" is the 2023 batch, BCE), so the catalogue opens on their drawer, with a line saying so and a "Back to yours" link after browsing others. If their programme has no drawer yet, the default one shows and they're pointed to search. Signed-out visitors still pick from the branch tabs.
- **Sign in with the code from the email.** After "Email me a sign-in link", the page takes the code from the email too, so a student who opens it in the Gmail app (another browser) can still sign in. A link opened in the wrong browser now says to type the code instead.
- **Email health on Today.** The admin's health line checks Brevo too and says plainly what's wrong (a blocked address, a bad key, no key).

### Fixed
- **Why emails didn't arrive:** Brevo's "Authorized IPs" setting is on, so it refuses the website's requests (Cloudflare and Supabase send from changing addresses). This has to be switched off in Brevo; see LAUNCH_GUIDE "If emails stop arriving". The site now reports that error in plain words instead of failing silently.
- **Phones (seen on a Samsung A55):** swiping inside something that scrolls sideways (the page previews, a wide table) only scrolls it; it never throws you to the next course or section.
- **The phone tab bar is easy to see:** deep blue with white labels, the current tab in a light-blue pill, a little taller, clear of the phone's gesture area. It reads the same in light, dark and forced-dark browsers.

### Changed
- BCE is **B.Tech Computer Science and Engineering** (B.Tech CSE). New migration `20261103000100_cse_name.sql`.
- **Straight, aligned cards:** the stacked cards in the home hero, the contributor statement, the step stamps, the sign-in card, the shelf's add card and the status stamps no longer tilt.
- **Contributor, not partner:** "Become a contributor", "Contributor statement", "How contributors are paid", "Contributor of the year". The menu says "Contribute & earn" and the phone tab "Contribute".
- The small lines above the hero titles ("The semester catalogue for @vitbhopal.ac.in", "Partner programme · for VIT Bhopal students") are gone; the college email is explained where you sign in.
- **Course page, what matters first:** title, description, the key facts (call no., batch, branch, files, pages, formats) and, on phones, the price button in one compact card; then Peek inside and Modules, with the same spacing between every section. "What's in the card" is now "Modules".
- Tighter, even spacing on the Contribute page and before the catalogue.

## [0.18.6] — 2026-11-01

### Changed — look
- **Background drawings back to how they first were:** faint ink (white at 20% on blue, navy at 14% on paper), a thinner line, and a slow cycle of 22–30 s per mark. Each is drawn in, left on the page most of the time, then rubbed out, so only one or two change at once. The paper plane's dotted trail is softer.
- **Toolbox cards read like catalogue cards:** a call number (T-01, T-02…) instead of the "Free · no sign-in" badge, and "Open CGPA calculator" with the name as written (no more "cgpa"). "Coming soon" is plain text.
- **Bundles say it plainly:** "Bundle of 3 courses" and "You save ₹78 (28%)" as text, not badges with icons. Stray "→" arrows were removed from text links.

### Fixed — accepting an upload
- **A whole-subject ZIP is filed unit by unit.** Its Syllabus, Unit 1…, Unit 2… and PYQs folders become the course's units as they are, instead of all landing inside one unit folder (which made "Unit 2 › Unit 1 › file"). No unit has to be typed; loose files at the top go to "Notes". A single file or a partial ZIP still asks for a unit.
- A ZIP wrapped in one subject folder with a loose file beside the units is still recognised as a whole subject, on the student's check and the admin's.
- When filing, each file's unit list includes the units the ZIP brings, so any file can be moved between them.
- **The reward starts from the rule students were given:** a whole subject in the right layout starts on the 30% royalty; anything smaller starts on a one-off payment. The step says which applies and why.

## [0.18.5] — 2026-11-01

### Fixed
- **Admin 503s on Folders and Today.** Every storage screen walked the whole bucket, including tens of thousands of page images, twice per request. With several admin tabs refreshing, the Worker ran out of memory and unrelated calls (Today) failed with 503. Now the notes are listed folder by folder (skipping the page, upload and help-desk areas), page images are only counted per file, and one listing is shared for a minute. Any admin change and every finished conversion clears it. Deletes and moves always look again first. Today reads the overview once instead of twice.
- Sideways swipes never trigger the browser's back or forward gesture.

### Changed — publishing, one step at a time
- **Nothing goes live from the course list.** "Check & publish" opens the course's checklist (the fifth tab, after Files & pages, Free preview, Details and Books):
  1. Storage matches the course: every file in the folder is on the course; none changed or gone.
  2. Every file is a real document.
  3. Every page of every visible file is made and saved, with a matching page list.
  4. Title, price and at least one readable file.
- Each step opens only when the one above is done and carries the one button that moves it on: Pick up changes, Open the folder, Make pages for N files, Open details.
- Under the steps, every file students would see is listed with its state, pages saved out of its total, and what's wrong. Each file has its own Make pages or Hide.
- Hidden files, ZIPs and system files are listed as left out, never blocking.
- The server runs the same checklist when a course is published, so a course can't go live half-made by any route. The refusal names the step and up to three files.

### Added — unused storage by folder
- **Folders has Everything · Not used · Not on sale.** "Not used" shows only files no course points at; "Not on sale" adds hidden files and files of draft or archived courses. Folders keep their structure and show only those files.
- "Delete all N…" deletes everything shown in the folder you're in, after the usual preview and DELETE. Files in folders that aren't a course yet are called out, in case they're new notes.
- Tick several files or folders, or tick everything in a folder, and delete them together.
- "Storage" at the start of the path opens the whole bucket, so loose files outside the import folder can be seen and deleted too.
- Clean-up links to these views.

### Changed — phones
- **Branches swipe.** Swiping across the drawer (cards, title or branch tabs) moves to the next or previous branch, and the cards slide like the sections do. Past the last branch the swipe goes on to Shelf, and before the first it does nothing.
- **Admin tab rows swipe the section**, as on YouTube: a swipe on the section or view tabs changes the section, and the row follows.
- Anything that scrolls sideways (a wide table) scrolls first; the swipe takes over once it reaches its end.

## [0.18.4] — 2026-11-01

### Changed — phones
- **Swiping like Instagram.** Between Catalogue, Shelf, Earn and Toolbox the page now follows your finger all the way: a quarter of the screen (or a quick flick) carries it off and the next section slides in from that side; less, and it springs back. At the first or last section it only gives a little.
- **Course to course.** On a course page, swipe left or right for the next or previous course in the same drawer.
- **Admin** swipes between its sections the same way.
- **Rows that move sideways keep their own swipe:** the branch tabs, the batch drawers, the admin tab rows, tables and any sideways list never switch section.

### Changed
- **Nothing moves under the pointer.** Course cards, bundle cards, shelf books, batch drawers and branch tabs no longer lift, tilt, grow or jump on hover; only their colour, edge or shadow answers. Cards in a row are all the same height.
- Card counts read "14 files · 212 pages" (no capitals).

## [0.18.3] — 2026-11-01

### Changed
- **Margin drawings back to the light ink**, but quicker: each is drawn in about a second, stays about 2.5 s, rubs out in under a second, and a new one starts every second or so.

### Fixed
- **Live QA (`pnpm ops qa`) reads the real setup correctly**: it adds its test admin to the database admin list for the run (and removes it), checks the drawer of the course's own batch, accepts "already paid" for a repeated payment webhook, and doesn't flag files already retired as missing. Run against the live database with this version: 78 of 79 checks pass; the last needs a valid `SUPABASE_ACCESS_TOKEN`.

## [0.18.2] — 2026-11-01

### Fixed
- **"Could not embed because more than one relationship was found for 'course_files' and 'course_units'."** The free-preview choice (0.17.0) added a second link between files and units, so the database could no longer tell which link a file's unit meant. Every query that reads files with their unit (catalogue, search, course pages, the reader, admin) now names the link. Checked against the live database.

## [0.18.1] — 2026-11-01

### Fixed — GitHub Actions
- **Deploys no longer stop on an expired Supabase access token.** The deploy tries the token first; if it is missing or rejected, it applies the same safe `supabase/apply-all.sql` with the database password (`SUPABASE_DB_PASSWORD` secret) over the session pooler, then continues. It stops before deploying only if neither works, so the site never runs ahead of its database.
- **The page converter no longer fails on a missing or local callback address**: it reports to `SITE_URL/api/internal/conversion` unless `CONVERTER_CALLBACK_URL` is set to a live https address.
- **Nightly backup** runs with just the database password too (no separate `SUPABASE_DB_URL` needed).
- `pnpm github:secrets` now also sends `SUPABASE_DB_PASSWORD` and `SUPABASE_POOLER_HOST`.

### Changed
- **Margin drawings you can actually see**: brighter, slightly bolder strokes; one starts every couple of seconds, each drawn in about 2 s, left for about 6 s, then rubbed out; placed only in open space (never over the headline, buttons or cards), with their own set on phones. The handwritten notes ("imp!!", "Σ notes = less panic"…) and their font are gone: one fewer download.
- **Today and the admin counts follow the work**: refreshed after every change, every 20 seconds, and when you come back to the tab. Problems now count until you clear them (not "the last day"), so a number only disappears when the work is done.
- Two lines of copy made plainer (admin sign-in, how partners are paid).

## [0.18.0] — 2026-10-31

### Changed — uploads
- **One file per upload**: either a ZIP of a whole subject, or a single PDF, PowerPoint or Word file (up to 60 MB). Picking another file replaces the first, so every upload is one thing to review and storage stays small. Anything else is turned away with what to send instead.
- **The ZIP layout is checked the moment it is picked.** Packed as a whole subject (a `Syllabus` folder, one folder per unit or module, `PYQs` optional) it says so and that it earns **30% of every sale**; otherwise it lists exactly what to add. The admin sees the same check on the upload ("whole subject, 5 units"). A ZIP that is damaged or has nothing usable inside is refused at once.

### Admin: one place for each job
- **Checked view by view, nothing doubled or idle.** Earnings pays people (royalties, cash rewards, payments made); Partners shows the people (uploads, earned, paid, owed) and the year's top partners with their perks. The course page's **Pick up changes** now works like Folders (only what differs is touched) and links to its folder. The bulk import lost its "Sync imported files" button, which re-checked every file of every course; Pick up changes does that job for just the folder you are in.
- **Removed what did nothing:** ten admin endpoints the site never called (old full-check, copy-to-folder, publish and folder-sync shortcuts, and a sync that only refused), their code, an unused reader message, unused icons, animations and styles. Unused code is now flagged by the type checker, so it can't build up again.
- **Make pages** and **Full check** are gone; everything they did is in **Folders**: **Pick up changes** compares the folder with storage and touches only what differs (new, changed or missing files, nothing re-made), **Make pages here** works at any level including all courses, and **Pages** shows every file's progress, stuck or failed ones with **Try again**. Today's "files students can't open" opens that list. The service health line (storage, database, page maker, payments) is now on Today.
- **Give access** is now a button in **Students** (pick the course, paste the emails). Students also gained bulk changes (choose a course, tick students, then renew, end, block or unblock with one reason) and **No end date** on renew.
- **Folders, like a drive**: drag files or folders onto a folder (or a step of the path) to move them; rename, new folder, upload and delete as before. A new file uploaded or picked up in a live course no longer takes it (or its bundles) off sale: students see it once its pages are made.
- Old links (`?section=sync`, `audit`, `access`) open the new places.

### Phones
- **Swipe between Catalogue, Shelf, Earn and Toolbox**, and **between admin sections**, like a phone app: the page follows your finger and the next one slides in. Never on a course, a tool or the reader, where a swipe turns the page.
- Admin tabs are one row that scrolls sideways and keeps the chosen one in view; branch tabs in the catalogue too.
- **The reader opens with the whole page in view** (fit to screen), on phones and computers; zoom still goes in from there.
- Margin doodles on phones as on computers; the partner steps are joined by a line down the side.

### Changed
- Tool pages and toolbox cards lost the "TOOL · 03 · FREE · SAVED ON THIS DEVICE" labels: one plain line says it is free, needs no sign-in, and keeps your data on the device.

### One look everywhere
- **One text family.** Labels, codes and figures now use the body font (with even-width digits) instead of a separate typewriter font; only real code (the ZIP layout) is monospaced. One fewer web font to download.
- **No shouting.** All-caps labels ("IN REVIEW", "CALL NO.", "PARTNER STATEMENT", "OVERALL CGPA"…) are in sentence case, status pills read "Live", "Draft". Round rubber stamps keep their capitals.
- Admin money figures fill the grid on phones (no empty cell); the admin tab row fades at the edges where it scrolls.

### Page converter (GitHub Actions)
- Converts **three files at a time** and up to **24 per run**; installs LibreOffice only when Word or PowerPoint files are waiting (PDFs need seconds of setup instead of about a minute). A run now has 20 minutes.

## [0.17.0] — 2026-10-31

### Changed — partner rules
- **Royalty is 30%** (was 50%) of what each sale brings in after the payment fee, everywhere: Earn page, rate card, Terms, the admin statement and the database default.
- **Courses given free by an admin never count** toward royalties or the partner bonus.
- **Uploads accept .pdf, .ppt/.pptx, .doc/.docx and .zip.** A whole subject can come as one ZIP (Syllabus, Unit 1…, PYQs); the Earn page shows the layout.
- **Ended or blocked courses stay on the shelf for 48 hours** with the date they leave and the admin's reason, then disappear. A bundle that ends sends one email naming the bundle, not one per course.

### Admin, redesigned
- **Counts on sections and views** (Courses, Make pages, Uploads, Questions, Emails, Problems, Rewards) come from the server and clear the moment the work is done.
- **All courses**: slim rows with price, live/draft/archived, Publish/Unpublish and Open; filters with counts; drafts first.
- **Course workspace** (Open): *Files & pages*: every file by unit with its page status, a progress bar, "stuck" after 30 minutes, Make pages per file, unit or course, Hide/Show, Pick up changes from storage. *Free preview*: choose which file and which pages (1–5) each unit shows; students see exactly those pages, still protected. *Details*: year and branch dropdowns, semester, code, title, description; archive, bring back, delete; move the folder. *Books*: titles and links.
- **Folders** (like a drive): breadcrumbs and search across storage, New folder, Upload (with replace), Rename, Move, Delete, Make pages here with live progress and retry, Make this folder a course, or many at once.
- **Bundles**: search courses to add, Create as draft, Publish/Unpublish/Archive/Delete (delete only if nobody ordered it), bundle search.
- **Students**: everyone with a course, filter by year, branch, course and state (active, ended, blocked); renew, end, block or unblock with a reason that is emailed and shown on their shelf; bought/given and end dates. Give access stays alongside.
- **Money**: per course money in, payment fees, partners' share, profit (losses flagged), free access, and which partner uploads earn; bundles table (who bought, how much); top contributors can be given cash or a gift, once per year.
- **Emails & tools**: preview and delete a tool or an email draft; "Send to the rest (n)" for students not yet emailed (each student gets an email once). Ready replies in the help desk.
- **Clean-up by folder**: unused storage can be narrowed to one folder (e.g. one course) before deleting.
- **Timetable**: any colour with a colour picker, text stays readable.

### Fixed
- Uploading a new file into a live course (Folders › Upload) no longer takes the course and its bundles off sale; students see the file once its pages are made.

### Database
- New migrations, **not yet applied to the live database**: `20261031000100_partner_terms.sql` (30% default), `20261031000200_unit_previews.sql`, `20261031000300_access_notes.sql`, `20261031000400_partner_perks.sql`, `20261031000500_housekeeping.sql`.
- **Housekeeping** (daily at 03:00 UTC): trims audit log after 180 days, access logs and email counters after 60, problem reports after 90, and abandoned orders after 14, so the database doesn't grow for nothing.

## [0.16.0] — 2026-10-31

### Fixed
- **Notes stuck waiting for pages.** The page converter (GitHub Actions, every 10 minutes) could stall on a single job: any report the site refused, a queue file naming another address, or a secret pasted with a stray space or line break stopped the whole run before the queue moved, so the same job blocked everything behind it on every run. Now each job is tried at most once per run; one that hits an error moves to the back of the queue and is dropped after 3 runs (queue it again from Admin). A broken or deleted file is reported to Admin as failed and leaves the queue. Results always go to the trusted address in the repository secret. Secrets are trimmed. Reports to the site are retried on network errors; a wrong secret says so plainly. Each run now handles up to 12 files. The workflow stops with a clear message if `CONVERTER_CALLBACK_URL` is not your live https address.
- The site accepts a converter result for a file deleted while it waited (and removes any pages written for it) instead of answering "not found".
- **Phones: swiping in the reader.** A sideways flick on the page turns it (up and down still scroll, two fingers still zoom), and the new page's top comes into view. In full screen, a flick past the edge of the page (or any flick at normal zoom) turns the page.
- **Home page animation**, now clearly visible: margin doodles draw themselves in stroke by stroke, stay, then rub out along the same stroke, one at a time, with darker ink. Phones get their own doodles. One paper plane, redrawn as a single clear shape (it used to read as two).
- **Speed.** The public catalogue is read in one query instead of one per batch and branch (about 12 before), and file lists are read in parallel pages with no 1,000-row cut-off. Catalogue, drawers, search and bundle cards are reused for 20 seconds, and any admin change clears them at once, so edits show straight away.

### Added
- **Recommended books, managed by the admin** (Courses › Books): name, optional author and link per book; reorder, edit, remove. Students see exactly that list on the course page ("Get it on amazon.in ↗"). Titles found in the course folder can be added in one tap. Until a course has its own list, the found titles show as before. New table `course_books` (migration `20261028000100_course_books.sql`).
- **Batch year and branches as dropdowns** in the course editor and import: the year lists the four batches now studying (with "2nd year"-style labels) plus the next intake; branches open a tick list with a filter, Choose all and Done. Admin › Years only adds those years and shows each year's label.

### Changed
- **Partner programme.** The Earn page is now an invitation to become a partner: why partner, the three ways partners are paid, an earnings slider, and an example statement in real numbers (₹99, fee included).
- **Royalty basis.** The 50% royalty is now on what each sale brings in after the payment provider's fee (2% + GST on it, 2.36%), as in the Terms.
- **Partner of the year** bonus is 25% of their year's royalties, capped at ₹10,000. The old "everything again" bonus could cost more than the sale earned.

### Database
- Applied to the live database: `20261027000100_contribution_pipeline.sql`, `20261027000200_relocate_file.sql`, `20261028000100_course_books.sql`. Every table and function the code uses is there, and every table has row security on.

## [0.15.0] — 2026-10-26

### Added
- **Filing uploads, file by file.** In an upload's File step every file (and every file inside a ZIP) can go to its own unit, get a new name, or be left out (and put back), with the exact result shown before anything is written.
- **Restructure stored notes** (Admin › Storage › Files): tick files or folders and **Move to…** any unit of any course (or a new unit), or **Rename** a file (its type is kept) or a unit folder. A preview shows every old → new path first. Storage and the database change together, one file at a time: pages are kept (nothing is re-made), students keep reading, and a live course that loses its last readable file comes off sale. A course's own folder still moves with "Move or rename a course's folder". New database function `relocate_course_file` (migration `20261027000200_relocate_file.sql`).
- **Unused storage** (Admin › Storage › Clean-up), by kind, each with what it is, its size, the list, and a safe delete that re-checks first: pages of deleted files, leftovers in course folders, uploads with no record, originals of finished uploads, help-desk attachments with no question. Folders waiting to be imported are listed apart and never deleted from here.
- **Admin preview before publishing** for draft courses and bundles: a yellow bar, buying off, and **Preview** buttons in All courses and Bundles. (Tools already had it; emails have Preview and Send me a test.)
- **Earn** in the phone tab bar, and the tab bar for visitors who aren't signed in.

### Changed
- The Contribute page's rate card is plain, like every other card on the site (no tilted stamps or ruled paper), and shows at once on phones. The "paid to you" stamp no longer covers the amount.
- Storage wording is exact: files in no course are "not on the site" (not imported yet, or leftovers), not "unused".
- Admin error messages no longer name storage or database vendors.

### Security
- Uploads are read with a byte limit, so a request that lies about (or leaves out) its size can't make the server read more.
- ZIPs from students are unpacked one file at a time, at most 40 MB each, and unpacking stops the moment a file grows past what the archive declared.
- Catalogue search is rate-limited per network.
- Checked under the production content-security policy: timetable PDF, print and downloads work with no violations.

## [0.14.0] — 2026-10-26

### Added
- **Upload pipeline.** Every student upload moves through Check → Decide → File → Reward → Pages → Done, shown as a bar on its card with only the current step open.
  - **Check** runs on upload: file type, about how many pages, locked PDFs, fake Word/PowerPoint files, and a ZIP's contents (system files ignored; nested archives and `.txt` flagged). Older uploads can be checked on demand.
  - **File** turns the upload into our layout, `Course / Unit / file`, with an exact preview first. ZIPs are unpacked on the server (no library; capped at 300 files and 200 MB unpacked), nothing is overwritten, and pages start being made at once. The course is guessed from what the student typed (short forms like DBMS, OS, CN understood).
  - Filing into a **live** course keeps it on sale: new files appear to students when their pages are ready (changed or deleted files still pause sales, as before).
  - **Reward** defaults to a 50% royalty on the course it was filed into and sends the one "accepted" email; **Done** sends "Your notes are live in <course>" once.
  - Filters: To review, In progress, Done, Rejected, All. Today counts uploads waiting for any admin step.
- **Contributors** (Admin → Students): each contributor's uploads, acceptance rate, files and pages live, royalty sales, earned, paid and owed, most valuable first.
- Students see their notes' progress on the Contribute page: in review → accepted → in a course → live, with the course linked.
- **Timetable maker, rebuilt.**
  - **Download PDF**: a real one-page A4 PDF made in the browser (no library), branded, with code, name, room and lecturer.
  - **Print** now works: it prints exactly the PDF picture from a hidden frame, one page; notes still can't be printed.
  - **Add to calendar** (`.ics`, weekly repeats) and **Share link**: a friend can use it or add it as planned courses, offered and never applied silently.
  - **Now / Next** card, today's row and the current period highlighted, a **Day** view (the default on phones), a Room field, and course names suggested from the catalogue with a **Notes for this →** link to the matching course.
- Admins can use a tool before launching it ("Admin preview"); students still see "coming soon".
- Migration `20261027000100_contribution_pipeline.sql` (filed course, folder, keys, filed and completed times).

### Changed
- "Copy to a storage folder" on uploads is replaced by the File step (the API route stays for scripts).

## [0.13.0] — 2026-10-26

### Added
- **Today** is the first admin screen: only what needs you (questions, uploads, courses ready to publish, files students can't open, money owed to contributors, emails still going out, problems in the last day), each with one button to the right place. One server call (`GET /admin/today`); a part that fails shows "couldn't check" instead of breaking the screen. The tab badges use the same check.
- A calm page for crashes instead of a blank screen ("Something went wrong on this page. Nothing is lost."), with the details sent to Admin → Problems. After a new deploy, an open tab reloads itself once to pick up the new version.
- Emails to students when an admin blocks, restores or changes their access, and a fix for sending mail from the Cloudflare Worker (from your commits after 0.12.0).

### Changed
- Admin sections renamed in plain words: Today · Courses (All courses, Add courses, Make pages, Bundles, Years & branches) · Students (Access, Earnings) · Inbox (Questions, Uploads) · Emails · Storage (Files, Clean-up, Problems, Full check). Old links still work.
- No vendor names in the admin's text (storage, website, payments instead of R2, Supabase, Cloudflare).
- Changing a live course's price or details keeps it on sale (it used to unpublish the course and its bundles). Unpublish is its own button.
- Course cards: no storage paths, "N files · N pages", and Save price only appears when the price changed. The folder is shown in Edit.
- Make pages: a short intro, and one line when storage, website, page maker and payments all work (a card only for one that doesn't). The glossary starts closed.
- Clean-up: the database table list is folded away; unpaid checkouts have their own short section.
- Panel headings match their tab names; on phones the six sections show as two rows of three.
- Students and visitors only see calm, short error messages; admins keep the details (from your commits after 0.12.0).

## [0.12.0] — 2026-10-26

### Added
- **Sign-in check.** Before a link is sent, the address must be an exact @vitbhopal.ac.in address or on the admin list (any domain, Gmail too); admins get the link and an admin session. 5 refused addresses from one network in 24 hours block that network for 24 hours (`signin_strikes`, IP stored as a hash).
- **3 months of access per purchase.** Counted from the purchase day, whatever the course or branch. The course page shows "N days left · yours until <date>"; an email goes out when it ends. Replaces per-course term dates.
- **Give access by email before sign-up** (`pending_grants`): the course is on the student's shelf when they first sign in.
- **Emails per batch.** Every announcement shows sent and still-to-go, in total and per batch year.
- **Course update emails.** New readable files in a live course email that course's current students automatically (hourly). The composer can also target one course's students.
- **Cash rewards** owed and paid (Earnings → Cash rewards, "Mark paid"); students see "paid" or "we'll pay you by UPI soon".
- **Yearly top-contributor bonus**: the contributor with the most royalty earnings in the last 12 months gets the same amount again (`contributor_bonuses`, once per year).
- Course search in Earnings shows "₹X earned from <course>, N sales".
- One set of labels for the whole site (`shared/copy.ts`): "Earn from notes", "Upload your notes", "Help & suggestions" everywhere.
- Contribute page and Terms: royalties last until the course is replaced; the yearly bonus.
- Migrations `0500_access_window_pending_grants`, `0600_signin_guard`, `0700_rewards_bonus`.

### Removed
- Admins list view, term dates card, ending-soon reminder and end dates on the shelf.

## [0.11.0] — 2026-10-26

### Added
- **Who got each email.** Every announcement records each student it reached (`announcement_deliveries`). Admin → Email & tools shows "X of Y got it · the other Z by <date>", a list of everyone (sent when / waiting), and today's room: how many more can go out, and the plan for the next days. Sending goes to every opted-in student who hasn't had it, so students who opt in while it's going out are never skipped (the old cursor could miss them), and nobody gets it twice. A sent email can go again to new opt-ins only ("Send to N new students").
- **Room for personal emails.** 20 emails a day (EMAIL_RESERVE) are kept back from announcements for receipts, answers and reminders. The production limit is 300 a day (EMAIL_DAILY_LIMIT, Brevo's free plan).
- **Term names and reminders.** Admin → Students & money → Access → Term dates now takes a term name ("Sem 3 · Winter 2026", suggested from the semester and date). Students see it with the date on the course page and their shelf, the shelf warns "ends in N days" in the last two weeks, and a reminder email goes a week before access ends (once; again if you change the date).
- **Admins → from GitHub, live in a minute.** The site now reads the admin list from Supabase (cached for a minute) instead of a Worker secret, so changing admins needs no redeploy. Edit the `ADMIN_EMAILS` variable (or secret) in GitHub, then run **Actions → Update admins** (it also runs every 6 hours and on every deploy). Admin → Students & money → Admins shows the current list. Any address works, Gmail included; the sign-in page links to the admin sign-in for non-college admins. The Worker secret is only a fallback when the database list is empty.
- Migration `20261026000400_deliveries_admins_terms.sql`.

## [0.10.0] — 2026-10-26

### Changed
- **Admin in five places instead of twelve tabs:** Notes & courses (R2 → Website, Import, Courses, Bundles, Years & branches), Students & money (Access, Earnings & royalties), Inbox (Questions & suggestions, Uploaded notes), Email & tools, and Storage & health (Files & folders, Clean-up, Problems, Full audit). Counts show where something is waiting. Old links still open the right screen.
- **One line instead of boxes.** Explanations and notices are a single sentence with the key words underlined, for students and in Admin (syllabus note, upload limits, email set-up, empty states).
- **Shorter student pages.** Help and Contribute keep only what's needed; the help topics are a row of chips.
- **Email & tools** puts emails first and says how to announce a tool: press Launch (the email is written for you), or Write an email.

### Added
- **Storage & health → Files & folders.** Every notes file in R2 as a folder tree, each course folder labelled with its course, with sizes, unused files and records whose file is gone from R2. Deleting a folder or a file removes it **completely**: the R2 files, their reader pages, and their Supabase rows (files, page index, reading progress, empty units). A course left with nothing is deleted, or archived if students bought it so the sales history stays. A preview shows exactly what goes, and you type DELETE to confirm.
- **Notes & courses → Years & branches.** Add, hide or remove batch years; add, rename, retire or mark branches as common; move every course of one year (or of one branch in it) to another year in one step.
- **Suggestions.** Students can send a suggestion from the Help page; Admin → Inbox filters questions and suggestions.
- Migration `20261026000300_storage_tree_and_suggestions.sql` (`delete_course_files`, `move_batch_courses`, `batches.is_visible`, the suggestion topic).

## [0.9.0] — 2026-10-26

### Added
- **Earnings per course.** Admin → Earnings & royalties shows, for every course, how many paid orders included it, how many different students bought it, how many have it free, and what it earned. Bundle payments are split between their courses by price, so every rupee is counted once; disputed payments are left out. Totals for the whole site (earned, paid orders, paying students, owed to contributors). Migration `20261026000100_earnings_royalties.sql` (adds `orders.paid_at`, `course_royalties`, `royalty_payouts` and the server-only `sale_lines()`, `course_earnings()` and `paid_totals()` functions).
- **Royalties for contributors.** When a student's notes for a whole subject become a course, give them a royalty (50% by default, 1–90%) from the contribution review or from Earnings by their email. Only sales from that day count. Record each UPI payment; the site refuses to record more than is owed. Contributors see a "What your notes have earned" ledger on the Contribute page: sold, earned, paid and due per course.
- **Help desk.** A new `/help` page where signed-in students ask a question or report what's wrong, choosing a topic and attaching up to 3 screenshots (PNG/JPG/PDF, 5 MB each, checked by contents). Admin → Queries shows each conversation with the student, the page they came from and their screenshots; answers are emailed and the student can reply or close. Limits: 5 open and 5 new a day per student, 40 messages per conversation, rate limited. "Something not working? Tell us" links on tool pages and "Something wrong with these notes?" on course pages open it with the topic and page filled in. Migration `20261026000200_support_queries.sql`.
- **Syllabus notice.** Course pages tell buyers to compare the units with their current syllabus before buying, and the Terms have a "Syllabus changes" section: the university can revise syllabi and differences aren't grounds for a refund.
- **Contributor terms** in the Terms (rights you keep, what we may do, how rewards and the 50% royalty work, UPI payments, removal), linked from the upload form. Privacy and Contact updated for uploads and the help desk.

### Changed
- **Contribute page redesigned** around getting paid: a navy hero with an example royalty statement, a three-rate card (paid for what we use, paid by contribution for full papers or sets, 50% of every sale for a whole subject), how-it-works steps, the upload form as an accession slip, house rules and common questions. The home band and footer say "Earn from your notes".
- Shared building blocks instead of copies: one upload policy module (contributions and screenshots), one file-storing helper with rollback, one student-email sender, one multipart form reader and download response.

## [0.8.2] — 2026-10-25

### Fixed
- **Netbanking and wallets on phones.** Those payments open the bank's page in a popup that, on most phones and inside WhatsApp/Instagram browsers, can't report back, so payments stayed "created" and the student saw Try again. Razorpay now brings the student back to the site with the signed result (`/api/payments/razorpay/return`), which confirms it with Razorpay, grants the course and shows the receipt, or the bank's reason when it failed. Desktop popups work as before. Verified end to end with real Razorpay test payments.
- **No red errors in the console on normal use.** The first page after a sign-in registers the device straight away instead of getting a 409 first. The sign-in security check only loads once the email form is used, so its own (Cloudflare) console messages no longer appear on every visit or with Google sign-in.
- **Tabs left open across a deploy** reload once to the new version instead of failing to load parts of the site.
- **A preview that won't load** shows "Preview isn't available right now" instead of a skeleton forever.
- **Long emails in the toolbox cards** wrap inside the card on every screen size.

### Changed
- **GitHub Actions, short and automatic.** One workflow checks every push in about 3 minutes (lint, types, tests, migrations, bundle) and, on `main`, deploys to Cloudflare by itself: migrations and admin list, build, deploy, then a live check of the site. The full browser suite moved to a run-by-hand workflow. A daily "Keep Supabase awake" check was added, the nightly backup skips quietly when it isn't set up, and the converter polls every 10 minutes. `pnpm github:secrets` copies what Actions needs from `.env` to GitHub.
- **Deploys reach the real site.** The production Worker is now named `scholarstack` (the live `scholarstack.campusnotes.workers.dev`), not `scholars-stack`, which created a second, empty Worker. `ADMIN_EMAILS` and `APP_URL` are only Worker secrets now; listing them as plain variables too made Cloudflare refuse every deploy.
- **Hourly jobs run independently.** The keep-alive read, announcement emails and access-ended emails no longer stop each other when one fails, and failures go to Admin → Problems.
- **Less template, more library.** The buy panel's perks are lines on a borrower slip (ticks, dashed rules) instead of icons in circles; the toolbox tools are catalogue cards (call number, ruled lines, punch hole, a rubber "COMING SOON" stamp) instead of icon tiles with pills; cards tilt a little when picked up instead of floating. Fonts and text styles are unchanged.

### Added
- **Contribute: students share their notes.** A new `/contribute` page (linked in the header, footer and a home-page band) where signed-in students send notes, past papers, slides or lab work: PDF, PowerPoint, Word, ZIP, JPG or PNG, with upload progress. Files go to private R2 storage under `contributions/` and only an admin can download them. Limits against misuse, checked on the server: 5 files and 60 MB per send, 25 MB per file, 3 sends a day, 5 waiting for review at once, files checked by their contents (a renamed script is refused), an "my own work" confirmation, rate limiting, and an admin switch to block a student from sharing. Students see each contribution's status, the reviewer's note and their reward, and can take back one that hasn't been reviewed (migration `20261025000600_contributions.sql`).
- **Admin → Contributions.** Review what students sent: download each file, accept or reject with a note, reward with a free course (granted instantly), cash (paid by you, recorded and announced to the student) or a thank-you, and email the student the decision. Copy accepted files straight into an R2 course folder for R2 → Website. Pause or reopen sharing for everyone, block or allow a student, delete a contribution and its files. Contributions never appear as "unused" in the Storage map.
- **Tools rebuilt into `features/tools/` with SOLID structure.** CGPA calculator (semester GPA, overall CGPA, "what do I need next"), a new **attendance calculator** (VIT 75% rule, attendance marks, classes you can miss or must attend, saved subjects) and the **timetable maker** (VIT slot grid, clash warnings, colours, PNG download and print). Each tool is a module in one registry; rules live in pure, tested `domain.ts` files; saving and exporting go through small interfaces (`ToolStore`, `TimetableExporter`) so new storage or export formats plug in without touching the screens. Everything saves on the student's own device (migration `20261025000500_attendance_tool.sql` adds the attendance tool as "coming soon").
- **Admin → Problems.** What went wrong for students and on the server, grouped with counts, device and page: crashed pages, previews or reader pages that wouldn't load, payment windows or sign-in checks blocked by the browser, Razorpay refusing a payment, server errors. Personal details are removed before saving. Mark as fixed or clear. Students never see it (migration `20261025000100_problem_reports.sql`).
- **Admin → Storage map.** Every folder of uploaded notes in R2 with its course, size and unused files; generated page folders whose file no longer exists; every Supabase table with what it holds, rows and size. Delete unused notes files, unused page folders, or checkouts that were never paid (older than 30 days), each after typing DELETE; the server re-checks before deleting and never touches anything in use or any paid order (migration `20261025000200_storage_map.sql`).
- **Ad-blocker help.** When a blocker stops the payment window or the sign-in check, students get plain steps (pause the blocker for this site, Brave Shields, open outside WhatsApp/Instagram) instead of an error.
- **Netbanking and UPI payments are confirmed properly (backend).**
  - The course is granted only once the money is captured. A payment that is approved but not yet captured (common for netbanking/UPI) is captured by the site first, so it is never refunded back to the student after they got the course.
  - A bank that is slow to confirm no longer strands the student: the order check asks Razorpay directly whether any attempt succeeded, so a closed tab, a slow netbanking redirect or a missing webhook still ends with the course on the shelf.
  - A failed first attempt followed by a successful retry (another bank, UPI app or card) on the same order ends paid.
  - New webhook events handled: `payment.authorized` (captured, then granted) and `order.paid`.
  - Razorpay calls time out after 8 seconds and retry once on a network blip; if Razorpay is unreachable, a student who paid is told it is still confirming, never that it failed.
  - The Razorpay window lists UPI, netbanking, cards and wallets.
- **Payment result window.** When a purchase doesn't finish, a clear window (bottom sheet on phones) says what happened and whether money moved: "Payment didn't go through" with the bank's reason, "Payments are paused" when the payment window can't open, or "Something went wrong". Each has Try again, Not now and Contact us. Closing the Razorpay window yourself only shows a quiet note.
- **Several admins.** `ADMIN_EMAILS` takes any number of addresses separated by commas (or spaces, semicolons, new lines). Each one can sign in to the admin portal; run `pnpm ops admins:sync` after changing the list.
- **"Your access has ended" email.** Once per ended access, the hourly job emails the student: which courses ended, that their progress is saved, that new courses and cheaper bundles are being filed, and the live free tools. One email per student even when several courses end together. Blocked or disputed access is never emailed. Buying again or an admin extending access re-arms it (migration `20261024000400_access_notices.sql`).
- **"Added to your shelf" email.** Students given a course by an admin get a welcome email with the course, how long it lasts and a Start reading button. The admin's result message says who was emailed.

### Changed
- **Hero copy speaks to both visitors.** Notes first ("seniors who sat the same exams", page one free), then a quiet line for tool-only visitors. Buttons now read "Find your notes" and "Try the free tools".
- **Key phrases are highlighted** with the same hand-drawn marker stroke as the accent words, drawn in when seen: on the hero, How it works, House rules, the toolbox and the course page (access dates, "All sales are final"). One or two per block, in light, dark and on navy.
- **House rule 2 matched to the real limit:** two devices, not one.
- **My shelf keeps ended courses on the shelf.** Ended or paused courses stand as dashed spines labelled ENDED / PAUSED after the active ones, with Buy again in the list below, whether or not the student has other active courses.

## [0.8.1] — 2026-10-24

### Added
- **Give a course by email (admin → Students & access → Give access).**
  - Paste one or more student emails and the course goes onto their shelf without payment, for a scholarship or to fix a payment problem.
  - Choose the course's term end, no end, or a date.
  - Students who have never signed in, and addresses that aren't exact college addresses (a `+tag`, a Gmail, a typo), are listed back to you, never guessed at.
  - Given access is marked "given" in the list, and the database records which admin gave it.
  - New endpoint `POST /admin/access/grant`; new migration `20261024000300_admin_grants.sql`.
- **Back buttons go where you came from.**
  - The reader's Back returns to the course, bundle, shelf or catalogue you opened it from, skipping the other files you flipped through. Opened from a link, it goes to that file's course.
  - The same applies to the checkout's "payment failed" screen and the tool pages.
  - Going back now restores the exact scroll position (for example, the catalogue card you tapped) instead of jumping to the top.
- **Admins on phones** get an "Admin" button next to the profile picture.

### Changed
- **The phone tab bar is docked to the bottom edge**, like a native app, instead of a floating pill that covered content:
  - full width, solid, with a hairline on top;
  - it respects the phone's home-indicator area;
  - the current tab gets a teal line and a bold label.
- **Tabs are now Catalogue, Shelf and Toolbox.** Account is reached from the profile picture in the top bar.

### Verified
- 270 unit and API tests, all database checks (including the new grant rules), and 58 browser tests pass.
- New browser tests cover Back from the reader (from the course page and from the shelf) and the docked tab bar.

## [0.8.0] — 2026-10-24

### Security: the right person, and only them
- **Typing an address proves nothing.** The API now accepts a session only if it was opened by proving the inbox: a Google login or an emailed one-time link or code. Password and anonymous sessions are refused, so no one can sign up with the admin's address (or anyone's) plus a password.
- **One inbox, one account.** College addresses must be exactly `name@vitbhopal.ac.in`, checked the same way in the browser, the API and the database sign-up hook. These are refused:
  - `+tag` aliases;
  - doubled, leading or trailing dots;
  - look-alike (non-English) letters and hidden characters;
  - `…@vitbhopal.ac.in.evil.com` style addresses.
- **Admins are an exact list.**
  - `vitbsmashers@gmail.com` is the admin, and `vraj.23bce11796@vitbhopal.ac.in` is removed.
  - The database keeps its own admin list (`admin_emails`, unreadable by students), read by the sign-up hook in place of a hard-coded address.
  - `pnpm ops admins:sync` copies `ADMIN_EMAILS` into it.
  - Copies such as `vit.bsmashers@gmail.com`, `vitbsmashers+x@gmail.com` or `vitbsmashers@gmail.com.evil.in` are different people and are refused.
- The admin address and the hidden "click the card five times" admin mode are removed from the website's code. The admin portal is `/sign-in?admin=1` (or open `/admin`).
- After sign-in, students and admins return to the page they came from, but only ever to a page on this site.
- Local Supabase now requires confirming an email before sign-in, and `pnpm ops db:apply` sets the same in production.
- New tests: 12 sign-in-trick tests (`apps/api/test/auth.test.ts`), 13 email-rule tests and 9 database sign-up hook checks.

### Added: Students & access (admin)
- **Term dates:**
  - choose a batch and semester (or individual courses) and the date access ends;
  - new purchases get access until then;
  - students who already have the courses change only if you tick "Also apply to students who already have these courses", with a warning before you cut anyone's access short.
- **Students:** for any course, see everyone who has or had it (active, ended, blocked or bank dispute), with search and filters. Select students to **block**, **restore**, **end now**, set **no end date** or **set an end date**.
  - Blocking keeps the record.
  - A lost bank dispute can't be "restored" by an admin.
- **Students see it:**
  - the course page shows "Access lasts until …" before paying and "Yours until …" after;
  - the shelf lists ended or blocked courses under "Access ended" with **Buy again** or **Contact us**.

  Buying again after a term restores access, and reading progress is kept.
- The Terms page has a new "How long access lasts" section.
- New endpoints: `GET /admin/access`, `POST /admin/access/change`, `POST /admin/access/term`.
- New migration `20261024000200_admins_and_access_periods.sql` adds:
  - `courses.access_until`;
  - `entitlements.expires_at` and `revoke_reason`;
  - `admin_emails`;
  - the stricter sign-up hook;
  - renewing purchases in `grant_order`.

### Fixed
- **Admin sign-in:**
  - after signing in, an admin always landed on `/admin` and lost the section they asked for (`/admin?tab=tools`);
  - the admin portal refused a plain college username.
- **Admin on phones:**
  - long course names made the page scroll sideways;
  - the selection and import action bars hid behind the bottom navigation.

### Verified
- 268 unit and API tests, all database checks, and 55 browser tests (including the new Students & access flow) pass.
- Lint and typecheck are clean.
- No sideways scrolling at 360, 390 or 768 px.

## [0.7.4] — 2026-10-24

### Changed
- **The paper plane is thrown, not on rails.** Each flight is one glide:
  - in from off-screen, out the far side;
  - four routes, never the same one twice in a row: under the navigation, below the buttons, and one with a loop-the-loop;
  - quicker on the dips, a gentle rock in the air, and the right way up whichever way it flies;
  - a pencil-dot trail that fades a moment behind it, with no permanent track;
  - a short breath between throws, so a plane is in the air about 90% of the time.
- On small phones the bundle page's label no longer wraps inside its pill; the page count sits beside it.

### Verified
- Responsive layout at 360, 390, 768, 1024 and 1440 px: no sideways scrolling or cut-off content on any page. That covers home, search, course, bundle, tools, legal, sign-in, not found, shelf, reader, account and every admin section, including the bundle editor.

## [0.7.3] — 2026-10-24

### Changed
- **Background ink comes and goes, and never moves.** Each doodle and margin note:
  - writes itself in;
  - stays for most of a long cycle (22–34 s, different for each mark);
  - fades out over 2 s and is written again.

  Only one or two change at a time. Nothing drifts, sways or reacts to the cursor any more.
- **The paper plane is back.** It glides a slow, steady loop round the hero on a faint dotted route, below the buttons and clear of the text. It points along its path through every curve. The route is rebuilt in pixels whenever the hero resizes, so it keeps the same speed (70 px/s) on a phone or a monitor.
- **The hero card stack shuffles steadily.** The cursor no longer tilts it or pauses it. It only rests when out of sight or in a background tab.
- **Admin on phones:**
  - the overview is a swipeable strip, not a tall block with an empty cell;
  - the section tabs stay pinned at the top, fade at the edges, and keep the open tab in view;
  - each course's price and buttons form a tidy two-column grid;
  - feature buttons line up, with shorter labels on phones (screen readers still hear the full name).

## [0.7.2] — 2026-10-24

### Added
- **Catalogue search** across every batch and programme:
  - matches course titles, codes (CSE3001), semesters ("sem 3"), years ("2024 batch"), programmes and live bundles;
  - every word must match;
  - results are grouped by batch, with bundles first;
  - press "/" to jump into the box, and Esc or × to clear;
  - the search is kept in the link (`?q=`) so it can be shared.

  New endpoint: `GET /catalogue/search?q=`. It is cached for 30 s and never returns drafts.
- **Payments health card** in the admin (Razorpay test or live). It says plainly when the keys are rejected and what to do.

### Changed
- **Background motion lives all the time:** stars slowly turn, squiggles sway, arrows nudge, and margin notes rock like paper. Each mark keeps its own rhythm and stays fully visible, never fading. The paper plane is gone. Reduced-motion users get a still page.
- **When Razorpay refuses to create an order** (bad keys, outage), the student gets "Payments can't start right now. Nothing was charged." (503 `PAYMENTS_UNAVAILABLE`), the cause is logged, and no order is left behind.
- **Checkout** allows Razorpay's built-in retries. If a failed attempt is then closed, the student sees the reason.

## [0.7.1] — 2026-10-24

### Fixed
- **Bundles and course publishing failed with 409.** The publish check counted problems that students can never see:
  - hidden reference books whose R2 copy is a saved Google sign-in page;
  - a ZIP sitting in a course folder.

  That blocked 7 real courses, and every live bundle containing one of them. Only problems in files students can see now block publishing: a broken, changed or missing visible file, or a broken page map. The R2 audit still lists everything.
- **Admins now see the real reason for a refusal** (which file, and what to do) instead of "This file is still being prepared". Students still get the calm wording.
- When a bundle is refused, the message names the course and the file.

### Changed
- **Bundle editor:**
  - pick the batch, then the programme, then the semester, and only matching courses are shown, grouped by semester;
  - chosen courses that don't fit are flagged with a one-click "Remove them";
  - bundles can no longer mix batches, checked on the server too.
- **Import asks each detail once.** The "for all" bar is gone. With several folders picked, a folder's form offers "Use these for all N folders", and the bottom bar shows the count, what's missing and the Import button.
- **Bundles on the catalogue:**
  - each card lays itself out by its own width (side by side when wide, stacked when narrow);
  - tablets show two per row, and a leftover card spans the row;
  - wide screens show three per row;
  - phones get one swipeable row.
- **Homepage:**
  - the library stats sentence and the subject ticker are removed;
  - doodles and margin notes write in once when that part of the page comes into view, then stay, instead of fading and rewriting on a loop (no more flicker);
  - style work while idle is down by three-quarters, and layout shift is 0.0017.

## [0.7.0] — 2026-10-23

Production hardening: a security review with tests for every attack path, a faster reader, an admin panel that holds up with thousands of files, and finished homepage motion.

### Security
- **A viewer token is bound to its reader.** Page requests need the student's sign-in as well as the token, and the token's user must match. A token copied to another account is refused (401).
- **Rate limits** on checkout, payment verification, profile edits, device removal and unsubscribe, alongside the existing page limit (40 a minute, 429 beyond).
- The Worker refuses to start with secrets shorter than 32 characters. Secret comparison is constant-time and rejects empty values.
- 55 new security tests (`apps/api/test/security.test.ts`):
  - every admin route against visitors and students;
  - privilege escalation;
  - converter secrets;
  - cross-user data;
  - forged webhooks;
  - bursts;
  - drafts and hidden files;
  - malformed input;
  - headers.
- Dependencies: sharp 0.35.5 and vitest 4.1.12. `pnpm audit` reports 0 vulnerabilities.
- `SECURITY.md`: the access matrix, how notes and payments are protected, the operator's launch checklist and the known limits.

### Added
- **Homepage motion that reacts to you:**
  - the marker underlines draw when each phrase scrolls into view;
  - the "How it works" stamps thud down one after another;
  - "page one" gets a pencil underline;
  - the footer tagline is marked too.
- The hero card shuffle pauses while you hover over it, when it is off screen and in background tabs.
- `scripts/reader-speed.mjs` and `scripts/admin-speed.mjs` measure the reader and the admin panel. `DEMO_BULK=N` fills the demo bucket with N extra files for load testing.

### Changed
- **Page turns:**
  - the next pages are reassembled in the background, so turning only paints one image (about 0.2 s on a slow phone, and a far jump went from 354 ms to 92 ms);
  - the spinner appears only when a page is genuinely slow (over 150 ms);
  - only pages near where you are stay in memory, so long files no longer grow the tab's memory.
- **Reader toolbar** is a single row on desktop, with "Ask AI" beside it.
- **Admin search over big buckets:**
  - typing stays instant;
  - when results exceed 2,000, the panel says how many there are instead of cutting them off silently.
- **The homepage never moves layout while idle**, because every animation uses transforms only. Layout shift is 0.023, down from 0.156.

### Verified
- 217 unit and integration tests pass.
- 54 browser tests pass on desktop and phone.
- Lint and typecheck are clean.
- The error sweep finds no app errors; only the deliberate not-found and outage probes and Cloudflare's bot check remain.
- With 5,000 extra files in R2:
  - the admin panel is ready in under 1 s;
  - comparing everything takes under 1 s;
  - scrolling stays at 60 fps.

## [0.6.0] — 2026-10-23

The reader moves freely between modules, the pages come alive in the background, the admin hides nothing, and the site loads faster. See docs/QA-REPORT.md for every error found.

### Added
- **Reader "Contents" panel**, in normal view and full screen: every module and file, one tap away. Switching files keeps you in full screen. On the last page, "Up next" offers the next file.
- **Background life, specific to notes:**
  - handwritten margin notes ("imp!!", "revise b4 exam", "PYQ ✓") that write themselves in and fade like pencil;
  - doodles that drift slightly away from the cursor;
  - a paper plane that crosses the hero about every 26 s on a dotted trail;
  - pencil doodles behind "How it works".
  Everything stays still for reduced-motion users.
- **Bundles are tied with a satin ribbon and bow** (the bow wiggles on hover), replacing the flat side stripe.
- **Admin "Everything in the system" strip:** courses, ready to publish, files, files needing pages, problems, off the site, gone from R2.
- `apps/web/scripts/error-sweep.mjs` and `apps/web/scripts/perf-check.mjs`.

### Changed
- **The admin hides nothing:**
  - every expandable section starts open;
  - all lists show every item in scrolling boxes, with no "…and N more";
  - the conversion board and the "not in any course" list are uncapped;
  - the comparison rows with differences open by default.
- **The library stats are a sentence with counting numbers**, not a block of giant figures.
- **Faster loading:**
  - letter-subset fonts for the logo and handwriting;
  - libraries in long-cached files;
  - hover, focus and touch prefetch of courses, previews and bundles;
  - the reader's code preloads while you browse;
  - the demo server compresses and caches assets like production.
- Mouse-wheel zoom in full screen is gentler (about 15% per notch).
- **Error messages:**
  - a failure is reported in about 2 s instead of about 7 s;
  - students see a human sentence for server problems, while admins keep the real detail.
- The unused shield icon is removed, and the glow behind the perk icons is gone.

### Fixed
- On phones the reader page could be wider than the screen (fixed at 660 px).
- Collapsed modules in the reader sidebar kept invisible links that could swallow taps.
- A doodle sat behind the "Free student tools" button.

## [0.5.0] — 2026-10-23

Every admin feature verified in a real browser, and a calmer, more human design across the site.

### Changed
- **Headings use a soft, bookish serif** (Fraunces at a medium weight with natural spacing) instead of a crushed extra-bold grotesque. The logo keeps its own font.
- **Accent words get a hand-drawn marker stroke** that draws itself in, instead of a 3D offset shadow.
- **Labels are quiet sentence case.** The wide-tracked monospace-uppercase eyebrows and the numbered "01 —" section labels are gone. Monospace stays only for real library data such as call numbers and page counts. The printed props (borrower card, receipt, borrower slip, stamps) keep their print look.
- Breadcrumbs, counts, chips and meta lines are written in plain words ("Drawer 2025 → B.Tech Computer Engineering → Card S3 · BCE · 01").
- The shelf greets you by name ("Hi Riya, Your shelf"). The bookmark reads "Pick up where you left off · page 3 of 24".
- Pages settle in gently on navigation. Every animation respects reduced motion.

### Fixed
- Hero stack: the back cards' titles were cut mid-letter. The cards are now spaced so every title shows.
- Course card on phones: the punch-hole sat on the description text.
- Curly apostrophes in headings, and the tool button copy is now short enough for its pill.

### Tests
- **`e2e/admin-features.spec.ts`** drives every admin feature through the real UI:
  - section navigation and old links;
  - health cards;
  - comparing everything, one folder, one file, or a mix;
  - making the website match R2;
  - page making with progress bars;
  - importing a course;
  - editing a course, hiding and showing a unit, the per-course R2 audit, setting the price, publishing (and checking it appears in the catalogue) and unpublishing;
  - creating a bundle;
  - adding and editing a free tool;
  - an announcement draft, preview and test send;
  - the full R2 audit.
- The suite also passes against a demo where R2 really differs from the database.

## [0.4.1] — 2026-10-23

The admin is organised by what you want to do, not as fixed steps, and every R2 action works on exactly what you choose.

### Changed
- **Admin sections instead of forced steps:** R2 → Website, Import courses, Courses & publishing, Bundles, Features & email, Full R2 audit. Open any section in any order. Publishing is its own section, and nothing pushes you to publish.
- **R2 → Website is a guided page with three parts:**
  1. **Choose** what to check: everything in R2, or any mix of folders and single files, picked from the real R2 tree. The tree shows search, open/close all, "course" and "not imported" tags, and greys out unsupported files.
  2. **Compare** that selection with Supabase and make the website match R2. Files in the selection that belong to no course are listed, with a button to go to Import.
  3. **Make pages** for that selection, with a live bar per file.
- **Features are back in plain sight** as "Features & email": the free tools (add, coming soon, launch & draft email) and announcements.

### Added
- `POST /admin/storage-compare`, `POST /admin/convert-selection` and `POST /admin/conversions/query` take free-form scopes: `""` is everything, `"folder/"` is a folder, `"folder/file.pdf"` is one file. Scopes are limited to the import root, and a folder already covers anything inside it.
- The selection is remembered for the browser session. Old `?tab=` and `?step=` links open the matching section.

## [0.4.0] — 2026-10-23

Admin rebuilt as a step-by-step workflow, R2 → Supabase sync fixes, and page conversion with live per-file progress.

### Added
- **Step-by-step admin.** Five steps in order — 1 Check storage, 2 Add courses, 3 Make pages, 4 Review & publish, 5 Sell & share. Each step explains in plain words what it does and which button to press, shows a coloured tag for what needs attention, and ends with a "Next" button. A glossary explains R2, Supabase, pages and "off the site". Old `?tab=` links still work.
- **Check storage: R2 compared with the website** (`GET /admin/storage-compare`). Read-only, per course: files new in R2, changed in R2 and gone from R2. "Make website match R2" applies R2's version one file at a time with a progress bar. R2 is the source of truth, and nothing is ever deleted from R2.
- **Make pages for a scope** (`POST /admin/convert`): a course, one unit, or chosen files; only waiting files, only failed ones, or both. Files whose R2 copy changed are refused, with the reason, until Supabase is updated. Each request is capped at 200 files.
- **Live conversion board** (`GET /admin/conversions`): every file's stage, page count and percentage. The admin polls it every 1.5 s while work is running and shows a progress bar per file ("Saving page 7 of 12 · 58%").
- **`GET /admin/overview`**: Supabase-only counts behind the step tags.
- **Demo server flags**: `DEMO_CONVERT_PAGE_MS=450` makes demo conversions run in the background with real stages; `DEMO_DRIFT=1` makes R2 differ from the database, so "Check storage" has something to show.

### Changed
- **The converter renders in chunks of 8 pages** (`pdftoppm -f/-l`) and uploads each chunk before rendering the next. Memory now depends on the chunk size, not the document length, and progress is reported for every page instead of only after the whole document has rendered. Every chunk is still checked against `pdfinfo`'s page count.
- **Progress callbacks are best-effort and throttled**: one on each stage change, one for the final page, otherwise at most one per second. A failed progress call no longer fails the conversion.
- **Local mode (`pnpm dev`) reports progress.** The in-process converter now sends results and progress through the same AdminService checks as the HTTPS callbacks, so admin progress bars move locally too.

### Fixed
- **Syncing one folder no longer wipes sibling files' pages.** A strict `sourceMissingAt !== null` check treated an unset value as "was missing", so every file in the folder looked changed and lost its pages (26 page objects removed instead of 2).
- **The page audit in "Advanced: full bucket audit" found 0 pages** when the originals and pages were in separate stores (demo and tests). `pages/` prefixes are now listed from the page store; in production both are the same R2 bucket.
- **Demo page images were blank** because placeholder bytes were served instead of the generated demo pages.
- Lint is clean: 35 errors, now 0. Stale test expectations were updated.

## [0.3.1] — 2026-10-21

Live QA against the real Supabase project and R2 bucket.

### Fixed
- **Security headers on the website.** Cloudflare serves pages straight from static assets (the Worker only runs for `/api/*`), so the CSP, no-framing and referrer headers were never sent with the HTML. They now ship in `apps/web/public/_headers`, kept in sync with the Worker by a test, and HSTS was added. API responses also send `x-frame-options`, `referrer-policy` and HSTS.
- **Odd course addresses no longer cause server errors.** Slugs and unit keys are validated before they reach the database; a slug like `' or 1=1--` is now a plain "not found" (Supabase's firewall was blocking it, which surfaced as a 500). Upstream error text in logs is capped.
- **`.pps` / `.ppsx` slideshows convert** (the importer accepted them, the converter didn't).
- **Converter speed.** Pages are scrambled and uploaded six at a time, two files at once, and page-one previews come first.

### Added
- **Broken R2 copies are detected.** 129 of the 439 files under `drive-imports/` are Google sign-in pages saved instead of the notes (the Drive export hit a login). The converter now checks what each file really is, and a broken file is kept off the site with "Needs a new copy" in Admin → Files, so the rest of its course can still be published. Uploading a good copy over the same name brings it back on the next rescan. `pnpm ops broken` lists them.
- **Recommended books.** Reference books and textbooks found in a course folder are listed on its page by title, with a "Find a copy" link (Open Library). The files themselves are never served.
- **`pnpm ops qa`**: 70+ live checks covering database integrity, R2 ↔ database consistency, what the public key and outsiders can reach, admin edits with audit, path traversal, a real Razorpay test order with a signed webhook, and the protected reader. It uses throwaway accounts and cleans up after itself.

## [0.3.0] — 2026-10-21

Database redesign and live wiring to Supabase and the R2 bucket.

### Changed
- **Database rebuilt as one clean baseline** (nothing had been applied to Supabase yet): nine migrations by area: foundation, academic, content, accounts, commerce, reading, engagement, reporting, reference data. See DATABASE.md.
  - Programmes have their own table, and a `subjects` table holds course codes. The curriculum is a real join table (`programme_subjects`), replacing a text array.
  - A course's subject folders become rows in `course_units`, with a kind: module, pyq, syllabus, lab, revision, notes, reference, other.
  - Orders record what they grant in `order_items`, written atomically by `create_order`.
  - Every admin-managed change is written to `audit_log`, and every `updated_at` is set by trigger.
  - New reporting views: `course_overview` and `sales_daily`.
- **Importer fitted to the real bucket.**
  - `Subject Name (CODE)` folders give the title and code, and pre-select programmes.
  - Units are sorted modules → revision → PYQs → lab → syllabus → notes.
  - PPS/PPSX files are accepted.
- `GITHUB_REPO` accepts the full GitHub URL.

### Added
- **Reference books and textbooks kept off the site.**
  - "Reference Books" folders, and files that look like publishers' textbooks (z-lib, "edition", Grewal, Kreyszig…), are imported hidden: never listed, previewed, sold or converted.
  - Admin → Courses → **Files** shows every unit and file with a Show/Hide switch. Showing something converts it, and a live course waits as a draft until it's ready.
- **`pnpm ops`**, operations against your real Supabase and R2:
  - `check` tests every connection.
  - `db:apply` runs the migrations over HTTPS and sets the sign-up hook and session rules.
  - `db:bundle` writes `supabase/apply-all.sql` to paste into the SQL Editor.
  - `import`, `convert`, `publish`, `status` and `serve` run the live site locally. `convert` runs the page converter on this machine.
- The database checks grew from 24 to 55, including the paste-in file applied twice.

## [0.2.2] — 2026-10-21

Same design as 0.2.x, made calmer and more polished.

### Changed
- The rubber stamps stay: "PAGE 1" on the home hero, the price on the course page, the saving on the bundle page, and the three steps in "How it works".
- "Better together" on the course page is now a proper card, replacing the dashed box. It has a marigold edge, a "Save 39%" pill, the bundle price with its list price struck through, and the whole card links to the bundle.
- Less decoration: no tilted cards, price tags, receipts or slips, and no 3D pointer tilt. The bundle ribbon is now a thin marigold edge with no bow. "How it works" uses plain numbered steps. The footer is a quiet sign-off instead of a giant word.
- The stacked word ("stacked.", "drawer.") now has one soft sheet behind it instead of two hard ones. Its letters rise and sharpen into place.
- Motion uses one easing curve and short, consistent durations: reveals, dealt cards, hover lifts (mouse only) and the hero card shuffle. The idle float is removed. Everything still switches off for reduced motion.

### Added
- Admin → Tools & email → **Add a tool**: creates a new tool as "Coming soon" with no SQL needed (`POST /api/admin/features`).
- LAUNCH_GUIDE: "Adding a new tool", covering where it appears and how to announce it.

## [0.2.1] — 2026-10-21

Keeps the 0.2.0 design; refinements only.

### Changed
- New logo and favicon: an S built from three stacked slabs with a marigold bookmark. Reads clearly from 16 px up, in white on the blue hero and near-white in dark mode.
- Dark mode moved from saturated navy to a calm charcoal with a hint of blue; blue panels stay Ink Blue with a hairline edge so they read as raised.
- Smoother motion: smaller drops, gentler stamps and dealt cards, a slower idle float.
- Page-one previews show a loading skeleton and fade in when ready. A preview still being prepared is retried once, and never shows a broken image.

### Added
- Course cards and bundles now carry their page-one cover in the API (`previewFileId`, `coverFileIds`), ready for thumbnails.
- LAUNCH_GUIDE.md: deploy, import, payments, email deliverability, go-live and announcements, step by step.

## [0.2.0] — 2026-10-20

### Added
- Admin **Import**: browse `drive-imports/` in the `scholarstack` bucket, pick which folders become courses, set batch, branch, semester and price per folder (or for all at once). Unit names like "Module 2 - SQL", "Unit-3 Firewalls", "02. Transactions" are parsed and ordered; loose files go under "Notes"; junk files are ignored. Re-importing updates instead of duplicating.
- **Bundles**: several courses at a discount, shown as a ribboned box in each batch drawer, on course pages ("Better together") and on their own page. Buyers who already own some courses pay a proportional price and only get the rest. A lost dispute revokes every course in the bundle.
- **First-page previews**: the converter now writes an unscrambled, "PREVIEW"-stamped page 1 for every file; the course page shows page one of each unit in a strip and a full-screen viewer, without sign-in.
- **Toolbox**: a free-tools section on the home page and `/tools/:key` pages, driven from the database (CGPA calculator and timetable maker start as "coming soon").
- **Announcements**: compose, preview, test and send emails to every signed-in student via Brevo; resumable sends with a daily cap and an hourly cron; one-click unsubscribe; email toggle in Account.
- Admin is split into Import, Courses, Bundles and Tools & email tabs; courses can be edited, unpublished and archived.

### Changed
- New logo and favicon (stacked cards, S monogram, bookmark).
- The "stacked." type now uses solid offset sheets instead of outlines, so it reads clearly on light and dark.
- Colour roles: marigold only for buying and savings; prices in calm ink instead of red; blush kept for errors.
- Motion: letters drop onto the headline, hero cards shuffle, stamps land, cards are dealt into drawers and tilt under the pointer, sections rise in on scroll. All of it turns off with reduced-motion.
- "All branches" courses now appear in every branch tab of their batch, not only for first years.
- R2 binding points at the `scholarstack` bucket; cron runs hourly.

### Fixed
- Signing out no longer clears public data mid-load (the toolbox and bundles could get stuck loading).
- Admin course rows wrap on phones instead of overlapping their buttons.

## [0.1.0] — 2026-10-20

First complete build. Not yet committed or deployed.

### Added
- Catalogue: batch-year drawers, branch tabs, index cards with call numbers and price stamps; course pages that show every unit, file name, format and page count before purchase.
- College-only sign in (`@vitbhopal.ac.in`) enforced in the database hook, RLS and the Worker; Google and 6-digit email code; Turnstile.
- Session rules: one live session per account, two registered devices, 7-day cooldown after removing one, signed HttpOnly device cookie, refresh-token reuse detection.
- Razorpay checkout with server-side signature checks, webhook handling for captured, failed and lost-dispute payments, idempotent course grants. All sales final.
- Page converter (GitHub Actions): PDF/PPT/DOC/images → scrambled WebP pages in R2.
- Protected reader: viewer lease (one reader at a time), 2-minute viewer tokens, scrambled tiles reassembled on canvas, per-reader watermark baked into pixels, 40 pages/min and 600/day limits, `no-store`, CSP, print block, idle veil, keyboard navigation, zoom, resume where you left off.
- Shelf with book spines and a "continue reading" bookmark; account page with devices; admin page to sync R2 folders, watch conversion and publish with a price.
- Terms (all sales final, personal accounts, watermarking), Privacy and Contact pages.
- Light and dark themes, phone tab bar, offline banner.
- Demo mode: the full product with an in-memory API, test logins and simulated payments.
- Tooling: `env:sync`, `secrets:push`, `db:verify` (PGlite), CI, deploy, converter and nightly backup workflows.
- Tests: 9 contracts, 29 API, 3 converter, 5 web unit, 28 Playwright end-to-end (desktop + phone).
