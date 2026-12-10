# JeeraMC Cloudflare D1 (5 GB) + R2 (10 GB) Setup

Deploy this once (100% free tier) so all Admin Panel edits, images/videos, member accounts, and staff applications sync live on GitHub Pages + your custom domain:

1. Install Wrangler CLI:
   `npm install -g wrangler`
2. Log in to Cloudflare:
   `wrangler login`
3. Create your D1 database (5 GB free) and R2 bucket (10 GB free):
   `wrangler d1 create jeeramc-db`
   `wrangler r2 bucket create jeeramc-media`
   *(Copy the `database_id` printed by `wrangler d1 create` into `wrangler.toml`.)*
4. Initialize the database tables:
   `wrangler d1 execute jeeramc-db --remote --file=schema.sql`
5. Set your hidden Admin credentials & session secret (never stored in GitHub!):
   `wrangler secret put ADMIN_USERNAME`
   `wrangler secret put ADMIN_EMAIL`
   `wrangler secret put ADMIN_PASSWORD`
   `wrangler secret put SESSION_SECRET`
6. Deploy the Worker:
   `wrangler deploy`
7. Paste your Worker URL (e.g. `https://jeeramc-api.yourname.workers.dev`) into `js/config.js` (`cloudApi.url`) or in **Admin Panel -> Security -> Cloudflare D1 + R2 Live Database Sync**.
