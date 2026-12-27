import { useEffect, useRef, useState } from "react";
import { takeHandOff } from "./savedHomes";

const CONTACT = process.env.REACT_APP_CONTACT_EMAIL;
const TIMING = {
  Buying: ["Already signed a contract", "Signing or bidding within 2 weeks", "Within 3 months", "Just looking for now"],
  Selling: ["Already have a buyer or an offer", "Listing within a month", "Within 3 months", "Just thinking about it"],
};
const CONSENT = "I agree to Fair Offer passing these details to a conveyancer it works with, who may call, text or email me about my property.";

// Sending the form on any page opens the free buyer pack in this browser.
const PACK = "fo-pack";
export const hasPack = () => { try { return localStorage.getItem(PACK) === "1"; } catch { return false; } };
const openPack = () => { try { localStorage.setItem(PACK, "1"); } catch { /* storage blocked: the pack still opens until they leave the page */ } };
const campaign = () => { try { return sessionStorage.getItem("fo-campaign") || ""; } catch { return ""; } };

// Phones only: jumps to the form, which sits below the page content there.
export const Jump = ({ children }) => <p className="jump"><a className="btn" href="#quote">{children}</a></p>;

// side: starts the form on "Buying" or "Selling". tool: which page or tool the lead came from. notes: their result, sent with the lead.
export default function LeadForm({ side = "Buying", suburb = "", notes = "", tool = "", heading = "Get a free conveyancing quote", button = "Get my free quote", onSent }) {
  const [f, setF] = useState({ side, name: "", phone: "", email: "", suburb, stage: "", consent: false, updates: false, website: "" });
  const [status, setStatus] = useState("idle"); // idle | sending | sent | failed
  const [error, setError] = useState("");
  const [reference, setReference] = useState("");
  const [about, setAbout] = useState("");
  useEffect(() => { // opened from a property in the tracker
    const h = takeHandOff();
    if (h) { setF((x) => ({ ...x, suburb: h.suburb, stage: h.stage, side: "Buying" })); setAbout(h.notes); }
  }, []);
  const done = useRef(null);
  useEffect(() => { if (status === "sent") done.current?.focus(); }, [status]); // the form shrinks, so bring the thank-you message into view
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });
  const included = about || notes;

  const submit = async (e) => {
    e.preventDefault();
    if (f.phone.replace(/\D/g, "").length < 8) { setError("Please check the phone number."); return; }
    if (f.updates && !f.email.trim()) { setError("Add your email so we can send you the next steps."); return; }
    setError(""); setStatus("sending");
    try {
      const r = await fetch("/api/lead", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...f, notes: included, tool, campaign: campaign(), page: window.location.pathname }) });
      const out = await r.json();
      if (r.status === 400) { setError(out.error || "Please check your details."); setStatus("idle"); return; }
      if (!r.ok || !out.reference) throw new Error("not sent");
      setReference(out.reference); setStatus("sent"); openPack(); onSent?.();
    } catch { setStatus("failed"); }
  };

  if (status === "sent") return (
    <div className="form done" id="quote" role="status" tabIndex={-1} ref={done}>
      <h2>Thanks, we've got your details.</h2>
      <p>We'll pass them to a conveyancer, who will contact you on the number you entered: <strong>{f.phone}</strong>. They should mention Fair Offer.</p>
      <p>{f.side === "Buying" ? "Don't sign anything new until you've spoken to them." : "Have your rates notices and any building permits handy."}</p>
      <p className="small">Your reference is <strong>{reference}</strong>.{f.email && " We've emailed you what to have ready. Check your junk folder if you don't see it."}</p>
      {f.side === "Buying" ? <p><a href="/buyer-pack">Open your free buyer pack</a></p> : <p><a href="/section-32">See what goes into a Section 32</a></p>}
    </div>
  );

  return (
    <form className="form" id="quote" onSubmit={submit}>
      <h2>{heading}</h2>
      {included && <p className="small">We'll include: {included}</p>}
      <fieldset className="sides"><legend>Are you buying or selling?</legend>
        {Object.keys(TIMING).map((x) => <label className="check" key={x}><input type="radio" name="side" checked={f.side === x} onChange={() => setF({ ...f, side: x, stage: "" })} /><span>{x}</span></label>)}
      </fieldset>
      <label>Your name<input required maxLength={80} autoComplete="name" value={f.name} onChange={set("name")} /></label>
      <label>Phone<input required type="tel" maxLength={30} autoComplete="tel" value={f.phone} onChange={set("phone")} /></label>
      <label><span>Email <em>(optional)</em></span><input type="email" maxLength={120} autoComplete="email" value={f.email} onChange={set("email")} /></label>
      <label>Property suburb<input required maxLength={80} value={f.suburb} onChange={set("suburb")} /></label>
      <label>How soon?
        <select required value={f.stage} onChange={set("stage")}>
          <option value="">Choose one</option>
          {TIMING[f.side].map((x) => <option key={x}>{x}</option>)}
        </select>
      </label>
      <input className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" name="website" value={f.website} onChange={set("website")} />
      <label className="check"><input required type="checkbox" checked={f.consent} onChange={set("consent")} /><span>{CONSENT} <a href="/privacy">Privacy</a></span></label>
      <label className="check"><input type="checkbox" checked={f.updates} onChange={set("updates")} /><span>Email me next steps and tips from Fair Offer too. I can stop these any time. <em>(optional)</em></span></label>
      {error && <p className="error" role="alert">{error}</p>}
      {status === "failed" && <p className="error" role="alert">Your details didn't send. {CONTACT ? <>Please try again, or <a href={`mailto:${CONTACT}`}>email us</a>.</> : "Please try again shortly."}</p>}
      <button className="btn" disabled={status === "sending"}>{status === "sending" ? "Sending…" : button}</button>
      <p className="small">Free, with no obligation. One conveyancer will contact you, and we only send tips if you ask for them.</p>
    </form>
  );
}
