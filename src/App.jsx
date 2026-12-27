import "./styles.css";
import LeadForm, { Jump } from "./LeadForm";
import Home from "./Home";
import BuyerPack from "./BuyerPack";
import Tracker from "./Tracker";
import { StampDuty, ConveyancingCost } from "./tools";
import { Selling, Section32, OfferGuide } from "./guides";

const CONTACT = process.env.REACT_APP_CONTACT_EMAIL;

const ContractCheck = () => (
  <main className="wrap split">
    <article>
      <h1>Get the contract checked before you sign</h1>
      <p className="lead">Once you've signed, changing the terms usually needs the seller's agreement. At a Victorian auction there's no cooling-off period, so the check has to come first.</p>
      <Jump>Get my contract checked</Jump>
      <h2>What a conveyancer looks for</h2>
      <ul>
        <li>Special conditions that add cost or risk for you</li>
        <li>Easements, covenants and planning controls on the property</li>
        <li>Building permits and owners corporation details</li>
        <li>Settlement date, deposit terms and what's included in the sale</li>
        <li>Whether your offer should depend on finance or a building inspection</li>
      </ul>
      <h2>What to have ready</h2>
      <ul>
        <li>The contract of sale and Section 32, which you can ask the selling agent for</li>
        <li>The auction date, or the date you want to make an offer</li>
        <li>Your finance position, including any pre-approval expiry</li>
      </ul>
      <h2>Already signed?</h2>
      <p>Ask for a call today. Some private sales have a short cooling-off period, and a conveyancer can tell you whether yours does.</p>
      <p><a href="/">Check whether the asking price looks fair</a></p>
    </article>
    <LeadForm tool="Contract check" heading="Get my contract checked" />
  </main>
);

const Privacy = () => (
  <main className="wrap narrow">
    <h1>Privacy</h1>
    <p>Fair Offer is run by NewPF Business Group in Melbourne.</p>
    <h2>What we collect</h2>
    <p>The details you enter in the call request or buyer pack form: whether you're buying or selling, your name, phone, email, property suburb, timing and the result of any tool you used first. We also note which page or ad you came from. We count visits without using cookies.</p>
    <p>Properties, dates and notes you save in the tracker stay on your device. We only get a property's details if you choose to send them with the form.</p>
    <h2>Who we pass it to</h2>
    <p>A conveyancer we work with, so they can contact you about your property. We also use hosting, email and customer record services to run the site, deliver your request and follow it up, and they may store data outside Australia.</p>
    <h2>See, correct or remove your details</h2>
    <p>{CONTACT ? <>Email <a href={`mailto:${CONTACT}`}>{CONTACT}</a>.</> : "Contact NewPF Business Group through newpfproperty.com.au."} You can also ask the conveyancer to stop contacting you.</p>
    <h2>Emails from us</h2>
    <p>We only send tips by email if you tick the box asking for them. You can stop them at any time.</p>
  </main>
);

const ROUTES = { "/": Home, "/contract-check": ContractCheck, "/buyer-pack": BuyerPack, "/tracker": Tracker, "/stamp-duty": StampDuty, "/conveyancing-cost": ConveyancingCost, "/offer-guide": OfferGuide, "/selling": Selling, "/section-32": Section32, "/privacy": Privacy };

export default function App({ path }) {
  const Page = ROUTES[path] || Home;
  return (
    <>
      <header className="top"><div className="wrap">
        <a className="logo" href="/">Fair Offer</a>
        <nav aria-label="Main"><a className="wide" href="/">Price check</a><a href="/stamp-duty">Stamp duty</a><a href="/selling">Selling</a><a href="/tracker">Tracker</a></nav>
      </div></header>
      <Page />
      <footer><div className="wrap">
        <nav aria-label="All pages">{[["/contract-check", "Contract check"], ["/offer-guide", "Offer guide"], ["/buyer-pack", "Buyer pack"], ["/section-32", "Section 32 checklist"], ["/conveyancing-cost", "Conveyancing costs"]].map(([h, t]) => <a key={h} href={h}>{t}</a>)}</nav>
        <p>General information only, not legal advice. Fair Offer is not a conveyancer or law firm. It passes your request to a conveyancer it works with.</p>
        <p>Run by NewPF Business Group. <a href="/privacy">Privacy</a>{CONTACT && <a href={`mailto:${CONTACT}`}>Contact</a>}</p>
      </div></footer>
    </>
  );
}
