// Leadx India – Node.js server
// Serves the website and sends the "07 Start your pilot" form to AppShree ERP Leads
// (POST https://erp.appshree.in/api/leads/public).
// The API key comes from environment variables set in Hostinger, never from GitHub.
import express from "express";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3000;

// Hostinger runs the app behind a proxy; this gives us the visitor's real IP
app.set("trust proxy", 1);
app.disable("x-powered-by");

app.use(express.json({ limit: "20kb" }));

// ---------- Public files only ----------
// Only the website and its assets are served. server.js, package.json,
// node_modules, src/ and tailwind.config.js are NOT reachable from the browser.
app.use("/assets", express.static(path.join(__dirname, "assets"), { maxAge: "7d" }));
app.get("/", (req, res) => res.sendFile(path.join(__dirname, "index.html")));

// ---------- Simple spam protection: max 5 submissions per IP per 10 minutes ----------
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map();
function rateLimited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear(); // keep memory small
  return recent.length > MAX_PER_WINDOW;
}

const clean = (v, max = 200) => String(v ?? "").trim().slice(0, max);

// ---------- Form endpoint ----------
app.post("/api/lead", async (req, res) => {
  const b = req.body || {};

  // Spam trap: real visitors never fill the hidden "website" field
  if (b.website) return res.json({ ok: true });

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

  // AppShree ERP public lead intake endpoint
  const CRM_API_URL = process.env.CRM_API_URL || "https://erp.appshree.in/api/leads/public";
  const CRM_API_KEY = process.env.CRM_API_KEY; // must match LEAD_INTAKE_KEY in the ERP's .env

  const headers = { "Content-Type": "application/json" };
  if (CRM_API_KEY) headers["x-api-key"] = CRM_API_KEY;

  try {
    const crmRes = await fetch(CRM_API_URL, {
      method: "POST",
      headers,
      // Field names exactly as AppShree ERP "Website API Setup" expects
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
      return res.status(502).json({ ok: false, error: "We could not save your request. Please try again or WhatsApp us." });
    }
    console.log("Leadx lead sent to CRM:", lead.companyName);
    return res.json({ ok: true });
  } catch (err) {
    console.error("Leadx CRM request failed:", err);
    return res.status(502).json({ ok: false, error: "We could not save your request. Please try again or WhatsApp us." });
  }
});

// Anything else goes back to the home page
app.use((req, res) => res.redirect("/"));

app.listen(PORT, () => console.log(`Leadx India running on port ${PORT}`));