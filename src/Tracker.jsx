import { useEffect, useRef, useState } from "react";
import { STAGES, DATES, STEPS, property, parse, load, save, title, isOpen, daysUntil, showDate, inDays, upcoming, googleLink, calendar, handOff } from "./savedHomes";

const money = (n) => `$${n.toLocaleString("en-AU")}`;
const toPrice = (s) => parseInt(s.replace(/\.\d*$/, "").replace(/\D/g, ""), 10) || 0;

const download = (name, type, text) => {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = Object.assign(document.createElement("a"), { href: url, download: name });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
};

function Property({ p, open, onToggle, onChange, onDelete }) {
  const next = upcoming([p])[0];
  const steps = Object.keys(STEPS);
  const set = (k) => (e) => onChange({ ...p, [k]: e.target.value });
  const setDate = (k) => (e) => { const dates = { ...p.dates }; if (e.target.value) dates[k] = e.target.value; else delete dates[k]; onChange({ ...p, dates }); };
  const tick = (k) => (e) => onChange({ ...p, done: e.target.checked ? [...p.done, k] : p.done.filter((x) => x !== k) });
  const dated = Object.keys(DATES).filter((k) => p.dates[k]);

  return (
    <li className={`home ${isOpen(p) ? "" : "closed"}`}>
      <button className="homeTop" aria-expanded={open} onClick={onToggle}>
        <span><strong>{title(p)}</strong><span className="small">{[p.address && p.suburb, p.price && money(p.price), p.stage].filter(Boolean).join(" · ")}</span></span>
        <span className="small right">{next && <b>{DATES[next.k]} {inDays(next.days)}</b>}<span>{p.done.length} of {steps.length} steps</span></span>
      </button>
      {open && <div className="form">
        <label>Address<input maxLength={120} value={p.address} onChange={set("address")} /></label>
        <div className="pair">
          <label>Suburb<input maxLength={80} value={p.suburb} onChange={set("suburb")} /></label>
          <label>Asking price<input inputMode="numeric" value={p.price ? p.price.toLocaleString("en-AU") : ""} onChange={(e) => onChange({ ...p, price: toPrice(e.target.value) })} /></label>
        </div>
        <label>Where are you up to?<select value={p.stage} onChange={set("stage")}>{STAGES.map((x) => <option key={x}>{x}</option>)}</select></label>

        <h3>Key dates</h3>
        <div className="pair dates">{Object.entries(DATES).map(([k, name]) => <label key={k}>{name}<input type="date" value={p.dates[k] || ""} onChange={setDate(k)} /></label>)}</div>
        {dated.length > 0 && <>
          <p className="small">For reminders, add these to your phone's calendar.</p>
          <p><button className="link" onClick={() => download("fair-offer-dates.ics", "text/calendar", calendar(p))}>Apple or Outlook calendar</button></p>
          <p>Google Calendar: {dated.map((k, i) => <span key={k}>{i > 0 && ", "}<a href={googleLink(p, k)} target="_blank" rel="noreferrer">{DATES[k].toLowerCase()}</a></span>)}</p>
        </>}

        <h3>Steps</h3>
        {steps.map((k) => <label className="check" key={k}><input type="checkbox" checked={p.done.includes(k)} onChange={tick(k)} /><span>{STEPS[k]}</span></label>)}
        {isOpen(p) && !p.done.includes("checked") && <a className="btn" href="/contract-check" onClick={() => handOff(p)}>Get the contract checked</a>}

        <label>Notes<textarea rows={4} maxLength={4000} value={p.notes} onChange={set("notes")} /></label>
        <p><button className="link danger" onClick={() => window.confirm(`Delete ${title(p)}? This can't be undone.`) && onDelete()}>Delete this property</button></p>
      </div>}
    </li>
  );
}

