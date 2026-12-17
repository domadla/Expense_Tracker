# Expense Tracker

## Connect to Supabase

1. Open your Supabase project. In **SQL Editor**, run [the users migration](supabase/migrations/20261217000000_create_users.sql) once. It creates `public.users` and adds a row for each existing and future Supabase Auth user.
2. Enable the Email provider in **Authentication → Sign In / Providers**. Under **Authentication → URL Configuration**, set the **Site URL** to your app's address. For local development the default Vite address is `http://localhost:5173`. Confirmation emails return users to this URL.
3. In the project’s **Connect** dialog, copy the project URL and publishable key. From the repository root in PowerShell, run `Copy-Item .env.example .env.local`. Fill in both entries in `.env.local` with your project values. The publishable key is intended for browser use. Keep secret and service-role keys server-side. [Supabase API keys](https://supabase.com/docs/guides/getting-started/api-keys)

   ```dotenv
   VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_YOUR_KEY
   ```

4. Run `npm install` and `npm run dev`. Restart Vite after changing the environment. For a deployment, set the same variables in the hosting provider’s build environment, update the Site URL to your deployed address, and rebuild.
5. Open **Create account** in the tracker. If email confirmation is enabled, follow the email link. Check **Authentication → Users** and **Table Editor → public.users** for the same user ID, then verify you can log out and log back in.

### User schema and storage

| Column in `public.users` | Type | Purpose |
| --- | --- | --- |
| `id` | `uuid` | Primary key referencing `auth.users.id`. Deleting the Auth user also deletes this row. |
| `created_at` | `timestamptz` | Account creation time, copied from Supabase Auth. |

Supabase Auth manages email and password credentials. A database trigger creates the application row, and row-level security lets each signed-in user read only their own row. [Supabase user management](https://supabase.com/docs/guides/auth/managing-user-data)

Leaving both variables empty runs the original browser-only account system. Existing local users register separately in Supabase. Expenses stay in browser storage and each Supabase user starts with a separate expense list on that browser. The original local accounts and lists are available in browser-only mode.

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
