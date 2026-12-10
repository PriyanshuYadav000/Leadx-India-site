# Leadx India – Website

Marketing website for **Leadx India**, a performance-based qualified lead generation service by **Appshree Ventures Pvt. Ltd.**

Leadx India captures enquiries from Meta Ads, Google Ads and industry portals, qualifies them with instant voice calls, WhatsApp follow-up and AI intent scoring plus human audit, and hands over only verified, sales-ready leads. Clients pay no monthly retainer and no sales commission, only a one-time setup and an agreed fee per qualified lead.

---

## Tech stack

| Part | Technology |
| --- | --- |
| Page | Static HTML (`index.html`) |
| Styling | Tailwind CSS v3, pre-built to `assets/css/style.css` |
| Icons | Lucide (pinned CDN version) |
| Server | Node.js 18+ with Express (`server.js`) |
| Lead storage | AppShree ERP – Leads (`https://erp.appshree.in/leads`) |
| Hosting | Hostinger Node.js Web App (deploys from this repo's `main` branch) |
| Domain | GoDaddy, pointed to Hostinger |

## Project structure

```
.
├── index.html             # The full website (sections 01–07 + FAQ)
├── server.js              # Serves the site and sends the form to AppShree ERP
├── assets/css/style.css   # Compiled Tailwind CSS (committed – the site loads this)
├── src/input.css          # Tailwind source CSS
├── tailwind.config.js     # Brand colours, fonts, shadows, animations
├── package.json           # Scripts and dependencies (express, tailwindcss)
├── package-lock.json
├── .gitignore
└── README.md
```

## How the "07 Start your pilot" form works

1. A visitor fills in the form and clicks **Submit Partnership Request**.
2. The browser sends the fields as JSON to **`/api/lead`** on this site.
3. `server.js` then:
   - drops bot submissions (hidden honeypot field `website`),
   - limits each visitor to 5 submissions per 10 minutes,
   - checks required fields, email format and phone number (10+ digits),
   - forwards the lead to **`POST https://erp.appshree.in/api/leads/public`**.
4. The lead appears in AppShree ERP → **Leads** with status **NEW**.

Fields sent to AppShree ERP:

| Website form field | AppShree ERP field |
| --- | --- |
| Full name | `fullName` |
| Company / brand | `companyName` |
| Work email | `workEmail` |
| Phone / WhatsApp | `phone` |
| Industry | `industryVertical` |
| Preferred lead plan | `preferredLeadPlan` |
| Target city and requirements | `requirements` |
| (fixed) | `source: "Leadx India Website"` |

The API key is **never** in the browser or in this repository. It is read from an environment variable on the server and sent as the `x-api-key` header.

Only `index.html` and the `assets/` folder are public. `server.js`, `package.json`, `src/` and `node_modules/` cannot be opened from the browser.

## Run locally

```bash
npm install
npm start                          # without a key
CRM_API_KEY="your-key" npm start   # with a key (if LEAD_INTAKE_KEY is set on the ERP)
```

Open http://localhost:3000, submit the form, then click **Refresh** at https://erp.appshree.in/leads.

### Rebuild the CSS after design changes

```bash
npx tailwindcss -i ./src/input.css -o ./assets/css/style.css --minify
```

Always commit the rebuilt `assets/css/style.css`.

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `CRM_API_KEY` | Only if the ERP has `LEAD_INTAKE_KEY` set | Sent as `x-api-key`. Must match `LEAD_INTAKE_KEY` in the ERP's `.env` exactly. |
| `CRM_API_URL` | No | Defaults to `https://erp.appshree.in/api/leads/public` |
| `PORT` | No | Set automatically by Hostinger. Defaults to `3000` locally. |

Recommended: set `LEAD_INTAKE_KEY` on the ERP and the same value as `CRM_API_KEY` on Hostinger, so only this website can add leads.

## Deploy on Hostinger

1. hPanel → **Websites → Add Website → Node.js Apps** → import this GitHub repo, branch `main`.
2. **Start command:** `npm start`
3. **Environment variables:** add `CRM_API_KEY` (if used).
4. Deploy, then connect the domain to this app.

To publish changes:

```bash
git add -A
git commit -m "Describe your change"
git push
```

## Troubleshooting

| What you see | Meaning / fix |
| --- | --- |
| Form says "We could not save your request" | Check the app logs for `Leadx CRM error <code>` |
| `Leadx CRM error 401` or `403` | `CRM_API_KEY` does not match the ERP's `LEAD_INTAKE_KEY` |
| `Leadx CRM error 404` | Wrong `CRM_API_URL` |
| `Leadx CRM error 400` / `422` | ERP rejected a field – check the field names above |
| "Too many requests" | Same visitor sent more than 5 forms in 10 minutes – wait and retry |
| Styles look broken | Rebuild `assets/css/style.css` and push it |

## Security

- Never commit `.env` files or any API key – they are listed in `.gitignore`.
- If a key is ever pushed by mistake, change `LEAD_INTAKE_KEY` on the ERP and `CRM_API_KEY` on Hostinger immediately. Deleting the file does not remove it from Git history.

## Before launch (TODO)

- Replace `91XXXXXXXXXX` with the real WhatsApp number in `index.html`.
- Replace `https://www.example.com/` with the live domain (canonical, Open Graph, JSON-LD).
- Add a 1200×630 share image for Open Graph.

---

© 2026 Appshree Ventures Pvt. Ltd. All rights reserved.