// Serverless function: receives the website form and pushes it to Appshree CRM.
// The CRM API key stays on the server (environment variable) and never reaches the browser.
import nodemailer from "nodemailer";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  const body = typeof req.body === "string" ? safeJson(req.body) : req.body || {};

  // Spam trap: real visitors never fill the hidden "website" field
  if (body.website) return res.status(200).json({ ok: true });

  const lead = {
    fullName: clean(body.fullName),
    companyName: clean(body.companyName),
    workEmail: clean(body.workEmail),
    phone: clean(body.phone),
    industry: clean(body.industry),
    leadTier: clean(body.leadTier),
    requirements: clean(body.requirements, 2000),
  };

  if (!lead.fullName || !lead.companyName || !lead.workEmail || !lead.phone) {
    return res.status(400).json({ ok: false, error: "Missing required fields" });
  }
  if (!/^\S+@\S+\.\S+$/.test(lead.workEmail)) {
    return res.status(400).json({ ok: false, error: "Invalid email" });
  }

  const results = { crm: "skipped", email: "skipped" };

  // 1) Push to Appshree CRM
  if (process.env.CRM_API_URL && process.env.CRM_API_KEY) {
    try {
      const headerName = process.env.CRM_AUTH_HEADER || "Authorization";
      const prefix = process.env.CRM_AUTH_PREFIX ?? "Bearer ";
      const crmRes = await fetch(process.env.CRM_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          [headerName]: `${prefix}${process.env.CRM_API_KEY}`,
        },
        // Change these field names to match what Appshree CRM expects
        body: JSON.stringify({
          name: lead.fullName,
          company: lead.companyName,
          email: lead.workEmail,
          mobile: lead.phone,
          industry: lead.industry,
          plan: lead.leadTier,
          notes: lead.requirements,
          source: "Leadx India Website",
        }),
      });
      results.crm = crmRes.ok ? "sent" : `error ${crmRes.status}`;
      if (!crmRes.ok) console.error("CRM error:", crmRes.status, await crmRes.text());
    } catch (err) {
      results.crm = "error";
      console.error("CRM request failed:", err);
    }
  }

  // 2) Optional: email notification to your inbox
  if (process.env.SMTP_HOST && process.env.NOTIFY_TO) {
    try {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT || 465),
        secure: Number(process.env.SMTP_PORT || 465) === 465,
        auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
      });
      await transporter.sendMail({
        from: process.env.SMTP_FROM || process.env.SMTP_USER,
        to: process.env.NOTIFY_TO,
        replyTo: lead.workEmail,
        subject: `New Leadx enquiry: ${lead.companyName} (${lead.industry})`,
        text: Object.entries(lead).map(([k, v]) => `${k}: ${v}`).join("\n"),
      });
      results.email = "sent";
    } catch (err) {
      results.email = "error";
      console.error("Email failed:", err);
    }
  }

  const delivered = results.crm === "sent" || results.email === "sent";
  return res.status(delivered ? 200 : 502).json({ ok: delivered, results });
}

function clean(v, max = 200) {
  return String(v ?? "").trim().slice(0, max);
}
function safeJson(s) {
  try { return JSON.parse(s); } catch { return {}; }
}
