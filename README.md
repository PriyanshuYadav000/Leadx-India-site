# Leadx India – Website

Marketing website for **Leadx India**, a performance-based qualified lead generation service by **Appshree Ventures Pvt. Ltd.**

Leadx India captures enquiries from Meta Ads, Google Ads and industry portals, qualifies them with instant voice calls, WhatsApp follow-up and AI intent scoring plus human audit, and hands over only verified, sales-ready leads. Clients pay no monthly retainer and no sales commission, only a one-time setup and an agreed fee per qualified lead.

---

## Tech stack

| Part | Technology |
| --- | --- |
| Page | Static HTML (`index.html`) |
| Styling | Tailwind CSS, pre-built to `assets/css/style.css` |
| Icons | Lucide |
| Contact form backend | PHP (`api/lead.php`), sends leads to Appshree CRM |
| Hosting | Hostinger (auto-deploys from this repo's `main` branch) |
| Domain | GoDaddy, pointed to Hostinger nameservers |

## Project structure

```
.
├── index.html                 # The full website
├── assets/css/style.css       # Compiled Tailwind CSS (committed, Hostinger does not build)
├── src/input.css              # Tailwind source CSS
├── tailwind.config.js         # Brand colours, fonts, animations
├── package.json / package-lock.json
├── api/lead.php               # Receives the contact form and pushes it to Appshree CRM
├── leadx-config.example.php   # Template for the private config (no real keys)
└── .gitignore
```

## How the contact form works

1. A visitor submits the form. The browser sends JSON to `/api/lead.php`.
2. `lead.php` validates the fields, blocks bots with a hidden honeypot field, and sends the lead to the Appshree CRM API.
3. Optionally, it also emails a notification to the sales inbox.

The CRM API key **is never stored in this repository**. It lives in `leadx-config.php` on the Hostinger server, one level above `public_html`, so it cannot be opened in a browser.

## Local development

```bash
# install build tools (first time only)
npm install

# rebuild CSS after changing classes in index.html or src/input.css
npx tailwindcss -i ./src/input.css -o ./assets/css/style.css --minify

# preview the site with PHP's built-in server
php -S localhost:8000
```

Open http://localhost:8000. Locally the form will reply "Server not configured" unless you create a `leadx-config.php` one folder above the project. That is expected.

> Always commit the rebuilt `assets/css/style.css`. Hostinger serves files as they are and does not run `npm`.

## Deployment (Hostinger)

1. **Connect the repo (once):** hPanel → Websites → Dashboard → Advanced → Git → Continue with GitHub → select this repo, branch `main`, leave the directory empty (deploys to `public_html`).
2. **Add the config (once):** hPanel → File Manager → open the folder that contains `public_html` → create `leadx-config.php` from `leadx-config.example.php` and fill in the real Appshree CRM URL and API key.
3. **Deploy updates:** every push to `main` redeploys automatically.

```bash
git add -A
git commit -m "Describe your change"
git push origin main
```

## Configuration (`leadx-config.php` on the server)

| Key | Purpose |
| --- | --- |
| `CRM_API_URL` | Appshree CRM endpoint for creating a lead |
| `CRM_API_KEY` | Appshree CRM API key |
| `CRM_AUTH_HEADER` | Header name for the key (default `Authorization`) |
| `CRM_AUTH_PREFIX` | Prefix before the key (default `Bearer `, use `''` for none) |
| `NOTIFY_TO` | Email that receives new-lead alerts (leave `''` to turn off) |
| `MAIL_FROM` | Sender address for those alerts |

To match Appshree's expected field names, edit the `$payload` block in `api/lead.php`.

## Troubleshooting

- **Form shows an error:** check hPanel → Advanced → Error logs for lines starting with `Leadx`.
- **Styles look broken after a change:** rebuild `assets/css/style.css` and push it.
- **Site not updating:** hPanel → Advanced → Git → Redeploy.

## Security

- Never commit `leadx-config.php`, `.env` files or any API key. They are listed in `.gitignore`.
- If a key is ever pushed by mistake, rotate it in Appshree CRM immediately. Deleting the file does not remove it from Git history.

---

© 2026 Appshree Ventures Pvt. Ltd. All rights reserved.