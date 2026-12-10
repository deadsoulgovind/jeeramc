# JeeraMC Secure Server Setup

To protect admin credentials so **zero secrets or hashes are exposed in browser files**:

1. `cd server`
2. `npm install`
3. Copy `.env.example` to `.env` and set your `ADMIN_PASSWORD_SCRYPT` and `SESSION_SECRET`.
4. Run `npm start` and host behind HTTPS (Nginx / Cloudflare / Caddy).
