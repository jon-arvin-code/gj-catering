# GJ Refreshment & Catering Services — Website

Built with the same proven pattern as the Gather & Board app: **Vite + React +
Tailwind**, **Supabase** for shared data, **EmailJS** for inquiry emails, and
a **flat static build** deployed by dragging a zip onto Vercel. No backend
server, no domain required.

## What's inside

- Home, Food Sets (10 menus), Wedding Packages (A/B/C + compare table),
  a step-by-step Event Builder with live pricing, Booking form with an
  availability calendar and printable PDF quote, Gallery, Contact, and a
  passcode-gated Admin dashboard for bookings.
- All menu data lives in `src/data/foodSets.js` and `src/data/weddingPackages.js`
  — edit those files (not components) to change menus or prices.
- Pricing rules (add-ons, furniture, travel zones, reservation-fee %) live in
  `src/data/pricing.js`.

## 1. Run it locally

```bash
npm install
npm run dev
```

## 2. Connect Supabase (bookings + live availability)

1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor**, paste the contents of `schema.sql` in this repo, and run it.
   (Already have `bookings`/`food_sets`/`wedding_packages` from an earlier setup?
   Re-run `schema.sql` anyway — it's idempotent and will just add the three
   newer tables: `pricing_items`, `settings`, `blocked_dates`.)
3. Go to **Project Settings → API**, copy the **Project URL** and the **anon public** key.
4. Open `src/lib/db.js` and replace:
   ```js
   const BUILT_IN_URL = "https://YOUR-PROJECT-REF.supabase.co";
   const BUILT_IN_ANON_KEY = "YOUR-SUPABASE-ANON-PUBLIC-KEY";
   ```
   with your real values, **or** skip editing the file and instead paste them
   into the **Admin → Connections & Setup** tab on the live site (passcode:
   `gjcatering1997` — change this in `src/components/Admin.jsx` before launch).

The anon/public key is safe to ship in client code by design — it's the same
trust model Supabase is built around for apps without a login system.

## 3. Connect EmailJS (auto-email new inquiries + confirm the customer)

Uses **one** EmailJS template for both the owner notification and the
customer confirmation — EmailJS's free plan caps you at 2 templates total,
so this keeps you well under that, with a spare template slot free for
anything else later.

1. Sign up free at [emailjs.com](https://emailjs.com) (free tier: 200 emails/month).
2. **Email Services → Add New Service → Gmail**, connect Glenda's Gmail.
   Note the **Service ID** it generates.
3. **Email Templates → Create New Template**. Switch to the **Code Editor**
   view (not the visual block editor — it can reformat/escape the raw HTML)
   and paste in `email-templates/shared-template.html`.
   - Set **To Email** to `{{to_email}}`
   - Suggested Subject: `{{heading}}`
   - Before using it, replace `LOGO_URL_HERE` inside the file with your live
     deployed logo URL (e.g. `https://your-site.vercel.app/logo.png`) —
     email clients can't load images from localhost or relative paths
   - Note the **Template ID**
4. **Account → General** → copy your **Public Key**.
5. Open `src/lib/email.js` and fill in:
   ```js
   const SERVICE_ID = "...";
   const TEMPLATE_ID = "...";
   const PUBLIC_KEY = "...";
   const OWNER_EMAIL = "..."; // Glenda's actual inbox
   ```
6. Commit and push — Vercel redeploys automatically.

Test by submitting a real booking on the live site and checking both inboxes
(spam folder too, the first time). The two emails look completely different
(different heading, layout, and content) even though they share one
template — the differing HTML is built in `src/lib/email.js` and passed in
as a single variable, so EmailJS just sees one config to manage.

## 4. Build

```bash
npm run build
```

This produces `dist/` with everything flat (no nested `assets/` folder) —
important for step 5.

## 5. Deploy to Vercel (no Git required)

1. Zip the **contents** of `dist/` (not the `dist` folder itself, so
   `index.html` sits at the root of the zip).
2. Go to [vercel.com](https://vercel.com) → **Add New Project** → drag the
   zip onto the drop zone.
3. To update later: rebuild, re-zip, drag onto the same Vercel project to
   replace the live deployment.

**Alternative (Git-connected):** push this repo to GitHub and import it in
Vercel instead — Vercel will auto-detect Vite (`npm run build`, output
directory `dist`) and redeploy on every push. Either approach works; the
drag-and-drop path just needs zero GitHub/Vercel account linking if that's
preferred.

## 6. Keep Supabase awake (free tier auto-pauses after 7 days idle)

1. In your GitHub repo: **Settings → Secrets and variables → Actions**, add
   `SUPABASE_URL` and `SUPABASE_ANON_KEY`.
2. The included workflow at `.github/workflows/keep-alive.yml` pings Supabase
   daily automatically — nothing else to do once the secrets are set.

## Admin dashboard

Visit the site and click **Admin** in the footer. Passcode is set in
`src/components/Admin.jsx` (`PASSCODE` constant) — this is a soft gate for
casual visitors, not real authentication (there's no login system by
design, matching the "allow all" Supabase policy above). From there Glenda
can, with no code changes and no redeploy:

- **Bookings** — view every inquiry, update status (pending / confirmed /
  cancelled), see total inquiries, confirmed count, and confirmed revenue
- **Food Sets** — edit price per pax, minimum guests, and every dish list
  (mains/sides/soup/desserts/drinks) for all 10 sets, or add/delete sets
- **Wedding Packages** — same, for Packages A/B/C (price, capacity, menu
  sections, inclusions), or add/delete packages
- **Pricing & Add-ons** — edit the service charge % and reservation fee %,
  every add-on and furniture item's price, and travel zone fees/distances
- **Staffing & Availability** — edit the waiter/cook staffing formula used
  for internal estimates, and manually block dates (holidays, fully booked)
  so they show as reserved on the site's calendar without needing a booking
- **Connections & Setup** — connect/reconnect Supabase from the browser,
  and see live status for both EmailJS templates

Every edit here writes straight to Supabase (the same tables `schema.sql`
creates) and is live for all visitors immediately — no rebuild needed. If
Supabase isn't connected yet, edits still preview in that browser tab but
won't persist or sync, and a banner at the top of Admin says so.

## Updating things not yet in the Admin UI

A few things still require editing code and redeploying:

- `src/data/business.js` — phone, address, Facebook link, hours
- `src/data/pricing.js` — the *default* values Admin starts from before
  anyone edits them (event types, guest-count quick-picks, venue types, themes)
- Site copy, images, and layout generally

## Roadmap (deliberately not built yet, to keep this launchable)

- AI assistant chat (recommend packages, answer FAQs)
- Buffet layout visualizer
- Budget-based AI package recommender
- Online payments (GCash / Maya / PayMongo)
- SMS automation, staff scheduling, inventory
- Real authentication for Admin (currently a shared passcode)
