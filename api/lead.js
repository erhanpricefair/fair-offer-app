// Emails each lead. Set in Vercel: RESEND_API_KEY, LEAD_TO (comma-separated), LEAD_FROM (a sender on a verified domain).
// Optional: LEAD_WEBHOOK_URL also gets each lead as JSON, for a CRM, spreadsheet or email/SMS follow-up tool.
// Only send marketing to leads where marketing_consent is true.
const line = (v, max = 200) => String(v ?? "").replace(/[\r\n]+/g, " ").trim().slice(0, max);

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ error: "Use POST" });
  const b = req.body && typeof req.body === "object" ? req.body : {};
  if (b.website) return res.status(400).json({ error: "Please check your details." });

  const d = { side: b.side === "Selling" ? "Selling" : "Buying", name: line(b.name, 80), phone: line(b.phone, 30), email: line(b.email, 120), suburb: line(b.suburb, 80), stage: line(b.stage, 80), notes: line(b.notes, 300), tool: line(b.tool, 60), campaign: line(b.campaign, 200), page: line(b.page, 80) };
  if (!d.name || !d.suburb || !d.stage || d.phone.replace(/\D/g, "").length < 8) return res.status(400).json({ error: "Please add your name, phone, suburb and timing." });
  if (d.email && !/^[^\s@,<>]+@[^\s@,<>]+\.[^\s@,<>]+$/.test(d.email)) return res.status(400).json({ error: "Please check the email address." });
  if (b.consent !== true) return res.status(400).json({ error: "Please tick the box so we can pass your details on." });
  const updates = b.updates === true && Boolean(d.email);

  const { RESEND_API_KEY, LEAD_TO, LEAD_FROM, LEAD_WEBHOOK_URL } = process.env;
  if (!RESEND_API_KEY || !LEAD_TO || !LEAD_FROM) return res.status(503).json({ error: "Email is not set up" });

  const now = new Date();
  const reference = `FO-${now.toISOString().slice(2, 10).replace(/-/g, "")}-${Math.random().toString(36).slice(2, 6).toUpperCase().padEnd(4, "0")}`;
  const melbourne = now.toLocaleString("en-AU", { timeZone: "Australia/Melbourne" });
  const text = [`New enquiry from the Fair Offer website (fairofferapp.com.au).`, `${d.name} asked for a conveyancer to contact them about ${d.side === "Selling" ? "selling" : "buying"} a property. When you call, please say it's about their Fair Offer enquiry.`, "", `Reference: ${reference}`, `Buying or selling: ${d.side}`, `Name: ${d.name}`, `Phone: ${d.phone}`, `Email: ${d.email || "Not given"}`, `Property suburb: ${d.suburb}`, `Timing: ${d.stage}`, `Their result: ${d.notes || "None"}`, `Came from: ${d.tool || "Website"} (page ${d.page || "/"})`, `Ad campaign: ${d.campaign || "None"}`, "", `Agreed to be contacted by a conveyancer: Yes, ${melbourne}`, `Agreed to tips by email from Fair Offer: ${updates ? "Yes" : "No"}`].join("\n");
  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: LEAD_FROM, to: LEAD_TO.split(",").map((x) => x.trim()).filter(Boolean), subject: `Fair Offer: ${d.side.toLowerCase()} enquiry ${reference}, ${d.suburb}, ${d.stage}`, text, ...(d.email && { reply_to: d.email }) }),
    });
    if (!r.ok) { console.error("Lead email failed", r.status); return res.status(502).json({ error: "Not sent" }); }
  } catch { console.error("Lead email failed: network"); return res.status(502).json({ error: "Not sent" }); }

  // Confirmation to the visitor about their own request. No marketing, and none of their typed text, so it can't be used to send spam.
  if (d.email) try {
    const ready = d.side === "Selling"
      ? ["Your latest council and water rates notices", "Permits and certificates for any building work", "Your owners corporation manager's details, if you have one", "Any lease, if there's a tenant"]
      : ["The contract of sale and Section 32, from the selling agent", "Your auction date, or when you want to make an offer", "Where your loan approval is up to"];
    const c = await fetch("https://api.resend.com/emails", {
      method: "POST", signal: AbortSignal.timeout(4000),
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: LEAD_FROM, to: [d.email], subject: "We've got your Fair Offer request", text: ["Thanks for your request. A conveyancer we work with will contact you about your property, and should mention Fair Offer.", "", "It helps to have these ready:", ...ready.map((x) => `- ${x}`), "", d.side === "Selling" ? "A buyer must be given your Section 32 before they sign." : "If you haven't signed yet, wait until the contract has been checked.", "", `Your reference is ${reference}.`, "", "Fair Offer", "https://fairofferapp.com.au", "", "You're getting this because this address was entered in our form. If that wasn't you, you can ignore this email."].join("\n") }),
    });
    if (!c.ok) console.error("Confirmation email failed", c.status);
  } catch { console.error("Confirmation email failed: network"); }

  // The lead has already been emailed, so a problem here is logged but never shown to the visitor.
  if (LEAD_WEBHOOK_URL) try {
    const { stage, notes, ...rest } = d;
    const w = await fetch(LEAD_WEBHOOK_URL, { method: "POST", headers: { "Content-Type": "application/json" }, signal: AbortSignal.timeout(4000),
      body: JSON.stringify({ reference, created_at: now.toISOString(), ...rest, timing: stage, result: notes, contact_consent: true, marketing_consent: updates }) });
    if (!w.ok) console.error("Lead webhook failed", w.status);
  } catch { console.error("Lead webhook failed: network"); }
  return res.status(200).json({ reference });
};
