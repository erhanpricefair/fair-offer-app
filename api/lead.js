// Emails each lead. Set in Vercel: RESEND_API_KEY, LEAD_TO (comma-separated), LEAD_FROM (a sender on a verified domain).
const line = (v, max = 200) => String(v ?? "").replace(/[\r\n]+/g, " ").trim().slice(0, max);

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "Use POST" });
  const b = req.body && typeof req.body === "object" ? req.body : {};
  if (b.website) return res.status(400).json({ error: "Please check your details." });

  const d = { type: b.type === "selling" ? "Seller" : "Buyer", name: line(b.name, 80), phone: line(b.phone, 30), email: line(b.email, 120), suburb: line(b.suburb, 80), stage: line(b.stage, 80), date: line(b.date, 20), notes: line(b.notes, 300), page: line(b.page, 80) };
  if (!d.name || !d.suburb || !d.stage || d.phone.replace(/\D/g, "").length < 8) return res.status(400).json({ error: "Please add your name, phone, suburb and stage." });
  if (d.email && !/^[^\s@,<>]+@[^\s@,<>]+\.[^\s@,<>]+$/.test(d.email)) return res.status(400).json({ error: "Please check the email address." });
  if (b.consent !== true) return res.status(400).json({ error: "Please tick the box so we can pass your details on." });

  const { RESEND_API_KEY, LEAD_TO, LEAD_FROM } = process.env;
  if (!RESEND_API_KEY || !LEAD_TO || !LEAD_FROM) return res.status(503).json({ error: "Email is not set up" });

  const now = new Date();
  const reference = `FO-${now.toISOString().slice(2, 10).replace(/-/g, "")}-${Math.random().toString(36).slice(2, 6).toUpperCase().padEnd(4, "0")}`;
  const text = [`Reference: ${reference}`, `Type: ${d.type}`, `Name: ${d.name}`, `Phone: ${d.phone}`, `Email: ${d.email || "Not given"}`, `Property suburb: ${d.suburb}`, `Stage: ${d.stage}`, `Key date: ${d.date || "Not given"}`, `Notes: ${d.notes || "None"}`, "", `Agreed to be contacted by a conveyancer: Yes, ${now.toLocaleString("en-AU", { timeZone: "Australia/Melbourne" })} (page ${d.page || "/"})`].join("\n");
  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: LEAD_FROM, to: LEAD_TO.split(",").map((x) => x.trim()).filter(Boolean), subject: `${d.type} lead ${reference}: ${d.suburb}, ${d.stage}`, text, ...(d.email && { reply_to: d.email }) }),
    });
    if (!r.ok) { console.error("Lead email failed", r.status); return res.status(502).json({ error: "Not sent" }); }
    return res.status(200).json({ reference });
  } catch { console.error("Lead email failed: network"); return res.status(502).json({ error: "Not sent" }); }
};
