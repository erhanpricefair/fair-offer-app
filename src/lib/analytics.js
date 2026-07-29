// PostHog wrapper.
//
// Two rules this file enforces:
//
// 1. If REACT_APP_POSTHOG_KEY is absent, every function here is a silent no-op.
//    The app must run identically with no analytics configured — local dev,
//    a fork, or a key rotation should never break the product.
//
// 2. No personally identifying information is ever sent. Name, email and phone
//    go to our own database via /api/lead and nowhere else. What goes to
//    PostHog is property and funnel data: suburb, price, verdict, step reached.
//    Keep it that way — it is the difference between analytics and a privacy
//    problem.

import posthog from 'posthog-js';

const KEY = process.env.REACT_APP_POSTHOG_KEY;
const HOST = process.env.REACT_APP_POSTHOG_HOST || 'https://au.i.posthog.com';

let enabled = false;

export function initAnalytics() {
  if (enabled || !KEY) return;

  posthog.init(KEY, {
    api_host: HOST,
    person_profiles: 'always',
    capture_pageview: false, // we send our own, named funnel steps
    autocapture: false, // explicit events only — cleaner funnels, less noise
  });

  enabled = true;
}

export function track(event, properties = {}) {
  if (!enabled) return;
  try {
    posthog.capture(event, properties);
  } catch (err) {
    // Analytics must never break the app.
    console.warn('Analytics capture failed:', err);
  }
}

/**
 * The Phase 0 funnel, in order. Named so the PostHog funnel can be built
 * straight from this list without guesswork:
 *
 *   landing_viewed
 *     → form_started
 *       → analysis_completed   (or analysis_failed)
 *         → lead_form_viewed
 *           → lead_submitted   (or lead_failed)
 *
 * Side branches off analysis_completed:
 *   premium_probe_clicked → premium_interest_submitted
 *   feedback_submitted
 */
export const EVENTS = {
  LANDING_VIEWED: 'landing_viewed',
  FORM_STARTED: 'form_started',
  ANALYSIS_COMPLETED: 'analysis_completed',
  ANALYSIS_FAILED: 'analysis_failed',
  LEAD_FORM_VIEWED: 'lead_form_viewed',
  LEAD_SUBMITTED: 'lead_submitted',
  LEAD_FAILED: 'lead_failed',
  PREMIUM_PROBE_CLICKED: 'premium_probe_clicked',
  PREMIUM_INTEREST_SUBMITTED: 'premium_interest_submitted',
  FEEDBACK_SUBMITTED: 'feedback_submitted',
  PRIVACY_VIEWED: 'privacy_viewed',
};

/** Read UTM parameters so lead rows can be attributed to a campaign. */
export function getUtm() {
  if (typeof window === 'undefined') return {};
  const params = new URLSearchParams(window.location.search);
  const utm = {};
  ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'].forEach((k) => {
    const v = params.get(k);
    if (v) utm[k] = v.slice(0, 100);
  });
  return utm;
}
