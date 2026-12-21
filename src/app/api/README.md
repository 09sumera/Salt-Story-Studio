# Route Handlers

Server-side read-only API Route Handlers implemented in Phase K1 (`GET` only; unsupported methods return `405 Method Not Allowed`):

- `GET /api/health` — Database connection health check (no URI/credentials exposed)
- `GET /api/services` — Published services with `deliverableTotal` metadata (76)
- `GET /api/services/[slug]` — Single published service (`400` invalid slug, `404` missing/draft)
- `GET /api/projects` — Published projects with optional `?category=` and `?featured=` filters + category counts
- `GET /api/projects/[slug]` — Single published project (`400` invalid slug, `404` missing/draft)
- `GET /api/industries` — Published industries
- `GET /api/site-settings` — Public studio settings (navigation, about, values, departments, process stages)
- `GET /api/articles` — Published journal articles
- `GET /api/team-members` — Published team members
- `GET /api/faqs` — Published FAQs

No public endpoint exposes `admins`, credentials, or stack traces. Mutation/CRUD endpoints, Auth.js authentication, admin dashboard, and Cloudinary uploads are deferred to Phase K2.
