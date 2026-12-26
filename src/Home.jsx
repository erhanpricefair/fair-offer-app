import { useState } from "react";
import LeadForm, { Jump } from "./LeadForm";
import { BEDROOM_ADJUSTMENTS, LAND_ADJUSTMENTS, LAND_LABELS, findSuburb, fmt, cap, getPricePosition, getPoints, getRisks } from "./priceData";
import { property, load, save } from "./savedHomes";

const round = (n) => Math.round(n / 1000) * 1000;

export default function Home() {
  const [form, setForm] = useState({ suburb: "", propertyType: "house", bedrooms: "3", landSize: "300to500", listingPrice: "" });
  const [r, setR] = useState(null);
  const [error, setError] = useState("");
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const analyse = (e) => {
    e.preventDefault(); setError("");
    const found = findSuburb(form.suburb);
    if (!found) return setError("We don't have that suburb. Try one like Hawthorn, Bentleigh or Frankston.");
    const { key, data } = found, house = form.propertyType === "house";
    const base = house ? data.house : data.unit;
    if (!base) return setError("We don't have figures for that property type in this suburb.");
    const listing = parseInt(form.listingPrice.replace(/[^0-9]/g, ""), 10);
    if (!listing || listing < 100000) return setError("Enter the full asking price, such as 850000.");
    const mid = round(base * (1 + (BEDROOM_ADJUSTMENTS[form.bedrooms] || 0) + (house ? LAND_ADJUSTMENTS[form.landSize] : 0)));
    const low = round(mid * 0.92), high = round(mid * 1.08), open = round(low * 0.97), walk = round(high * 1.03);
    const pos = getPricePosition(listing, low, high);
    setR({ suburb: cap(key).replace(/ (\w)/g, (m) => m.toUpperCase()), low, high, open, walk, pos, listing,
      points: getPoints(listing, low, high),
      risks: getRisks(listing, high),
      what: `${form.bedrooms} bed ${form.propertyType}${house ? `, ${LAND_LABELS[form.landSize]}` : ""}` });
    window.scrollTo(0, 0);
  };

  const track = () => {
    if (save([property({ suburb: r.suburb, price: r.listing, notes: `${r.what}. Rough value range ${fmt(r.low)} to ${fmt(r.high)}.` }), ...load()])) window.location.href = "/tracker";
    else setError("Your browser is blocking storage, so we can't save this property.");
  };

  if (r) return (
    <main className="wrap split">
      <div>
        <button className="link" onClick={() => setR(null)}>Check another property</button>
        <p className="muted">{r.suburb}, {r.what}. Asking {fmt(r.listing)}.</p>
        <h1 style={{ color: r.pos.color }}>{r.pos.label}</h1>
        <dl className="figures">
          <div><dt>Rough value range</dt><dd>{fmt(r.low)} to {fmt(r.high)}</dd></div>
          <div><dt>Possible opening offer</dt><dd>{fmt(r.open)}</dd></div>
          <div><dt>Possible upper limit</dt><dd>{fmt(r.walk)}</dd></div>
        </dl>
        <Jump>Get the contract checked</Jump>
        <p className="note">This is a rough guide built from fixed suburb figures that may be out of date. It isn't a valuation. Check recent sales before you decide on a price.</p>
        <p><button className="link" onClick={track}>Save to my property tracker</button></p>
        {error && <p role="alert">{error}</p>}
        <h2>Points to think about</h2>
        <ul>{r.points.map((x) => <li key={x}>{x}</li>)}</ul>
        <h2>Watch for</h2>
        <ul>{r.risks.map((x) => <li key={x}>{x}</li>)}</ul>
      </div>
      <LeadForm suburb={r.suburb} tool="Price check" notes={`Price check: ${r.what}, asking ${fmt(r.listing)}`} heading="Get the contract checked before you offer" />
    </main>
  );

  return (
    <main>
      <section className="hero"><div className="wrap split">
        <div>
          <h1>Found a place in Melbourne? Check it before you sign.</h1>
          <p className="lead">See whether the asking price looks fair, then have a conveyancer check the contract before you make an offer or bid.</p>
          <p><a className="onDark" href="/contract-check">Skip to the contract check</a></p>
          <p>Selling? <a className="onDark" href="/selling">Work out your selling costs</a></p>
        </div>
        <form className="form" onSubmit={analyse}>
          <h2>Is the asking price fair?</h2>
          <label>Melbourne suburb<input required value={form.suburb} onChange={set("suburb")} /></label>
          <div className="pair">
            <label>Property type<select value={form.propertyType} onChange={set("propertyType")}><option value="house">House</option><option value="unit">Unit</option></select></label>
            <label>Bedrooms<select value={form.bedrooms} onChange={set("bedrooms")}>{[1, 2, 3, 4, 5].map((n) => <option key={n}>{n}</option>)}</select></label>
          </div>
          {form.propertyType === "house" && <label>Land size<select value={form.landSize} onChange={set("landSize")}>{Object.entries(LAND_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>}
          <label>Asking price<input required inputMode="numeric" value={form.listingPrice} onChange={set("listingPrice")} /></label>
          {error && <p className="error" role="alert">{error}</p>}
          <button className="btn">Check the price</button>
        </form>
      </div></section>
      <section className="wrap split even">
        <div>
          <h2>Buying</h2>
          <ul className="links">
            <li><a href="/stamp-duty">Stamp duty calculator</a><span>See what you'll pay, including first home savings</span></li>
            <li><a href="/offer-guide">Auction and private sale guide</a><span>How to make your offer, and when to inspect</span></li>
            <li><a href="/tracker">Property tracker</a><span>Keep every place, date and note together</span></li>
            <li><a href="/buyer-pack">Free buyer pack</a><span>Conveyancing checklist and settlement guide</span></li>
          </ul>
        </div>
        <div>
          <h2>Selling</h2>
          <ul className="links">
            <li><a href="/selling">Selling cost calculator</a><span>See your costs, compare ways to sell and plan the sale</span></li>
            <li><a href="/section-32">Section 32 checklist</a><span>What you need before a buyer can sign</span></li>
            <li><a href="/conveyancing-cost">Conveyancing costs</a><span>What to expect, and what to ask</span></li>
          </ul>
        </div>
      </section>
      <section className="wrap narrow">
        <h2>How it works</h2>
        <ol>
          <li>Use any tool for free. You see the result straight away.</li>
          <li>If you want help, send us your details for a free conveyancing quote.</li>
          <li>We pass them to a conveyancer we work with, who calls you and explains what's needed. You decide what happens next.</li>
        </ol>
      </section>
    </main>
  );
}
