# Demy Software Solutions Website

A premium corporate website for Demy Software Solutions, built as a Vite-powered static front end with an admin backend, production-ready SEO files, and deployment guidance.

## Project structure

- `index.html` – homepage
- `about.html` – company overview
- `services.html` – service catalog
- `industries.html` – industries served
- `technology.html` – technology stack
- `projects.html` – portfolio and case studies
- `careers.html` – hiring section
- `contact.html` – lead capture section
- `styles.css` – premium corporate styling
- `main.js` – navigation and form behavior
- `server.js` – Express backend with protected admin/auth routes
- `admin-login.html` – admin login UI
- `admin.html` – CMS editing interface
- `api/contact.js` – SMTP-based contact form endpoint
- `proposal.md` – client-facing proposal
- `handover-checklist.md` – final project handover checklist
- `github-vercel-deployment-flow.md` – GitHub + Vercel deployment guide
- `admin-backend.md` – backend security and storage notes

## Local run

```bash
npm install
npm run build
node server.js
```

Then open:
- `http://localhost:4173`
- `http://localhost:4173/admin-login.html`

## Admin credentials

Default demo admin:
- Username: `demyadmin`
- Password: `Demy@Admin2026`

Change these immediately in production and store them as environment variables.

## Deployment notes

The project is Vercel-ready and includes:
- `vercel.json`
- `sitemap.xml`
- `robots.txt`
- SMTP environment variable guidance

For the full deployment flow, see `github-vercel-deployment-flow.md`.

## Production hardening checklist

- Replace default admin credentials
- Set `SESSION_SECRET` in production
- Set `ADMIN_USERNAME` and `ADMIN_PASSWORD`
- Add a MongoDB connection with `MONGO_URI` when using the database-backed mode
- Configure real SMTP values for contact form delivery
- Connect to a real domain and custom DNS records
- Add analytics and monitoring

## Handover package

- `proposal.md`
- `handover-checklist.md`
- `github-vercel-deployment-flow.md`
- `admin-backend.md`

## Git repo

```bash
git init
git add .
git commit -m "Initial corporate website setup"
git branch -M main
git remote add origin <github-url>
git push -u origin main
```
