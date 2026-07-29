-- Fair Offer — Phase 0 validation schema
--
-- Run this once in the Supabase SQL editor (Dashboard → SQL Editor → New query).
-- Deliberately minimal: this exists to measure demand, not to be the final schema.
-- The full product schema is in docs/FAIROFFER_AI_PLAN.md §3.
--
-- Security posture: RLS is enabled on every table with NO policies defined.
-- In Supabase that means the anon/public key can read and write nothing at all.
-- Only the service_role key (used server-side in /api, never shipped to the
-- browser) can touch these tables. That is intentional — leads are PII.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Leads: someone asked to be contacted about a property.
-- ---------------------------------------------------------------------------
create table if not exists leads (
  id                uuid primary key default gen_random_uuid(),

  -- Contact details
  name              text        not null,
  email             text        not null,
  phone             text,
  category          text        not null default 'negotiation',

  -- The property they were looking at when they asked
  suburb            text,
  property_type     text,
  bedrooms          smallint,
  land_size         text,
  asking_price      integer,
  fair_value_low    integer,
  fair_value_high   integer,
  verdict           text,
  engine_version    text,

  -- Consent. Storing the exact wording shown (not just a boolean) is what makes
  -- an Australian Privacy Principles response possible a year from now.
  consent_given     boolean     not null,
  consent_text      text        not null,
  consent_at        timestamptz not null,

  -- Handling
  status            text        not null default 'new',
    -- new | contacted | qualified | converted | lost

  -- Attribution
  source            text,
  utm               jsonb       not null default '{}',
  referrer          text,
  user_agent        text,

  created_at        timestamptz not null default now()
);

create index if not exists leads_created_at_idx on leads (created_at desc);
create index if not exists leads_status_idx     on leads (status);

alter table leads enable row level security;

-- ---------------------------------------------------------------------------
-- Premium interest: clicked the "full report" probe.
--
-- This measures willingness to pay BEFORE we build payments. Nothing is
-- charged; the UI is explicit that it is a waitlist.
-- ---------------------------------------------------------------------------
create table if not exists premium_interest (
  id            uuid primary key default gen_random_uuid(),
  email         text,
  price_shown   integer     not null,   -- cents, so a price test is unambiguous
  suburb        text,
  asking_price  integer,
  verdict       text,
  created_at    timestamptz not null default now()
);

create index if not exists premium_interest_created_at_idx
  on premium_interest (created_at desc);

alter table premium_interest enable row level security;

-- ---------------------------------------------------------------------------
-- Feedback: the two exit questions on the result screen.
-- ---------------------------------------------------------------------------
create table if not exists feedback (
  id            uuid primary key default gen_random_uuid(),
  was_useful    boolean,
  would_pay     text,           -- free text: "nothing", "$20", "$50" ...
  comment       text,
  suburb        text,
  verdict       text,
  created_at    timestamptz not null default now()
);

create index if not exists feedback_created_at_idx on feedback (created_at desc);

alter table feedback enable row level security;
