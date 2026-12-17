# Expense Tracker

## Connect to Supabase

1. In your Supabase project’s **SQL Editor**, run any unapplied files in [supabase/migrations](supabase/migrations) in filename order. They create the user and expense tables, personal categories, and row-level access policies.
2. Enable the Email provider in **Authentication → Sign In / Providers**. Under **Authentication → URL Configuration**, set the **Site URL** to your app's address. For local development the default Vite address is `http://localhost:5173`. Confirmation emails return users to this URL.
3. In the project’s **Connect** dialog, copy the project URL and publishable key. Set both values in `.env` or `.env.local` in the repository root. The publishable key is intended for browser use. Keep secret and service-role keys server-side. [Supabase API keys](https://supabase.com/docs/guides/getting-started/api-keys)

   ```dotenv
   VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_YOUR_KEY
   ```

4. With Node.js 22.18+ or 24+, run `npm install` and `npm run dev` to start the tracker and its API together. Restart Vite after changing the environment. To deploy, set the same variables at build time and runtime, run `npm run build`, then `npm start` on a Node host. The server serves the built tracker and API on `PORT` (default 3000). Set the Supabase Site URL to your deployed HTTPS address.
5. Open **Create account** in the tracker. If email confirmation is enabled, follow the email link. Check **Authentication → Users** and **Table Editor → public.users** for the same user ID, then verify you can log out and log back in.

### Authentication API

Both endpoints accept JSON with `email` and `password`. The server normalizes email addresses, validates credentials, and uses the project’s publishable key to call Supabase Auth.

| Endpoint | Result |
| --- | --- |
| `POST /api/auth/signup` | Requires an 8-character minimum password. Returns `confirm-email` when confirmation is required, or a session if Supabase signs the user in immediately. |
| `POST /api/auth/login` | Returns a session on success. An incorrect email or password returns HTTP 401. |

The routes live in `server/auth/router.ts` and the Supabase calls live in `server/auth/service.ts`. In the browser, `src/auth/authApi.ts` passes a successful session to the Supabase client. `useAuthSession.ts` handles session changes and logout. Run `npm test` to exercise both routes against a local test service.

### User schema and storage

| Column in `public.users` | Type | Purpose |
| --- | --- | --- |
| `id` | `uuid` | Primary key referencing `auth.users.id`. Deleting the Auth user also deletes this row. |
| `created_at` | `timestamptz` | Account creation time, copied from Supabase Auth. |

Supabase Auth manages email and password credentials. A database trigger creates the application row, and row-level security lets each signed-in user read only their own row. [Supabase user management](https://supabase.com/docs/guides/auth/managing-user-data)

Signed-in Supabase users save expenses to their account through the Supabase Data API. The entry form uses active personal categories. Filters and totals also include historical expenses in archived categories. The dashboard and **Generate file** dialog both filter by month, year, and category. Select **All months** for a whole year, **All years** for a month across years, or both for the full history. Expenses saved by older versions on this device remain visible on this browser.

Leaving both environment variables empty runs the browser-only tracker. Local accounts keep their existing expenses and register separately in Supabase.

## React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `tsrs` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.
