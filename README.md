# CodeXa Internship Portal

Next.js frontend for the CodeXa Agency internship application. The portal is a local demonstration. Use fictional details in the forms. Demo applications and resume filenames stay in the browser.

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
- `components/` contains public and dashboard layouts, shared UI, the seven-step application workflow, and independent components for the 18 dashboard sections.
- `config/` contains site, theme, admission, batch, domain, application, assessment, selection, fee, navigation, dashboard, and notification settings.
- `hooks/` manages application form state and browser draft access. `services/` contains the storage repository, read-only catalog, admission actions, and preview service contracts.
- `schemas/` holds client validation. `types/` contains application and future workspace contracts. `lib/domains.json` contains the original curriculum and application prompts.
- `tests/` covers routes, the application workflow, local storage, catalog counts, fees, admission states, and responsive browser checks.

Drafts are stored by domain. A record saved by the previous portal is available under its original domain and migrates on edit. Clear this site's local storage to remove local drafts. The browser preview keeps only fictional resume filenames.

## Integration status

Live admissions and batch publishing, identity and sessions, assessment delivery, interview scheduling, payments, verified offer letters, and intern activation require future backend integration. The preview does not send applications, files, email, or payments. Client validation must be paired with server validation before launch. The original program requirements remain in `reference/specification.txt`.
