// POST /api/lead — capture a consultation request.
//
// This replaces the old `mailto:` handoff, which lost every lead from a user
// without a configured mail client and showed a success screen regardless.
//
// The contract now is: the client shows success only if this returns 200, and
// this returns 200 only once the row is committed.

const {
  insertRow,
  sendEmail,
  isValidEmail,
  clean,
  toInt,
  guard,
  requestContext,
} = require('./_lib');

const VALID_CATEGORIES = [
  'negotiation',
  'mortgage_broker',
  'buyers_agent',
  'building_inspection',
  'conveyancer',
  'insurance',
];

function fmtPrice(n) {
  if (!n) return 'n/a';
  return `$${n.toLocaleString('en-AU')}`;
}

module.exports = async function handler(req, res) {
  const body = guard(req, res);
  if (!body) return;

  const name = clean(body.name, 120);
  const email = clean(body.email, 254);
  const phone = clean(body.phone, 40);

  if (!name) {
    return res.status(400).json({ error: 'Please enter your name.' });
  }
  if (!isValidEmail(email)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }

  // Consent is a hard requirement, not a default. Without it we have no lawful
  // basis to contact this person, so there is no point storing them.
  const consentText = clean(body.consentText, 1000);
  if (body.consentGiven !== true || !consentText) {
    return res
      .status(400)
      .json({ error: 'Please tick the consent box so we know we can contact you.' });
  }

  const category = VALID_CATEGORIES.includes(body.category) ? body.category : 'negotiation';
  const ctx = requestContext(req, body);

  const row = {
    name,
    email,
    phone,
    category,
    suburb: clean(body.suburb, 120),
    property_type: clean(body.propertyType, 40),
    bedrooms: toInt(body.bedrooms),
    land_size: clean(body.landSize, 40),
    asking_price: toInt(body.askingPrice),
    fair_value_low: toInt(body.fairValueLow),
    fair_value_high: toInt(body.fairValueHigh),
    verdict: clean(body.verdict, 40),
    engine_version: clean(body.engineVersion, 20),
    consent_given: true,
    consent_text: consentText,
    consent_at: new Date().toISOString(),
    source: clean(body.source, 60) || 'web',
    ...ctx,
  };

  let lead;
  try {
    lead = await insertRow('leads', row);
  } catch (err) {
    // Log the detail server-side; return something a human can act on.
    console.error('Lead insert failed:', err);
    return res.status(500).json({
      error:
        'Something went wrong saving your request. Please email erhan@newpfproperty.com.au directly.',
    });
  }

  // Fire-and-report. A failed email does not fail the request — the lead is saved.
  const notified = await sendEmail({
    subject: `Fair Offer lead — ${name} (${row.suburb || 'unknown suburb'})`,
    text: [
      `New consultation request from the Fair Offer app.`,
      ``,
      `Name:     ${name}`,
      `Email:    ${email}`,
      `Phone:    ${phone || 'Not provided'}`,
      `Category: ${category}`,
      ``,
      `Property`,
      `  Suburb:      ${row.suburb || 'n/a'}`,
      `  Type:        ${row.property_type || 'n/a'}`,
      `  Bedrooms:    ${row.bedrooms ?? 'n/a'}`,
      `  Land size:   ${row.land_size || 'n/a'}`,
      `  Asking:      ${fmtPrice(row.asking_price)}`,
      `  Fair range:  ${fmtPrice(row.fair_value_low)} – ${fmtPrice(row.fair_value_high)}`,
      `  Verdict:     ${row.verdict || 'n/a'}`,
      ``,
      `Consented to contact at ${row.consent_at}`,
      `Lead ID: ${lead && lead.id}`,
    ].join('\n'),
  });

  if (!notified) {
    console.warn(`Lead ${lead && lead.id} saved but notification email failed.`);
  }

  return res.status(200).json({ ok: true, id: lead && lead.id });
};
