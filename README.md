# Leadx India – Website + Appshree CRM

```
leadx-india/
├── index.html        # your site (form posts to /api/lead)
├── api/lead.js       # server function: sends form to Appshree CRM (+ optional email)
├── package.json
├── .env.example      # settings template – real keys go in Vercel, not in code
└── .gitignore
```

## 1. One-time installs
- Node.js LTS: https://nodejs.org
- Git: https://git-scm.com
- Free accounts on GitHub and Vercel (sign in to Vercel with GitHub)

## 2. Start from a new folder
```bash
mkdir leadx-india && cd leadx-india
# copy the files from this zip into the folder
npm install
npm install -g vercel
```

## 3. Test on your computer
```bash
cp .env.example .env.local      # Windows: copy .env.example .env.local
# open .env.local and paste your Appshree CRM URL + API key
vercel dev
```
Open http://localhost:3000, submit the form, and check the lead appears in Appshree CRM.

## 4. Deploy
```bash
git init && git add . && git commit -m "Leadx India site"
# create an empty repo on github.com, then:
git remote add origin https://github.com/<you>/leadx-india.git
git branch -M main && git push -u origin main
```
On vercel.com: **Add New → Project → import leadx-india → Deploy**.
Then **Settings → Environment Variables**: add every variable from `.env.example`
with real values, and **Redeploy**.

## 5. Your own domain
Vercel → Project → **Settings → Domains** → add `leadxindia.com` (or similar)
and copy the DNS records shown into your domain registrar (GoDaddy, Hostinger…).

## Matching Appshree CRM's format
Ask Appshree (or check their API docs) for:
1. The endpoint URL for creating a lead
2. How the key is sent (`Authorization: Bearer …` or `x-api-key: …`)
3. The field names they expect

Edit the `body: JSON.stringify({...})` block in `api/lead.js` to match their field names.
Errors appear in Vercel → Project → **Logs**.
