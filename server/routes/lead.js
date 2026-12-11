// POST /api/lead - receives the "07 Start your pilot" form and forwards it to AppShree ERP.
import { Router } from "express";
import { config } from "../config.js";

const router = Router();

const WINDOW_MS = config.rateLimitWindowMin * 60 * 1000;
const hits = new Map();
function rateLimited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > config.rateLimitMax;
}

const clean = (v, max = 200) => String(v ?? "").trim().slice(0, max);
const FAIL_MSG = "We could not save your request. Please try again or WhatsApp us.";

router.post("/lead", async (req, res) => {
  const b = req.body || {};
  if (b.website) return res.json({ ok: true }); // spam trap

  if (rateLimited(req.ip)) {
    return res.status(429).json({ ok: false, error: "Too many requests. Please try again in a few minutes." });
  }

  const lead = {
    fullName: clean(b.fullName),
    companyName: clean(b.companyName),
    workEmail: clean(b.workEmail),
    phone: clean(b.phone, 30),
    industry: clean(b.industry),
    leadTier: clean(b.leadTier),
    requirements: clean(b.requirements, 2000),
  };

  if (!lead.fullName || !lead.companyName || !lead.workEmail || !lead.phone || !lead.industry) {
    return res.status(400).json({ ok: false, error: "Please fill in all required fields." });
  }
  if (!/^\S+@\S+\.\S+$/.test(lead.workEmail)) {
    return res.status(400).json({ ok: false, error: "Please enter a valid email address." });
  }
  if ((lead.phone.match(/\d/g) || []).length < 10) {
    return res.status(400).json({ ok: false, error: "Please enter a valid phone number (at least 10 digits)." });
  }

  const headers = { "Content-Type": "application/json" };
  if (config.crmApiKey) headers["x-api-key"] = config.crmApiKey;

  try {
    const crmRes = await fetch(config.crmApiUrl, {
      method: "POST",
      headers,
      body: JSON.stringify({
        fullName: lead.fullName,
        companyName: lead.companyName,
        workEmail: lead.workEmail,
        phone: lead.phone,
        industryVertical: lead.industry,
        preferredLeadPlan: lead.leadTier,
        requirements: lead.requirements,
        source: "Leadx India Website",
      }),
      signal: AbortSignal.timeout(15000),
    });

    if (!crmRes.ok) {
      console.error("Leadx CRM error", crmRes.status, await crmRes.text());
      return res.status(502).json({ ok: false, error: FAIL_MSG });
    }
    console.log("Leadx lead sent to CRM:", lead.companyName);
    return res.json({ ok: true });
  } catch (err) {
    console.error("Leadx CRM request failed:", err.message);
    return res.status(502).json({ ok: false, error: FAIL_MSG });
  }
});

export default router;
