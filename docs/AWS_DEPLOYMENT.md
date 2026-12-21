# AWS Deployment Guide (SSR Next.js + MongoDB Atlas + Admin CMS)

This application requires **server-side rendering, Route Handlers, authenticated sessions, and MongoDB Atlas connectivity**. Do **not** deploy it as a static S3 website.

## Current environment status (2026-12-20)

- **AWS CLI:** Not installed on this development workstation.
- **Account / Free Tier verification:** Not inspected (no AWS credentials present locally). No billable AWS resources have been provisioned.
- **MongoDB Atlas:** Live Free M0 cluster (`salt_story_studio`) is configured via `.env.local` and verified.

## Recommended AWS Hosting Path

1. **AWS App Runner** (containerized using the provided [Dockerfile](../Dockerfile)) or **AWS Amplify Hosting (SSR)** — both support Next.js 16 Node SSR, Route Handlers, automatic HTTPS certificates, and environment variable injection.
2. **Minimum required production environment variables** (store in AWS App Runner / Secrets Manager / SSM Parameter Store — never commit `.env.local`):
   - `MONGODB_URI`
   - `MONGODB_DB=salt_story_studio`
   - `AUTH_SECRET` (cryptographically random string, min 32 characters)
   - `AUTH_URL` (`https://<your-domain>`)
   - `NEXT_PUBLIC_SITE_URL` (`https://<your-domain>`)
   - Optional for Cloudinary image uploads: `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
3. **MongoDB Atlas Network Access:** Allowlist the deployed AWS service outbound IP / VPC NAT Gateway IP (avoid `0.0.0.0/0` in production where feasible).
4. **HTTPS Requirement:** Admin login cookies set `Secure` automatically when `NODE_ENV=production` and `AUTH_URL` starts with `https://`. Do not expose `/admin` publicly over plain HTTP.
5. **Provisioning the first admin account (run once securely over TLS):**
   ```powershell
   $env:ADMIN_EMAIL="admin@your-domain.com"
   $env:ADMIN_PASSWORD="<strong-12+-char-password>"
   $env:ADMIN_NAME="Studio Admin"
   $env:ADMIN_ROLE="super_admin"
   npm run admin:provision
   ```

## Temporary Secure Public Demo Alternative

If AWS account verification is still pending for the client meeting, you can demo safely from your machine over HTTPS using Cloudflare Tunnel (`cloudflared tunnel --url http://localhost:3000`) or ngrok while keeping `/admin` locked (without `AUTH_SECRET`, `/admin/login` stays fail-closed). Clearly distinguish any temporary tunnel demo from final AWS production deployment.
