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

## 3. Connect EmailJS (auto-email new inquiries to the business inbox)

1. Sign up free at [emailjs.com](https://emailjs.com).
2. **Email Services → Add New Service → Gmail**, connect Glenda's Gmail.
3. **Email Templates → Create New Template** (HTML mode). Set the template's
   **To Email** field to `{{to_email}}`. Suggested variables to use in the
   template body: `{{customer_name}}`, `{{customer_email}}`, `{{customer_phone}}`,
   `{{event_type}}`, `{{event_date}}`, `{{venue}}`, `{{guest_count}}`,
   `{{package_name}}`, `{{quote_total}}`, `{{special_requests}}`.
4. Copy the **Service ID**, **Template ID**, and your **Public Key**
   (Account → General) into `src/lib/email.js`, and set `OWNER_EMAIL` to
   Glenda's actual inbox.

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
design, matching the "allow all" Supabase policy above). From there you can:

- View and update booking status (pending / confirmed / cancelled)
- See total inquiries, confirmed count, and confirmed revenue
- Connect/reconnect Supabase from the browser instead of editing code

## Updating menus & pricing

Edit these files directly and rebuild/redeploy:

- `src/data/foodSets.js` — the 10 Food Sets
- `src/data/weddingPackages.js` — Packages A/B/C
- `src/data/pricing.js` — add-ons, furniture, travel zones, event types, themes
- `src/data/business.js` — phone, address, Facebook link, hours

## Roadmap (deliberately not built yet, to keep this launchable)

- Full in-browser CMS for menus (writes to the `food_sets` /
  `wedding_packages` Supabase tables, which already exist in `schema.sql`)
- AI assistant chat (recommend packages, answer FAQs)
- Buffet layout visualizer
- Budget-based AI package recommender
- Online payments (GCash / Maya / PayMongo)
- SMS/email automation, staff scheduling, inventory
