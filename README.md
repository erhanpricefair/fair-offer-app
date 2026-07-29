# Fair Offer

Melbourne property price check and negotiation strategy, by NewPF Business Group.

React SPA on Vercel, with a small set of serverless functions for lead capture.

---

## Phase 0: what this build is for

This app has never been advertised and has never had analytics or working lead
capture — its previous conversion path was a `mailto:` link that failed silently
for anyone without a configured mail client, while still showing a success
screen. So the app's zero-lead history says nothing about demand.

This build exists to find out. It adds:

- **Real lead capture** — database + email notification, with success shown only
  on a confirmed write
- **Consent capture** — a required checkbox, with the exact wording stored per lead
- **A privacy policy**
- **Funnel analytics** — every step from landing to lead
- **A price probe** — measures willingness to pay before payments are built
- **Exit questions** — two questions on the result screen

Then it runs for 4–6 weeks with some paid traffic, and the numbers decide what
gets built next. Full reasoning: `docs/FAIROFFER_AI_PLAN.md` §5, Phase 0, in the
`Formboard` repo.

---

## Setup

### 1. Supabase (database)

1. Create a project at [supabase.com](https://supabase.com) — free tier is ample.
2. SQL Editor → New query → paste all of `supabase/schema.sql` → Run.
3. Project Settings → API. Copy the **Project URL** and the **`service_role`** key.

> The `service_role` key bypasses row level security. It is used only in
> `/api/*`, which runs server-side. Never put it in a `REACT_APP_*` variable —
> that would compile it into the public browser bundle.

Every table has RLS enabled with no policies, so the public anon key can read
and write nothing. Leads are PII; this is deliberate.

### 2. Resend (lead notification email)

1. Create an account at [resend.com](https://resend.com) — free tier covers this.
2. Create an API key.
3. For real sending, verify `newpfproperty.com.au` as a domain. Until then
   `onboarding@resend.dev` works for testing.

### 3. PostHog (analytics)

1. Create a project at [posthog.com](https://posthog.com) — free tier covers
   Phase 0 volumes comfortably.
2. Copy the **Project API key**. Use the **AU** host (`https://au.i.posthog.com`)
   to keep analytics data in Australia.

### 4. Environment variables

Copy `.env.example` to `.env.local` for local development, and set the same
values in Vercel → Project → Settings → Environment Variables.

Analytics silently no-ops if `REACT_APP_POSTHOG_KEY` is unset, so the app runs
fine locally without it. Lead capture does require Supabase — without it, the
form correctly returns an error rather than pretending to succeed.

### 5. Run

```bash
npm install
npm start          # http://localhost:3000
npm run build
```

`/api/*` functions do not run under `npm start`. To exercise them locally:

```bash
npx vercel dev
```

---

## The PostHog funnel

Build this funnel in PostHog once events start arriving:

```
landing_viewed
  → form_started
    → analysis_completed          (analysis_failed = the drop-out branch)
      → lead_form_viewed
        → lead_submitted          (lead_failed = something broke)
```

Side branches worth watching:

| Event | Tells you |
|---|---|
| `analysis_failed` (`reason: suburb_not_found`) | How badly Melbourne-only data limits reach — and which suburbs to add first. The `query` property is the raw search term. |
| `premium_probe_clicked` → `premium_interest_submitted` | Willingness to pay, before payments exist |
| `feedback_submitted` | `wasUseful` and `wouldPay` — the qualitative read |

**No personal information is sent to PostHog.** Name, email and phone go to our
own database via `/api/lead` and nowhere else.

### Reading the results honestly

The lead business and the subscription business have very different bars:

- **Leads:** one buyer's-agent or negotiation engagement is worth thousands, so
  a handful of conversions is a real signal.
- **Subscriptions:** need volume. A few premium-probe clicks is not validation.

At a few hundred sessions, zero leads is meaningful but three-versus-one is
noise. Set your thresholds before you look at the data, and weight the
free-text feedback heavily — at this sample size it carries as much information
as the rates do.

---

## Layout

```
api/
  _lib.js        Shared helpers — Supabase insert, Resend email, validation, honeypot
  lead.js        POST /api/lead      — consultation requests
  interest.js    POST /api/interest  — premium price probe
  feedback.js    POST /api/feedback  — exit questions
src/
  App.jsx        The whole app: home → form → result, plus privacy
  lib/
    analytics.js PostHog wrapper (no-ops without a key; never sends PII)
    api.js       Typed-ish client for /api — resolves, never throws
supabase/
  schema.sql     Run once in the Supabase SQL editor
```

### A note on `vercel.json`

The SPA rewrite uses a negative lookahead:

```json
{ "source": "/((?!api/).*)", "destination": "/" }
```

The `(?!api/)` is load-bearing. The previous catch-all `/(.*)` rewrote *every*
path to the SPA, which would have swallowed `/api/*` the moment serverless
functions were added — every endpoint would have returned the HTML shell.

`vercel.json` is validated against a strict schema that rejects unknown
properties, so it cannot carry comments — not even a `"//"` key. Hence this note.

---

## Known limitations

These are understood and deliberate for Phase 0 — see the plan document before
"fixing" them:

- **Melbourne only.** 208 hardcoded suburb medians in `App.jsx`, with no source
  or date attached. Values are ageing.
- **Suburb-level estimates.** The model is a suburb median adjusted for bedrooms
  and land size. It cannot distinguish two houses on the same street, and the
  ±8% band is fixed regardless of how much data sits behind it.
- **No accounts, no persistence** between visits.
- **No real property data**, no comparable sales, no listings feed.
- The negotiation strategy is **template text, not AI**.

The disclaimer — "not a formal valuation" — is accurate and must stay.
