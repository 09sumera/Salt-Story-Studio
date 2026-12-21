# MongoDB Atlas Setup

The application expects an Atlas connection string in the server-only `MONGODB_URI` variable and database name `salt_story_studio` in `MONGODB_DB`. The example file is `.env.example`; copy it to `.env.local` and fill values locally. `.env.local` is ignored by Git. Do not commit credentials or place MongoDB variables in `NEXT_PUBLIC_*` variables.

## Atlas checklist

1. Create or select the client's MongoDB Atlas organization, project and cluster.
2. Create a database user with a strong generated password and only the privileges needed by the application.
3. Configure Atlas Network Access for the application host. For local development, allow only the developer's current IP where practical; avoid broad network access.
4. Copy the Node.js driver URI from Atlas and replace its username/password placeholders. URL-encode special characters in the password.
5. Set `MONGODB_URI` in `.env.local`. Set `MONGODB_DB=salt_story_studio`.
6. Start the server and verify an application connection only after authorized credentials and network access are available.

Example URI shape (not a credential):

```text
mongodb+srv://<username>:<password>@<cluster-host>/<database>
```

No Atlas cluster, database user, credentials or live connection is created or verified in Phase A/B. The app utility selects `salt_story_studio` using the Mongoose `dbName` option, regardless of the database segment in the URI.

## Application boundary

Import `connectToDatabase` only from server code such as Route Handlers or Server Components. `src/lib/db.ts` imports `server-only`, rejects a missing URI and caches both the connection and connection promise on `globalThis`. Never import it from a Client Component. Admin authorization and all data APIs will be added in their dedicated phases.

Planned collections: `admins`, `services`, `projects`, `articles`, `team_members`, `industries`, `site_settings`, `faqs`, `media`.
