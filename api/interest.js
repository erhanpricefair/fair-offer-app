// POST /api/interest — record a click on the "full report" price probe.
//
// Measures willingness to pay before payments exist. Nothing is charged and the
// UI says so plainly: this is a waitlist, not a purchase.
//
// price_shown is stored in cents so that an A/B price test later is unambiguous.

const { insertRow, isValidEmail, clean, toInt, guard } = require('./_lib');

module.exports = async function handler(req, res) {
  const body = guard(req, res);
  if (!body) return;

  const priceShown = toInt(body.priceShown);
  if (priceShown === null || priceShown <= 0) {
    return res.status(400).json({ error: 'Missing price.' });
  }

  // Email is optional here — a click alone is signal worth recording. But if
  // one is supplied it has to be real, otherwise the waitlist is useless.
  const email = clean(body.email, 254);
  if (email && !isValidEmail(email)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }

  try {
    await insertRow('premium_interest', {
      email,
      price_shown: priceShown,
      suburb: clean(body.suburb, 120),
      asking_price: toInt(body.askingPrice),
      verdict: clean(body.verdict, 40),
    });
  } catch (err) {
    console.error('Premium interest insert failed:', err);
    return res.status(500).json({ error: 'Could not save that — please try again.' });
  }

  return res.status(200).json({ ok: true });
};
