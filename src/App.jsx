import "./styles.css";
import LeadForm from "./LeadForm";
import PriceCheck from "./PriceCheck";

const CONTACT = process.env.REACT_APP_CONTACT_EMAIL;

const Home = () => (
  <main>
    <section className="hero">
      <div className="wrap split">
        <div>
          <h1>Buying or selling in Victoria? Get the legal side sorted first.</h1>
          <p className="lead">Tell us where you're up to, and a conveyancer will call you about your contract or Section 32.</p>
          <div className="paths">
            <a href="/buying"><strong>I'm buying</strong><span>Have the contract checked before you sign or bid</span></a>
            <a href="/selling"><strong>I'm selling</strong><span>Get your Section 32 started before you list</span></a>
          </div>
        </div>
        <LeadForm />
      </div>
    </section>
    <section className="wrap narrow">
      <h2>What happens next</h2>
      <ol>
        <li>You send your details and where you're up to.</li>
        <li>We pass them to a conveyancer we work with.</li>
        <li>They call you, explain what's needed and answer your questions. You decide whether to go ahead.</li>
      </ol>
      <p>Still weighing up a price? <a href="/price-check">Check an asking price</a>.</p>
    </section>
  </main>
);

const Buying = () => (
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
      <p><a href="/price-check">Check whether the asking price looks fair</a></p>
    </article>
    <LeadForm type="buying" heading="Get my contract checked" />
  </main>
);

const Selling = () => (
  <main className="wrap split">
    <article>
      <h1>Get your Section 32 started before you list</h1>
      <p className="lead">In Victoria, a buyer must be given a Section 32 vendor statement before they sign. Having it ready early means it won't hold up a buyer who wants to go ahead.</p>
      <h2>What usually goes into it</h2>
      <ul>
        <li>Title details, including any mortgage, easement or covenant</li>
        <li>Council rates, water rates and other charges</li>
        <li>Planning and zoning information</li>
        <li>Building permits from the past seven years</li>
        <li>Owners corporation certificate, if there is one</li>
        <li>Which services are connected</li>
      </ul>
      <h2>Ready-to-sell checklist</h2>
      <ul className="ticks">
        <li>Find your latest council and water rates notices</li>
        <li>Find permits and certificates for any building work</li>
        <li>Write down your owners corporation manager's details</li>
        <li>List what stays and what goes, such as blinds and appliances</li>
        <li>Think about the settlement date that suits you</li>
        <li>Tell the conveyancer about any tenant or lease</li>
      </ul>
      <p>Mistakes or gaps in a Section 32 can give a buyer grounds to end the contract, so have it prepared properly.</p>
    </article>
    <LeadForm type="selling" heading="Get my Section 32 started" />
  </main>
);

const Privacy = () => (
  <main className="wrap narrow">
    <h1>Privacy</h1>
    <p>Fair Offer is run by NewPF Business Group in Melbourne.</p>
    <h2>What we collect</h2>
    <p>The details you enter in the call request form: your name, phone, email, property suburb, stage, key date and any price check you ran before sending it.</p>
    <h2>Who we pass it to</h2>
    <p>A conveyancer we work with, so they can contact you about your property. We also use hosting and email providers to run the site and deliver your request, and they may store data outside Australia.</p>
    <h2>See, correct or remove your details</h2>
    <p>{CONTACT ? <>Email <a href={`mailto:${CONTACT}`}>{CONTACT}</a>.</> : "Contact NewPF Business Group through newpfproperty.com.au."} You can also ask the conveyancer to stop contacting you.</p>
  </main>
);

const ROUTES = { "/": Home, "/buying": Buying, "/selling": Selling, "/price-check": PriceCheck, "/privacy": Privacy };

export default function App({ path }) {
  const Page = ROUTES[path] || Home;
  return (
    <>
      <header className="top"><div className="wrap">
        <a className="logo" href="/">Fair Offer</a>
        <nav aria-label="Main"><a href="/buying">Buying</a><a href="/selling">Selling</a><a href="/price-check">Price check</a></nav>
      </div></header>
      <Page />
      <footer><div className="wrap">
        <p>General information only, not legal advice. Fair Offer is not a conveyancer or law firm. It passes your request to a conveyancer it works with.</p>
        <p>Run by NewPF Business Group. <a href="/privacy">Privacy</a>{CONTACT && <a href={`mailto:${CONTACT}`}>Contact</a>}</p>
      </div></footer>
    </>
  );
}
