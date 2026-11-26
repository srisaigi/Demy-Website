# Admin Backend with Login and Persistent Storage

## Overview
This project includes a simple admin backend with:
- login using username/password
- session-based authentication
- JSON file storage for website content
- protected admin editing access

## Default admin credentials
- Username: `demyadmin`
- Password: `Demy@Admin2026`

## Important security note
Change the default password immediately in production. Store credentials in secure environment variables if deployment is moved to a production server.

## How it works
- Authentication is managed through Express session middleware.
- Stored content is kept in `data/database.json`.
- The admin page updates the data file through authenticated API routes.

## Run locally
```bash
npm install
node server.js
```

Then visit:
- http://localhost:4173/admin.html

## Production note
For a robust enterprise solution, this can be upgraded to:
- PostgreSQL or MongoDB
- JWT auth and refresh tokens
- role-based admin roles
- audit logs
- cloud hosting and database service
