// The buyer's saved properties. Everything stays in this browser: nothing is sent to us.
const KEY = "fo-tracker";
const HANDOFF = "fo-lead";

export const STAGES = ["Looking", "Making an offer or bidding", "Signed", "Settled", "Passed on"];
export const DATES = { inspection: "Inspection", auction: "Auction or offer", finance: "Finance due", settlement: "Settlement" };
export const STEPS = {
  contract: "Got the contract and Section 32",
  checked: "Conveyancer has checked them",
  building: "Building and pest inspection done",
  preapproval: "Loan pre-approval is current",
  sent: "Signed contract sent to conveyancer and lender",
  deposit: "Deposit paid",
  approved: "Loan formally approved",
  insurance: "Building insurance sorted",
  final: "Final inspection done",
  money: "Money ready for settlement",
};

const str = (v, max) => (typeof v === "string" ? v.slice(0, max) : "");
const isDate = (v) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v);

// Fills gaps and drops anything unexpected, so an old or edited file can't break the page.
export const property = (p = {}) => ({
  id: str(p.id, 60) || `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`,
  address: str(p.address, 120),
  suburb: str(p.suburb, 80),
  price: Number.isFinite(p.price) && p.price > 0 ? Math.round(p.price) : 0,
  stage: STAGES.includes(p.stage) ? p.stage : STAGES[0],
  notes: str(p.notes, 4000),
  dates: Object.fromEntries(Object.keys(DATES).filter((k) => isDate(p.dates?.[k])).map((k) => [k, p.dates[k]])),
  done: Array.isArray(p.done) ? Object.keys(STEPS).filter((k) => p.done.includes(k)) : [],
});

export const parse = (text) => {
  const list = JSON.parse(text);
  if (!Array.isArray(list)) throw new Error("not a tracker file");
  return list.filter((p) => p && typeof p === "object").map(property);
};
export const load = () => { try { return parse(localStorage.getItem(KEY) || "[]"); } catch { return []; } };
export const save = (list) => { try { localStorage.setItem(KEY, JSON.stringify(list)); return true; } catch { return false; } };

export const title = (p) => p.address || p.suburb || "Unnamed property";
export const isOpen = (p) => p.stage !== "Settled" && p.stage !== "Passed on";

const at = (iso) => { const [y, m, d] = iso.split("-").map(Number); return new Date(y, m - 1, d); };
export const daysUntil = (iso, now = new Date()) => Math.round((at(iso) - new Date(now.getFullYear(), now.getMonth(), now.getDate())) / 86400000);
export const showDate = (iso) => at(iso).toLocaleDateString("en-AU", { weekday: "short", day: "numeric", month: "short" });
export const inDays = (n) => (n === 0 ? "today" : n === 1 ? "tomorrow" : n < 0 ? `${-n} day${n === -1 ? "" : "s"} ago` : `in ${n} days`);
export const upcoming = (list, now) => list.filter(isOpen)
  .flatMap((p) => Object.entries(p.dates).map(([k, iso]) => ({ p, k, iso, days: daysUntil(iso, now) })))
  .filter((x) => x.days >= 0).sort((a, b) => a.days - b.days);

const compact = (iso, add = 0) => { const d = at(iso); d.setDate(d.getDate() + add); return `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`; };
const eventName = (p, k) => `${DATES[k]}: ${title(p)}`;
export const googleLink = (p, k) => `https://calendar.google.com/calendar/render?${new URLSearchParams({ action: "TEMPLATE", text: eventName(p, k), dates: `${compact(p.dates[k])}/${compact(p.dates[k], 1)}` })}`;

// Calendar file with an alert the morning before each date.
export const calendar = (p) => {
  const esc = (s) => s.replace(/[\\;,]/g, "\\$&").replace(/\r?\n/g, " ");
  const stamp = new Date().toISOString().replace(/[-:]|\.\d+/g, "");
  const events = Object.keys(p.dates).flatMap((k) => ["BEGIN:VEVENT", `UID:${p.id}-${k}@fairofferapp.com.au`, `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${compact(p.dates[k])}`, `DTEND;VALUE=DATE:${compact(p.dates[k], 1)}`, `SUMMARY:${esc(eventName(p, k))}`,
    "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${esc(eventName(p, k))}`, "TRIGGER:-PT15H", "END:VALARM", "END:VEVENT"]);
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Fair Offer//Buyer tracker//EN", ...events, "END:VCALENDAR"]
    .map((l) => l.match(/.{1,36}/gu).join("\r\n ")).join("\r\n") + "\r\n";
};

// Carries a property to the contract check form on this device. The buyer still has to send it.
export const handOff = (p) => {
  const { auction } = p.dates, soon = auction && daysUntil(auction) >= 0 && daysUntil(auction) <= 14;
  const lead = {
    suburb: p.suburb,
    stage: p.stage === "Signed" ? "Already signed a contract" : soon ? "Signing or bidding within 2 weeks" : "Within 3 months",
    notes: [p.address, p.price && `asking $${p.price.toLocaleString("en-AU")}`, auction && `auction or offer ${showDate(auction)}`].filter(Boolean).join(", "),
  };
  try { sessionStorage.setItem(HANDOFF, JSON.stringify(lead)); } catch { /* the form just opens empty */ }
};
export const takeHandOff = () => {
  try { const v = JSON.parse(sessionStorage.getItem(HANDOFF)); sessionStorage.removeItem(HANDOFF); return v; } catch { return null; }
};
