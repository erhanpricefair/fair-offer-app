// Victorian land transfer (stamp) duty. Source: sro.vic.gov.au, "Land transfer duty" current rates.
// Review whenever Victoria changes its rates. A higher first home threshold has been proposed from 1 July 2027.
export const RATES_CHECKED = "25 December 2026";

const general = (v) =>
  v <= 25000 ? v * 0.014
  : v <= 130000 ? 350 + (v - 25000) * 0.024
  : v <= 960000 ? 2870 + (v - 130000) * 0.06
  : v <= 2000000 ? v * 0.055
  : 110000 + (v - 2000000) * 0.065;

// Lower rates for a home you'll live in, only up to $550,000.
const ownHome = (v) =>
  v <= 130000 || v > 550000 ? general(v)
  : v <= 440000 ? 2870 + (v - 130000) * 0.05
  : 18370 + (v - 440000) * 0.06;

// First home: nothing up to $600,000, then phased in to the full amount at $750,000.
const firstHome = (v) =>
  v <= 600000 ? 0 : v < 750000 ? (general(v) * (v - 600000)) / 150000 : general(v);

// Rounded to 6 places first so floating point error can't drop a dollar.
const dollars = (n) => Math.floor(Number(n.toFixed(6)));

export function stampDuty(price, buyer) {
  const duty = dollars({ first: firstHome, home: ownHome, invest: general }[buyer](price));
  return { duty, saving: dollars(general(price)) - duty };
}
