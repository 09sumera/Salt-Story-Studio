# MongoDB models

All nine Mongoose schemas mapped to the collections in `collections.ts` are implemented in Phase K1 (`src/models/index.ts` re-exports all models):

- `admins` (`admin.ts`) — Admin accounts (`passwordHash` has `select: false`; never exposed publicly)
- `services` (`service.ts`) — Creative services and all 76 deliverables
- `projects` (`project.ts`) — Portfolio studies, categories, gallery media, and publication status
- `articles` (`article.ts`) — Journal articles (empty until approved editorial content is added)
- `team_members` (`team-member.ts`) — Team profiles (empty until approved records are supplied)
- `industries` (`industry.ts`) — Industry contexts and linked service slugs
- `site_settings` (`site-settings.ts`) — Primary studio settings, About copy, values, departments, and process stages
- `faqs` (`faq.ts`) — Frequently asked questions (empty until approved copy is added)
- `media` (`media.ts`) — Media asset metadata ready for Cloudinary integration in Phase K2

Each model uses explicit collection names, `timestamps: true`, `versionKey: false`, hot-reload-safe registration, and targeted indexes.
