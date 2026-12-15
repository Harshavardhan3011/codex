# CodeXa Internship Portal

Next.js application portal for CodeXa Agency. Local development starts in preview mode. Use fictional details in the preview. Live mode uses the configured Supabase project and Resend sender.

## Run locally

Requires Node.js 20 or newer.

```powershell
npm install
npm run dev
```

Open http://localhost:3000.

## Verify

```powershell
npx playwright install chromium
npm run test
npm run typecheck
npm run build
```

Set `PLAYWRIGHT_BROWSER_CHANNEL` to `msedge` to use an installed Microsoft Edge browser. Playwright starts a local server on port 3197.

## Architecture

- `app/` resolves public, domain, application, authentication, and dashboard URLs. Unsupported paths return HTTP 404.
- `components/` contains public and dashboard layouts, shared UI, the seven-step application workflow, and the public application ID tracker. The dashboard components remain available for future admin-provisioned accounts.
- `config/` contains site, theme, admission, batch, domain, application, assessment, selection, fee, navigation, dashboard, and notification settings.
- `hooks/` manages application form state and browser draft access. `services/` contains the storage repository, read-only catalog, admission actions, and preview service contracts.
- `schemas/` holds client validation. `types/` contains application and future workspace contracts. `lib/domains.json` contains the original curriculum and application prompts.
- `tests/` covers routes, the application workflow, local storage, catalog counts, fees, admission states, and responsive browser checks.

Drafts are stored by domain. Submission creates a browser-local application ID shown on the receipt. The public tracker accepts that ID in the same browser. Sign-in and dashboard URLs redirect to the ID tracker until applicant accounts are provisioned. A record saved by the previous portal is available under its original domain and migrates on edit. Clear this site's local storage to remove local drafts. The browser preview keeps only fictional resume filenames.

## Integration status

See the [pre-integration handoff](docs/pre-integration.md) for the environment setup, database migrations, available APIs, testing and remaining launch work. Production defaults to disabled until explicitly configured. No production integrations or legacy migration have been verified.
