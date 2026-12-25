import { useEffect, useState } from "react";
import LeadForm, { hasPack } from "./LeadForm";
import { stampDuty, RATES_CHECKED } from "./duty";

const money = (n) => `$${n.toLocaleString("en-AU")}`;

function DutyCalculator() {
  const [price, setPrice] = useState("");
  const [buyer, setBuyer] = useState("home");
  const value = parseInt(price.replace(/\.\d*$/, "").replace(/\D/g, ""), 10) || 0;
  const r = value >= 10000 ? stampDuty(value, buyer) : null;
  return (
    <div className="form">
      <h2>Stamp duty calculator</h2>
      <label>Purchase price<input inputMode="numeric" placeholder="650000" value={price} onChange={(e) => setPrice(e.target.value)} /></label>
      <label>You're buying
        <select value={buyer} onChange={(e) => setBuyer(e.target.value)}>
          <option value="home">A home to live in</option>
          <option value="first">My first home, to live in</option>
          <option value="invest">An investment or holiday home</option>
        </select>
      </label>
      <div role="status">
        {r && <dl className="figures">
          <div><dt>Purchase price</dt><dd>{money(value)}</dd></div>
          <div><dt>Estimated stamp duty</dt><dd>{money(r.duty)}</dd></div>
          {r.saving > 0 && <div><dt>Saved by the concession</dt><dd>{money(r.saving)}</dd></div>}
        </dl>}
      </div>
      {buyer === "first" && <p className="small">You need to meet the State Revenue Office's first home rules, including living there for at least 12 months.</p>}
      <p className="small">An estimate for Victoria, using rates checked on {RATES_CHECKED}. It leaves out off-the-plan and concession card reductions, and the extra 8% foreign buyers pay. Confirm the amount with your conveyancer or the <a href="https://www.sro.vic.gov.au/land-transfer-duty">State Revenue Office</a>.</p>
    </div>
  );
}

export default function BuyerPack() {
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(hasPack()), []); // after load, so the first render matches the prerendered page

  if (open) return (
    <main className="wrap split">
      <div>
        <h1>Your free buyer pack</h1>
        <p className="lead">Work out your stamp duty here, and save both guides for later.</p>
        <h2>Conveyancing checklist</h2>
        <p>What to do before you sign, after you sign and before settlement.</p>
        <p><a href="/pack/conveyancing-checklist.pdf" download>Download the checklist (PDF)</a></p>
        <h2>What happens at settlement</h2>
        <p>Who does what on the day, what you pay and when you get the keys.</p>
        <p><a href="/pack/what-happens-at-settlement.pdf" download>Download the settlement guide (PDF)</a></p>
        <p className="note">A conveyancer will contact you on the number you gave us. If you have found a place, have the contract of sale and Section 32 ready.</p>
      </div>
      <DutyCalculator />
    </main>
  );

  return (
    <main className="wrap split">
      <article>
        <h1>Free pack for Victorian home buyers</h1>
        <p className="lead">Know what you'll pay and what happens next, before you commit to a property.</p>
        <ul>
          <li><strong>Stamp duty calculator.</strong> See the estimated duty for a first home, a home to live in or an investment.</li>
          <li><strong>Conveyancing checklist.</strong> What to do from finding a property to collecting the keys.</li>
          <li><strong>What happens at settlement.</strong> A short guide to the day itself.</li>
        </ul>
        <p>Fill in the form and the pack opens on this page straight away. A conveyancer we work with will also contact you about your property.</p>
      </article>
      <LeadForm heading="Get the free pack" button="Open my free pack" notes="Asked for the free buyer pack" onSent={() => { setOpen(true); window.scrollTo(0, 0); }} />
    </main>
  );
}
