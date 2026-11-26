# GitHub + Vercel Deployment Flow

## Step 1: Create GitHub repository
1. Open GitHub.
2. Click New repository.
3. Name the repository, for example: `demy-software-solutions`.
4. Keep it public or private depending on your preference.
5. Create the repository.

## Step 2: Push the project to GitHub
Run the following commands in the project folder:

```bash
git init
git add .
git commit -m "Initial website setup"
git branch -M main
git remote add origin <your-github-repository-url>
git push -u origin main
```

## Step 3: Log in to Vercel
```bash
npx vercel login
```

## Step 4: Import the GitHub project
1. Open Vercel dashboard.
2. Click Add New Project.
3. Select the GitHub repository.
4. Import the project.
5. Keep the framework as Vite or default static site detection.

## Step 5: Set build settings
Use these values if required:
- Build command: `npm run build`
- Output directory: `dist`

## Step 6: Add environment variables
Go to Project > Settings > Environment Variables and add:

- SMTP_HOST
- SMTP_PORT
- SMTP_USER
- SMTP_PASS
- RECIPIENT_EMAIL

Example:
- SMTP_HOST = smtp.gmail.com
- SMTP_PORT = 587
- SMTP_USER = your-email@gmail.com
- SMTP_PASS = your-app-password
- RECIPIENT_EMAIL = info@demysoftwaresolutions.com

## Step 7: Deploy production
```bash
npx vercel --prod
```

## Step 8: Add custom domain (optional)
1. Go to Project > Settings > Domains.
2. Add your custom domain.
3. Verify DNS records.
4. Wait for SSL certificate activation.

## Step 9: Final QA
- test homepage
- test contact form
- test WhatsApp button
- verify sitemap and robots.txt
- confirm site loads correctly on mobile
