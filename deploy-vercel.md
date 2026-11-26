# Vercel Deployment Guide for Demy Software Solutions

## 1) Prepare the project

```bash
cd D:\Demy_Website
npm install
npm run build
```

## 2) Login to Vercel

```bash
npx vercel login
```

Then choose your GitHub account or email-based login flow.

## 3) Deploy to production

```bash
npx vercel --prod
```

## 4) Add environment variables in Vercel dashboard

Set the following variables under Project > Settings > Environment Variables:

- SMTP_HOST
- SMTP_PORT
- SMTP_USER
- SMTP_PASS
- RECIPIENT_EMAIL

Example values:

- SMTP_HOST = smtp.gmail.com
- SMTP_PORT = 587
- SMTP_USER = your-email@gmail.com
- SMTP_PASS = your-app-password
- RECIPIENT_EMAIL = info@demysoftwaresolutions.com

## 5) Optional: set custom domain

In Vercel, go to:

- Project > Settings > Domains

Then add your custom domain, for example:

- demysoftwaresolutions.com
- www.demysoftwaresolutions.com

## 6) Post-deployment checks

- Ensure the homepage loads correctly
- Test the contact form submission
- Verify the WhatsApp button opens correctly
- Confirm Google indexing and sitemap setup later

## 7) Notes

This project is configured for a Vercel static + serverless deployment model. The contact form uses the `/api/contact` endpoint with Nodemailer and SMTP.
