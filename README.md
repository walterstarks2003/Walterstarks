# D9 Studios

Custom probate paintings for Divine Nine (NPHC) organizations.

**Your line. One painting. Forever.**

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack)
- **Language:** TypeScript
- **Styling:** Tailwind CSS v4
- **Deployment target:** Vercel

## Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Routes

- `/` — Homepage with hero, tiers, process, FAQ, email capture
- `/customize` — 3-step painting customization form
- `/checkout` — Order confirmation + payment (Stripe integration pending)
- `/dashboard` — Customer order lookup by email
- `/download` — File download page for completed orders
- `/api/orders` — Order creation and lookup (in-memory store for MVP)
- `/api/checkout` — Stripe checkout session (stub)

## Project Structure

```
src/
├── app/              # Next.js App Router pages + API routes
├── components/       # Shared React components (Navbar, Footer, etc.)
└── lib/              # Constants and server-side order store
```

## MVP Scope

Current implementation covers the full frontend UX and a lightweight
order-tracking API. Production integrations to add:

- **Airtable** — replace in-memory store with Airtable records
- **Stripe** — enable live payments via Stripe Checkout
- **SendGrid** — order confirmation + file-ready emails
- **AWS S3 / Cloudflare R2** — hosted high-res PNG delivery with signed URLs
- **Midjourney API** — automated 4-variation generation
- **Zapier** — order → generation → email workflow

See project requirements doc for full business context and launch plan.
