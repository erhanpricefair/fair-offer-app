import { useState } from "react";
import LeadForm, { Jump } from "./LeadForm";
import { SellingCosts, money } from "./tools";

const WAYS = [
  ["", "Auction", "Private sale with an agent", "Selling it yourself"],
  ["Time to sell", "Set date, often after 4 to 5 weeks of advertising", "Open-ended", "Open-ended, and up to you"],
  ["Main costs", "Commission, marketing and sometimes an auctioneer", "Commission and marketing", "Advertising and your time, with no commission"],
  ["Price shown to buyers", "Your reserve must be published at least 7 days before", "An asking price or range", "You set the price"],
  ["Can the buyer change their mind?", "No cooling-off period", "Often, for three clear business days", "Often, for three clear business days"],
  ["Certainty", "High once the hammer falls. It may not sell on the day", "Offers may depend on finance or an inspection", "Same as a private sale, and you check the buyer yourself"],
  ["Effort", "Agent runs it. Open homes in a short burst", "Agent runs it. Open homes until it sells", "You handle enquiries, open homes and negotiation"],
];

export function Selling() {
  const [r, setR] = useState(null);
  return (
    <main>
      <div className="wrap split even">
        <div>
          <h1>Selling in Melbourne? See what you'll walk away with</h1>
          <p className="lead">Work out your selling costs, compare ways to sell, and get your Section 32 started early.</p>
          <SellingCosts onResult={setR} />
        </div>
        {r ? <LeadForm side="Selling" tool="Selling cost calculator" notes={`Selling at about ${money(r.price)}, estimated costs ${money(r.total)}`} heading="Get your Section 32 started" button="Speak to a conveyancer" /> :
          <div>
            <h2>Start with the paperwork</h2>
            <p>A buyer must be given a Section 32 before they sign. Without it, you can't safely accept an offer, so it's the first thing to organise.</p>
            <p><a href="/section-32">See the Section 32 checklist</a></p>
            <p><a href="/conveyancing-cost">See what conveyancing costs</a></p>
          </div>}
      </div>
      <section className="wrap">
        <h2>Compare ways to sell</h2>
        <div className="scroll" tabIndex={0} role="region" aria-label="Ways to sell compared">
          <table>
            <thead><tr>{WAYS[0].map((x, i) => (i ? <th key={x} scope="col">{x}</th> : <td key="blank" />))}</tr></thead>
            <tbody>{WAYS.slice(1).map(([head, ...cells]) => <tr key={head}><th scope="row">{head}</th>{cells.map((c, i) => <td key={i}>{c}</td>)}</tr>)}</tbody>
          </table>
        </div>
      </section>
      <section className="wrap narrow">
        <h2>How a typical Melbourne sale runs</h2>
        <ol>
          <li><strong>Before you list:</strong> choose a conveyancer and have your Section 32 and contract prepared. Apply for your free tax office clearance certificate, which can take up to 28 days.</li>
          <li><strong>Choose how to sell:</strong> compare quotes from a few agents. Commission is negotiable.</li>
          <li><strong>Advertise:</strong> an auction campaign often runs 4 to 5 weeks. A private sale runs until you accept an offer.</li>
          <li><strong>Before an auction:</strong> your reserve price must be published at least 7 days ahead. Changing it starts the 7 days again.</li>
          <li><strong>Sold:</strong> both sides sign the contract and the buyer pays a deposit, often 10%.</li>
          <li><strong>Settlement:</strong> commonly 30 to 90 days later, on the date in the contract. Your loan is paid out and you receive the rest.</li>
        </ol>
        <h2>Costs sellers often miss</h2>
        <ul>
          <li><strong>Tax withheld at settlement.</strong> Every owner needs a clearance certificate. Without one, the buyer must hold back 15% of the price for the tax office.</li>
          <li><strong>Land tax.</strong> For almost all homes, you can't pass your land tax on to the buyer.</li>
          <li><strong>Marketing.</strong> You usually pay for it even if the property doesn't sell.</li>
          <li><strong>Leaving a fixed-rate loan.</strong> Your lender may charge a break fee, so ask before you sign.</li>
        </ul>
      </section>
    </main>
  );
}

