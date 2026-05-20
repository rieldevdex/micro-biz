# MicroBiz Growth Lab

A startup-grade dashboard, sized for a school booth.
A scholarship portfolio project by a Grade 11 student applying to RMIT Vietnam.

> Helps Vietnamese student clubs, fundraising teams, and young local sellers
> manage pricing, costs, inventory, orders, and campaign impact — all in one
> clean SaaS-style dashboard.

## Tech Stack

- **Next.js 16** (App Router, Turbopack dev)
- **React 19** + **TypeScript 6** (strict)
- **Tailwind CSS 3** with a custom brand/ink design system
- **Zustand** + **localStorage persistence** for state (no backend needed for MVP)
- **Recharts** for charts
- **Lucide** for icons
- **ESLint** flat config (`next/core-web-vitals` + `next/typescript`)

No real auth, no Supabase, no external AI for the MVP — all by design.
The architecture cleanly separates `lib/` (data, types, calculations, insights)
from `components/` and `app/` so a real backend can be added later without
rewriting the UI.

## Getting Started (local)

```bash
npm install
npm run dev        # next dev --turbopack
npm run build      # next build
npm run lint
npm run typecheck
npx tsx scripts/verify.ts   # seed-data sanity
npx tsx scripts/qa.ts       # data-integrity scenarios
```

Open <http://localhost:3000>. The app needs **no environment variables** — it
runs entirely in the browser via `localStorage`.

## Deploy on Vercel (recommended)

No configuration required.

1. Push this repo to GitHub.
2. Visit <https://vercel.com/new> and import the repo.
3. Vercel auto-detects Next.js. Click **Deploy**.
4. The default `next build` command works as-is. No env vars needed.
5. Optional: set a custom domain on the Vercel dashboard.

The production URL is the public link you can share with pilot teams. Because
state lives in each user's browser, every visitor gets the same fresh demo
workspace and can test independently.

## What's in this build

A full demo MVP across **11 routes**: landing, dashboard, products, calculator,
inventory, orders, campaigns, reports, public menu, insights, settings.

- **Landing page** — problem, solution, features, impact metrics, founder/about
- **App shell** — sidebar, topbar with **"Demo" pill** + reset-demo, mobile bottom nav
- **Dashboard** — live KPIs, 14-day chart, best-seller, most-profitable, impact pledged, rule-based Insights, low-stock alerts, top products table
- **Products** — full CRUD with cost-from-recipe, margin auto-calc, recommended price
- **Cost Calculator** — build-a-product from ingredients, profit / margin / break-even
- **Inventory** — materials with `perProductUsage` mapping, bottleneck detection, low-stock thresholds
- **Orders** — multi-line orders, payment + order status separation, campaign linkage
- **Campaigns** — status (planned/active/completed), revenue + profit goals, donation pledge, lessons learned
- **Reports** — print-ready campaign report (`window.print()`) with KPIs, goals, products, donation impact, bottlenecks, rule-based recommendations, and lessons
- **Public Menu** — read-only QR-friendly booth menu with **real QR code** (`qrcode.react`), donation banner, sold-out / only-N-left badges
- **Insights** — grouped by 5 categories (profitability / inventory / sales / campaign impact / next actions) with what-happened / why / what-to-do explanations
- **Settings** — workspace name, tagline, currency, default donation %, founder description, **Reset Demo** danger zone

- **Core engine** in `lib/`:
  - `types.ts` — User, Workspace, Product, Ingredient, InventoryItem, Order, Campaign, Insight
  - `calculations.ts` — revenue, cost, profit, margin, break-even, recommended price, max producible units, campaign summaries
  - `insights.ts` — rule-based assistant (no external AI), categorized
  - `seed.ts` — Vietnamese student-business demo data
  - `store.ts` — Zustand + localStorage persistence

## Demo data

The default workspace **Lớp 11A2 — Charity Booth** is pre-loaded with:

- 4 products: Kombucha trà đào (15,000 ₫, 71% margin), Trà chanh sả (12,000 ₫, 62%), Móc khóa handmade (25,000 ₫, **24%** — the lesson product), Vòng tay handmade (20,000 ₫, 60%)
- 5 inventory materials (with a 50-cup constraint and Dây vòng tay bottleneck capping bracelets at 12)
- 13 sample orders across two campaigns (Charity Sale Week + School Fair Booth)
- 50% profit pledge to charity
- Crafted to teach a clear lesson: **best-selling ≠ most profitable**. Trà chanh sả wins by units (22), Kombucha wins by profit (171,200 ₫), Móc khóa generates strong revenue (250k) but the thinnest margin.

## Pilot testing

If you're a student club or teacher running a fundraising / sales event, see
[docs/PILOT.md](./docs/PILOT.md) for a 5-minute setup guide and a feedback
form we use to turn your campaign into a real-world case study.

## Roadmap

| Slice | Status | Includes |
|-------|--------|----------|
| Slice 1 | ✅ shipped | Landing, dashboard, engine, seed, insights, charts |
| Slice 2 | ✅ shipped | Products CRUD, Cost Calculator, Inventory, Orders |
| Slice 3 | ✅ shipped | Campaigns, Reports (printable), Public Menu, Insights, Settings |
| Pilot polish | ✅ shipped | Real QR, founder section, demo pill, deploy docs |
| Slice 4 | ⏳ planned | Real auth (Supabase), multi-workspace, branded PDF export |

## Project Structure

```
app/
  layout.tsx              Root layout
  page.tsx                Landing page
  (app)/
    layout.tsx            App shell wrapper (sidebar + topbar)
    dashboard/page.tsx    Dashboard
components/
  AppShell.tsx            Layout shell
  Sidebar.tsx             Desktop sidebar with locked roadmap items
  Topbar.tsx              Sticky topbar with reset-demo
  MobileNav.tsx           Bottom tab bar
  HydrationGate.tsx       Prevents zustand-persist hydration mismatch
  Charts.tsx              Recharts area chart
  ui.tsx                  KpiCard, InsightCard, Card, Badge, Modal, etc.
lib/
  types.ts
  calculations.ts
  insights.ts
  format.ts
  seed.ts
  store.ts
```