export default function Tracker() {
  const [list, setList] = useState(null); // null until this browser's saved list has loaded
  const [openId, setOpenId] = useState("");
  const [draft, setDraft] = useState({ address: "", suburb: "", price: "" });
  const [message, setMessage] = useState("");
  const file = useRef(null);

  useEffect(() => {
    const read = () => setList(load());
    read();
    const other = (e) => { if (e.key === "fo-tracker") read(); }; // changed in another tab
    window.addEventListener("storage", other);
    return () => window.removeEventListener("storage", other);
  }, []);

  const update = (next) => {
    setList(next);
    setMessage(save(next) ? "" : "Your browser is blocking storage, so these changes will be lost when you close the page.");
  };
  const add = (e) => {
    e.preventDefault();
    if (!draft.address.trim() && !draft.suburb.trim()) return setMessage("Add an address or a suburb.");
    const p = property({ address: draft.address.trim(), suburb: draft.suburb.trim(), price: toPrice(draft.price) });
    setDraft({ address: "", suburb: "", price: "" });
    update([p, ...list]); setOpenId(p.id);
    navigator.storage?.persist?.().catch(() => {});
  };
  const restore = async (e) => {
    const f = e.target.files[0]; e.target.value = "";
    if (!f) return;
    try {
      const found = parse(await f.text()), ids = new Set(found.map((p) => p.id));
      const clash = list.filter((p) => ids.has(p.id)).length;
      if (clash && !window.confirm(`${clash} of these ${clash === 1 ? "is" : "are"} already in your tracker. Replace with the backup version?`)) return;
      update([...found, ...list.filter((p) => !ids.has(p.id))]);
    } catch { setMessage("That file isn't a Fair Offer backup."); }
  };

  const soon = list ? upcoming(list).slice(0, 5) : [];
  const sorted = list ? [...list].sort((a, b) => isOpen(b) - isOpen(a)) : [];

  return (
    <main className="wrap split">
      <div>
        <h1>Keep track of every place you're looking at</h1>
        <p className="lead">Save properties, dates and notes in one spot, and see what to do next for each.</p>
        {message && <p className="note" role="alert">{message}</p>}
        {soon.length > 0 && <section aria-label="Coming up">
          <h2>Coming up</h2>
          <dl className="figures">{soon.map((x) => <div key={x.p.id + x.k}><dt>{DATES[x.k]}, {title(x.p)}</dt><dd>{showDate(x.iso)}, {inDays(daysUntil(x.iso))}</dd></div>)}</dl>
        </section>}
        {list && <>
          <h2>Your properties</h2>
          {sorted.length === 0 ? <p>Nothing saved yet. Add the first place you like, or <a href="/">check a price</a> and save it from there.</p> :
            <ul className="homes">{sorted.map((p) => <Property key={p.id} p={p} open={openId === p.id} onToggle={() => setOpenId(openId === p.id ? "" : p.id)}
              onChange={(n) => update(list.map((x) => (x.id === p.id ? n : x)))} onDelete={() => update(list.filter((x) => x.id !== p.id))} />)}</ul>}
        </>}
      </div>
      <div>
        <form className="form" onSubmit={add}>
          <h2>Add a property</h2>
          <label>Address<input maxLength={120} value={draft.address} onChange={(e) => setDraft({ ...draft, address: e.target.value })} /></label>
          <label>Suburb<input maxLength={80} value={draft.suburb} onChange={(e) => setDraft({ ...draft, suburb: e.target.value })} /></label>
          <label><span>Asking price <em>(if you know it)</em></span><input inputMode="numeric" value={draft.price} onChange={(e) => setDraft({ ...draft, price: e.target.value })} /></label>
          <button className="btn" disabled={!list}>Save property</button>
        </form>
        <h2>Use it like an app</h2>
        <p><strong>iPhone:</strong> open this page in Safari, tap Share, then Add to Home Screen.</p>
        <p><strong>Android:</strong> open the Chrome menu, then tap Add to Home screen or Install.</p>
        <h2>Your list stays on this device</h2>
        <p>We can't see it. It also means it won't appear on your other devices, and it's lost if you clear your browser. On iPhone, the home screen app keeps its own list, so add it before you start or move your list with a backup.</p>
        {list?.length > 0 && <p><button className="link" onClick={() => download("fair-offer-backup.json", "application/json", JSON.stringify(list, null, 1))}>Save a backup</button></p>}
        {list && <p><button className="link" onClick={() => file.current.click()}>Restore a backup</button><input ref={file} type="file" accept=".json,application/json" hidden onChange={restore} aria-label="Backup file" /></p>}
      </div>
    </main>
  );
}
