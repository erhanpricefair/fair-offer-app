import { useState } from "react";
import LeadForm, { Jump } from "./LeadForm";
import { stampDuty, RATES_CHECKED } from "./duty";

export const money = (n) => `$${Math.round(n).toLocaleString("en-AU")}`;
export const toNumber = (s) => parseInt(String(s).replace(/\.\d*$/, "").replace(/\D/g, ""), 10) || 0;

// About what the conveyancer we refer people to charges for a standard purchase or sale, and what to budget with extras.
export const CONVEYANCING_FEE = 1400;
export const CONVEYANCING_BUDGET = 1800;

const Figures = ({ rows }) => <dl className="figures">{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>;
const Money = ({ label, ...p }) => <label>{label}<input inputMode="numeric" {...p} /></label>;

const BUYERS = { home: "A home to live in", first: "My first home, to live in", pension: "A home to live in, with a pension or concession card", invest: "An investment or holiday home" };

export function DutyCalculator({ onResult }) {
  const [price, setPrice] = useState("");
  const [buyer, setBuyer] = useState("home");
  const [foreign, setForeign] = useState(false);
  const work = (p, b, f) => {
    const value = toNumber(p);
    if (value < 10000) return null;
    const extra = f && (b === "home" || b === "invest") ? Math.floor(value * 0.08) : 0;
    const r = stampDuty(value, b === "pension" ? "first" : b);
    return { value, extra, saving: r.saving, duty: r.duty + extra, buyer: BUYERS[b] + (extra ? ", foreign buyer" : "") };
  };
  const change = (p, b, f) => { setPrice(p); setBuyer(b); setForeign(f); onResult?.(work(p, b, f)); };
  const r = work(price, buyer, foreign);
  return (
    <div className="form">
      <h2>Stamp duty calculator</h2>
      <Money label="Purchase price" placeholder="650000" value={price} onChange={(e) => change(e.target.value, buyer, foreign)} />
      <label>You're buying
        <select value={buyer} onChange={(e) => change(price, e.target.value, foreign)}>{Object.entries(BUYERS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
      </label>
      {(buyer === "home" || buyer === "invest") && <label className="check"><input type="checkbox" checked={foreign} onChange={(e) => change(price, buyer, e.target.checked)} /><span>I'm a foreign buyer</span></label>}
      <div role="status">{r && <Figures rows={[["Purchase price", money(r.value)], ["Estimated stamp duty", money(r.duty)], r.extra > 0 && ["Includes foreign buyer duty", money(r.extra)], r.saving > 0 && ["Saved by the concession", money(r.saving)]].filter(Boolean)} />}</div>
      {r && onResult && <Jump>Get a free conveyancing quote</Jump>}
      {buyer === "first" && <p className="small">You need to meet the State Revenue Office's first home rules, including living there for at least 12 months.</p>}
      {buyer === "pension" && <p className="small">You need an eligible card and must meet the State Revenue Office's rules. You can't claim this and the first home saving on the same purchase.</p>}
      <p className="small">An estimate for Victoria, using rates checked on {RATES_CHECKED}. Buying off the plan can cut the duty further. Confirm the amount with your conveyancer or the <a href="https://www.sro.vic.gov.au/land-transfer-duty">State Revenue Office</a>.</p>
    </div>
  );
}

export function StampDuty() {
  const [r, setR] = useState(null);
  return (
    <main className="wrap split even">
      <div>
        <h1>How much stamp duty will you pay in Victoria?</h1>
        <p className="lead">Enter the price to see an estimate, including first home and concession card savings.</p>
        <DutyCalculator onResult={setR} />
      </div>
      {r ? <LeadForm tool="Stamp duty calculator" notes={`${r.buyer}, ${money(r.value)}, estimated duty ${money(r.duty)}`} heading="Next, get the contract checked" button="Get my free quote" /> :
        <div>
          <h2>How it works in Victoria</h2>
          <ul>
            <li><strong>First home:</strong> no duty up to $600,000, and a reduced amount up to $750,000.</li>
            <li><strong>Pension or concession card:</strong> the same limits can apply, if you qualify.</li>
            <li><strong>A home to live in:</strong> lower rates apply up to $550,000.</li>
            <li><strong>Investments:</strong> the general rates apply at every price.</li>
          </ul>
          <p>Duty is worked out on the price or the market value, whichever is higher. It's usually paid at settlement.</p>
        </div>}
    </main>
  );
}

export function ConveyancingCost() {
  const [side, setSide] = useState("Buying");
  const [type, setType] = useState("House");
  return (
    <main className="wrap split even">
      <div>
        <h1>What does conveyancing cost in Melbourne?</h1>
        <p className="lead">For a standard home, budget {money(CONVEYANCING_FEE)} to {money(CONVEYANCING_BUDGET)}, whether you're buying or selling.</p>
        <Jump>Get a free quote</Jump>
        <div className="form">
          <h2>Cost estimate</h2>
          <div className="pair">
            <label>You're<select value={side} onChange={(e) => setSide(e.target.value)}><option>Buying</option><option>Selling</option></select></label>
            <label>Property<select value={type} onChange={(e) => setType(e.target.value)}><option>House</option><option>Unit or townhouse</option><option>Off the plan</option></select></label>
          </div>
          <div role="status"><Figures rows={[["Conveyancer's fee", `around ${money(CONVEYANCING_FEE)}`], ["Allow for searches, certificates and other extras", `up to ${money(CONVEYANCING_BUDGET - CONVEYANCING_FEE)}`], ["Budget", `up to ${money(CONVEYANCING_BUDGET)}`]]} /></div>
          {side === "Selling" && <p className="small">Selling includes preparing your Section 32.{type === "Unit or townhouse" && " Your owners corporation charges for its certificate, so ask what it costs."}</p>}
          {side === "Buying" && <p className="small">Stamp duty is separate. <a href="/stamp-duty">Work out your stamp duty</a>.</p>}
          {type === "Off the plan" && <p className="small">Off-the-plan contracts are longer and take more work, so the fee is often higher.</p>}
          <p className="small">An estimate only. Fees vary with the property and the work involved, so get a written quote before you go ahead.</p>
        </div>
        <h2>Is that a normal price?</h2>
        <p>Yes. Published Melbourne guides for 2026 put most standard purchases and sales at about $1,000 to $2,200 all up. A very low advertised price may leave out searches, certificates or the online settlement fee.</p>
        <h2>What to ask before you choose</h2>
        <ul>
          <li>Is the fee fixed, and does it include GST?</li>
          <li>Which searches, certificates and settlement fees are extra?</li>
          <li>Who will handle my file, and how do I reach them?</li>
          <li>{side === "Buying" ? "Is checking a contract before I sign included?" : "Is preparing the Section 32 and contract included?"}</li>
        </ul>
      </div>
      <LeadForm key={side} side={side} tool="Conveyancing cost estimate" notes={`${side}, ${type.toLowerCase()}, shown a budget of ${money(CONVEYANCING_FEE)} to ${money(CONVEYANCING_BUDGET)}`} />
    </main>
  );
}

export function SellingCosts({ onResult }) {
  const [f, setF] = useState({ price: "", rate: "2", marketing: "7,000", styling: "3,000", legal: CONVEYANCING_BUDGET.toLocaleString("en-AU"), loan: "500" });
  const work = (x) => {
    const price = toNumber(x.price), rate = parseFloat(x.rate);
    if (price < 50000 || !(rate >= 0 && rate <= 10)) return null;
    const agent = (price * rate) / 100;
    const total = agent + toNumber(x.marketing) + toNumber(x.styling) + toNumber(x.legal) + toNumber(x.loan);
    return { price, agent, total, left: price - total };
  };
  const set = (k) => (e) => { const x = { ...f, [k]: e.target.value }; setF(x); onResult?.(work(x)); };
  const r = work(f);
  return (
    <div className="form">
      <h2>Selling cost calculator</h2>
      <Money label="Expected sale price" placeholder="900000" value={f.price} onChange={set("price")} />
      <div className="pair">
        <label>Agent commission (%)<input inputMode="decimal" value={f.rate} onChange={set("rate")} /></label>
        <Money label="Marketing ($)" value={f.marketing} onChange={set("marketing")} />
        <Money label="Styling and repairs ($)" value={f.styling} onChange={set("styling")} />
        <Money label="Conveyancing ($)" value={f.legal} onChange={set("legal")} />
      </div>
      <Money label="Closing your home loan ($)" value={f.loan} onChange={set("loan")} />
      <div role="status">{r && <Figures rows={[["Agent commission", money(r.agent)], ["Total selling costs", money(r.total)], ["Left before your loan and any tax", money(r.left)]]} />}</div>
      {r && <Jump>Speak to a conveyancer</Jump>}
      <p className="small">We've filled in rough starting figures. Melbourne commissions are commonly about 1.6% to 2.5% and can be negotiated. Marketing often runs from $3,000 to $8,000. Replace them with your own quotes, and check whether each one includes GST.</p>
    </div>
  );
}
