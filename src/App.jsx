import "./styles.css";
import LeadForm from "./LeadForm";
import Home from "./Home";
import BuyerPack from "./BuyerPack";
import Tracker from "./Tracker";

const CONTACT = process.env.REACT_APP_CONTACT_EMAIL;

const ContractCheck = () => (
  <main className="wrap split">
    <article>
      <h1>Get the contract checked before you sign</h1>
      <p className="lead">Once you've signed, changing the terms usually needs the seller's agreement. At a Victorian auction there's no cooling-off period, so the check has to come first.</p>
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
    <LeadForm />
  </main>
);

const Privacy = () => (
  <main className="wrap narrow">
    <h1>Privacy</h1>
    <p>Fair Offer is run by NewPF Business Group in Melbourne.</p>
    <h2>What we collect</h2>
    <p>The details you enter in the call request or buyer pack form: your name, phone, email, property suburb, stage, key date and any price check you ran before sending it.</p>
    <p>Properties, dates and notes you save in the tracker stay on your device. We only get a property's details if you choose to send them with the form.</p>
    <h2>Who we pass it to</h2>
    <p>A conveyancer we work with, so they can contact you about your property. We also use hosting and email providers to run the site and deliver your request, and they may store data outside Australia.</p>
    <h2>See, correct or remove your details</h2>
    <p>{CONTACT ? <>Email <a href={`mailto:${CONTACT}`}>{CONTACT}</a>.</> : "Contact NewPF Business Group through newpfproperty.com.au."} You can also ask the conveyancer to stop contacting you.</p>
  </main>
);

const ROUTES = { "/": Home, "/contract-check": ContractCheck, "/buyer-pack": BuyerPack, "/tracker": Tracker, "/privacy": Privacy };

export default function App({ path }) {
  const Page = ROUTES[path] || Home;
  return (
    <>
      <header className="top"><div className="wrap">
        <a className="logo" href="/">Fair Offer</a>
        <nav aria-label="Main"><a className="wide" href="/">Price check</a><a href="/contract-check">Contract check</a><a href="/buyer-pack">Buyer pack</a><a href="/tracker">Tracker</a></nav>
      </div></header>
      <Page />
      <footer><div className="wrap">
        <p>General information only, not legal advice. Fair Offer is not a conveyancer or law firm. It passes your request to a conveyancer it works with.</p>
        <p>Run by NewPF Business Group. <a href="/privacy">Privacy</a>{CONTACT && <a href={`mailto:${CONTACT}`}>Contact</a>}</p>
      </div></footer>
    </>
  );
}
