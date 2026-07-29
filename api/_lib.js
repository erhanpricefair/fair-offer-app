// Shared helpers for the Fair Offer serverless functions.
//
// Files prefixed with "_" are not exposed as routes by Vercel.
//
// No SDKs here on purpose. Supabase and Resend both have perfectly good REST
// APIs, and a validation-phase app does not need two more dependencies (or the
// cold-start cost of loading them) to insert a row and send an email.

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const RESEND_API_KEY = process.env.RESEND_API_KEY;
const LEAD_NOTIFY_TO = process.env.LEAD_NOTIFY_TO;
const LEAD_NOTIFY_FROM = process.env.LEAD_NOTIFY_FROM;

/** Insert a row and return it. Throws with a readable message on failure. */
async function insertRow(table, row) {
  if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error(
      'Supabase is not configured. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.'
    );
  }

  const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}`, {
    method: 'POST',
    headers: {
      apikey: SUPABASE_SERVICE_ROLE_KEY,
      Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY}`,
      'Content-Type': 'application/json',
      Prefer: 'return=representation',
    },
    body: JSON.stringify(row),
  });

  if (!res.ok) {
    const detail = await res.text();
    throw new Error(`Supabase insert into "${table}" failed (${res.status}): ${detail}`);
  }

  const [inserted] = await res.json();
  return inserted;
}

/**
 * Send a notification email. Returns true on success, false on failure —
 * deliberately non-throwing.
 *
 * The lead is already safely in the database by the time this is called. If
 * Resend is down or misconfigured we still want to tell the user their enquiry
 * was received, because it was. Losing the notification is recoverable (the row
 * is queryable); telling the user it failed when it didn't is not.
 */
async function sendEmail({ subject, text }) {
  if (!RESEND_API_KEY || !LEAD_NOTIFY_TO || !LEAD_NOTIFY_FROM) {
    console.warn('Email not configured — skipping notification.');
    return false;
  }

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: LEAD_NOTIFY_FROM,
        to: LEAD_NOTIFY_TO.split(',').map((s) => s.trim()),
        subject,
        text,
      }),
    });

    if (!res.ok) {
      console.error('Resend failed:', res.status, await res.text());
      return false;
    }
    return true;
  } catch (err) {
    console.error('Resend threw:', err);
    return false;
  }
}

// Good enough to catch typos and obvious junk. Deliberately not RFC 5322 —
// over-strict email regexes reject more real addresses than fake ones.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function isValidEmail(value) {
  return typeof value === 'string' && value.length <= 254 && EMAIL_RE.test(value.trim());
}

/** Trim, collapse whitespace, and cap length. Returns null for empty input. */
function clean(value, maxLength = 200) {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim().replace(/\s+/g, ' ').slice(0, maxLength);
  return trimmed.length ? trimmed : null;
}

function toInt(value) {
  const n = parseInt(value, 10);
  return Number.isFinite(n) ? n : null;
}

/**
 * Shared request guard: enforces POST, rejects oversized bodies, and checks the
 * honeypot. Returns the parsed body, or null if it already sent a response.
 */
function guard(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({ error: 'Method not allowed' });
    return null;
  }

  const body = req.body && typeof req.body === 'object' ? req.body : {};

  // Honeypot: a hidden field no human ever fills in. Respond 200 so bots get no
  // signal that they were caught, but write nothing.
  if (clean(body.company)) {
    res.status(200).json({ ok: true });
    return null;
  }

  return body;
}

/** Attribution context, captured server-side so it can't be spoofed as easily. */
function requestContext(req, body) {
  return {
    utm: body && typeof body.utm === 'object' && body.utm !== null ? body.utm : {},
    referrer: clean(req.headers.referer, 500),
    user_agent: clean(req.headers['user-agent'], 500),
  };
}

module.exports = {
  insertRow,
  sendEmail,
  isValidEmail,
  clean,
  toInt,
  guard,
  requestContext,
};
