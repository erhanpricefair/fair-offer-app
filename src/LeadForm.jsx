import { useEffect, useState } from "react";
import { takeHandOff } from "./savedHomes";

const CONTACT = process.env.REACT_APP_CONTACT_EMAIL;
const STAGES = ["Still looking", "Found a property, not signed yet", "Going to auction", "Already signed a contract"];
const CONSENT = "I agree to Fair Offer passing these details to a conveyancer it works with, who may call, text or email me about my property.";

// Sending the form on any page opens the free buyer pack in this browser.
const PACK = "fo-pack";
export const hasPack = () => { try { return localStorage.getItem(PACK) === "1"; } catch { return false; } };
const openPack = () => { try { localStorage.setItem(PACK, "1"); } catch { /* storage blocked: the pack still opens until they leave the page */ } };

export default function LeadForm({ suburb = "", notes = "", heading, button = "Request a call", onSent }) {
  const [f, setF] = useState({ name: "", phone: "", email: "", suburb, stage: "", date: "", notes, consent: false, website: "" });
  const [status, setStatus] = useState("idle"); // idle | sending | sent | failed
  const [error, setError] = useState("");
  const [reference, setReference] = useState("");
  const [about, setAbout] = useState("");
  useEffect(() => { // opened from a property in the tracker
    const h = takeHandOff();
    if (h) { setF((x) => ({ ...x, ...h })); setAbout(h.notes); }
  }, []);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (f.phone.replace(/\D/g, "").length < 8) { setError("Please check the phone number."); return; }
    setError(""); setStatus("sending");
    try {
      const r = await fetch("/api/lead", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...f, page: window.location.pathname }) });
      const out = await r.json();
      if (r.status === 400) { setError(out.error || "Please check your details."); setStatus("idle"); return; }
      if (!r.ok || !out.reference) throw new Error("not sent");
      setReference(out.reference); setStatus("sent"); openPack(); onSent?.();
    } catch { setStatus("failed"); }
  };

  if (status === "sent") return (
    <div className="form done" role="status">
      <h2>Thanks, we've got your details.</h2>
      <p>A conveyancer will contact you on {f.phone}. Don't sign anything new until you've spoken to them.</p>
      <p className="small">Your reference is <strong>{reference}</strong>.</p>
      <p><a href="/buyer-pack">Open your free buyer pack</a></p>
    </div>
  );

  return (
    <form className="form" onSubmit={submit}>
      <h2>{heading || "Get my contract checked"}</h2>
      {about && <p className="small">About: {about}</p>}
      <label>Your name<input required maxLength={80} autoComplete="name" value={f.name} onChange={set("name")} /></label>
      <label>Phone<input required type="tel" maxLength={30} autoComplete="tel" value={f.phone} onChange={set("phone")} /></label>
      <label><span>Email <em>(optional)</em></span><input type="email" maxLength={120} autoComplete="email" value={f.email} onChange={set("email")} /></label>
      <label>Property suburb<input required maxLength={80} value={f.suburb} onChange={set("suburb")} /></label>
      <label>Where are you up to?
        <select required value={f.stage} onChange={set("stage")}>
          <option value="">Choose one</option>
          {STAGES.map((x) => <option key={x}>{x}</option>)}
        </select>
      </label>
      <label><span>Auction or offer date <em>(if you know it)</em></span><input type="date" value={f.date} onChange={set("date")} /></label>
      <input className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" name="website" value={f.website} onChange={set("website")} />
      <label className="check"><input required type="checkbox" checked={f.consent} onChange={set("consent")} /><span>{CONSENT} <a href="/privacy">Privacy</a></span></label>
      {error && <p className="error" role="alert">{error}</p>}
      {status === "failed" && <p className="error" role="alert">Your details didn't send. {CONTACT ? <>Please try again, or <a href={`mailto:${CONTACT}`}>email us</a>.</> : "Please try again shortly."}</p>}
      <button className="btn" disabled={status === "sending"}>{status === "sending" ? "Sending…" : button}</button>
    </form>
  );
}
