import { useEffect, useState } from "react";
import LeadForm, { hasPack } from "./LeadForm";
import { DutyCalculator } from "./tools";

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
        <p className="lead">Two one-page guides that tell you what to do and what happens next.</p>
        <ul>
          <li><strong>Conveyancing checklist.</strong> What to do from finding a property to collecting the keys.</li>
          <li><strong>What happens at settlement.</strong> A short guide to the day itself.</li>
        </ul>
        <p>Fill in the form and the pack opens on this page straight away. A conveyancer we work with will also contact you about your property.</p>
        <p>Just want to know your stamp duty? <a href="/stamp-duty">Use the free calculator</a>, no form needed.</p>
      </article>
      <LeadForm heading="Get the free pack" button="Open my free pack" tool="Buyer pack" onSent={() => { setOpen(true); window.scrollTo(0, 0); }} />
    </main>
  );
}