export const Section32 = () => (
  <main className="wrap split">
    <article>
      <h1>Section 32 checklist for Victorian sellers</h1>
      <p className="lead">A Section 32, or vendor statement, tells buyers what they need to know about your property's title and charges. They must get it before they sign.</p>
      <Jump>Get your Section 32 started</Jump>
      <h2>What usually goes into it</h2>
      <ul className="ticks">
        <li>Title details, including any mortgage, easement or covenant</li>
        <li>Council rates, water rates and other charges</li>
        <li>Planning zone and any overlays</li>
        <li>Whether it's in a bushfire-prone area</li>
        <li>Building permits from the past seven years</li>
        <li>Notices or orders that affect the property</li>
        <li>Owners corporation certificate, if there is one</li>
        <li>Which services aren't connected</li>
      </ul>
      <h2>What to find now</h2>
      <ul className="ticks">
        <li>Your latest council and water rates notices</li>
        <li>Permits and certificates for any building work</li>
        <li>Your owners corporation manager's contact details</li>
        <li>Any lease, if there's a tenant</li>
        <li>Letters or notices from the council or other authorities</li>
      </ul>
      <h2>Common mistakes</h2>
      <ul>
        <li><strong>Leaving out building work.</strong> Tell your conveyancer about every renovation, deck or carport, even if you're not sure it had a permit.</li>
        <li><strong>Work you did yourself.</strong> Owner-builder work can need a defects report and insurance details before you sell.</li>
        <li><strong>Out-of-date certificates.</strong> Rates and owners corporation details change, so check them again if your sale takes a while.</li>
        <li><strong>Staying quiet about a known problem.</strong> Sellers and agents can't knowingly hide important facts from a buyer.</li>
        <li><strong>Starting too late.</strong> The rules on when buyers must get the statement are being tightened. Plan to have it ready before you advertise, and at least 14 days before an auction.</li>
      </ul>
      <p className="note">Missing or wrong information can give a buyer grounds to end the contract, so have it prepared by a conveyancer or lawyer.</p>
      <p>You or your agent must also make the Consumer Affairs Victoria due diligence checklist available to buyers. It's separate from the Section 32.</p>
      <p><a href="/selling">Work out your selling costs</a></p>
    </article>
    <LeadForm side="Selling" tool="Section 32 checklist" heading="Get your Section 32 started" button="Speak to a conveyancer" />
  </main>
);

export const OfferGuide = () => (
  <main className="wrap split">
    <article>
      <h1>Auction or private sale: how to make your offer</h1>
      <p className="lead">The rules are different in Victoria, and so is the best approach. Either way, have the contract checked first.</p>
      <Jump>Get the contract checked</Jump>
      <h2>Buying at auction</h2>
      <ul>
        <li><strong>There's no cooling-off period,</strong> and your bid can't depend on finance or an inspection. Sort those out before the day.</li>
        <li><strong>Look up the reserve.</strong> It must be published at least 7 days before the auction. The final price can still go well above it.</li>
        <li><strong>Set your limit early.</strong> Write it down, include stamp duty and other costs in your budget, and stop when you reach it.</li>
        <li><strong>Agree any contract changes beforehand.</strong> Your conveyancer can ask for a different deposit or settlement date, but not once bidding starts.</li>
        <li><strong>If it's passed in,</strong> the highest bidder usually gets the first chance to negotiate. The cooling-off period still doesn't apply that day.</li>
      </ul>
      <h2>Buying by private sale</h2>
      <ul>
        <li><strong>Offer in writing,</strong> with your price, deposit, settlement date and any conditions.</li>
        <li><strong>Protect yourself with conditions.</strong> An offer can depend on finance or a building and pest inspection. Fewer conditions can make it more appealing, but only drop one if you've already covered the risk.</li>
        <li><strong>Ask what suits the seller.</strong> The right settlement date can count for as much as a slightly higher price.</li>
        <li><strong>Use recent sales.</strong> Similar homes sold nearby make a stronger case than a low offer on its own.</li>
        <li><strong>Don't lean on cooling off.</strong> It's often three clear business days, a fee applies if you use it, and it doesn't cover every sale. It's not available within three clear business days before or after an auction.</li>
      </ul>
      <h2>Fitting in building and pest inspections</h2>
      <ol>
        <li>Ask the agent for the contract and Section 32, and send them to your conveyancer.</li>
        <li>Book the inspection at the same time. For an auction, get the report before the day.</li>
        <li>Send the report to your conveyancer. They can compare it with the building permits in the Section 32 and look for work that doesn't match.</li>
        <li>For a private sale, have your conveyancer word the inspection condition and write down its deadline.</li>
        <li>If the report finds a problem, talk to your conveyancer before you contact the agent.</li>
      </ol>
      <p><a href="/">Check the asking price</a>, <a href="/stamp-duty">work out your stamp duty</a> or <a href="/tracker">track the places you like</a>.</p>
    </article>
    <LeadForm tool="Offer guide" heading="Get the contract checked first" />
  </main>
);
