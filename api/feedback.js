// POST /api/feedback — the two exit questions on the result screen.
//
// At Phase 0 sample sizes the qualitative answers here are worth as much as the
// conversion rates. "Useful but I'd never pay" and "not useful" point at very
// different products.

const { insertRow, clean, guard } = require('./_lib');

module.exports = async function handler(req, res) {
  const body = guard(req, res);
  if (!body) return;

  const wasUseful = typeof body.wasUseful === 'boolean' ? body.wasUseful : null;
  const wouldPay = clean(body.wouldPay, 60);
  const comment = clean(body.comment, 1000);

  if (wasUseful === null && !wouldPay && !comment) {
    return res.status(400).json({ error: 'Nothing to record.' });
  }

  try {
    await insertRow('feedback', {
      was_useful: wasUseful,
      would_pay: wouldPay,
      comment,
      suburb: clean(body.suburb, 120),
      verdict: clean(body.verdict, 40),
    });
  } catch (err) {
    console.error('Feedback insert failed:', err);
    return res.status(500).json({ error: 'Could not save that.' });
  }

  return res.status(200).json({ ok: true });
};
