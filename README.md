# CodeXa Internship — frontend starter

Local frontend-only development package based on `reference/specification.txt` and the supplied eight-color dark palette. No backend, payment, email, authentication, admin, or production data integrations. The CX text mark is a temporary placeholder, not a replacement official logo.

## Run on Windows
Open PowerShell in the extracted project directory (the directory containing `package.json`):

```powershell
npm install
npm run dev
```
Open http://localhost:3000. Node.js 20+ recommended. `npm run typecheck` and `npm run build` should be executed once dependencies are available. The authoring environment had no npm registry access, so compilation and browser testing have not been performed.

## First pass
- Homepage, five domain detail pages, public information pages.
- Five domain-specific seven-step forms with required-field validation and local draft saving (one draft at a time). Demo document filename only; no file storage. Use fictitious data only.
- Login, registration, password recovery demo views; no actual authentication.
- 18 applicant dashboard routes with local application progress, and placeholders for backend-dependent features. A demo submission does not imply actual selection.
- Exact supplied palette, responsive layout, reduced-motion support.

## Remaining work
Official logo asset, final business copy, complete document preview and optional uploads, robust draft editing/multi-domain rules, real assessment and interview interaction, payment/offer/onboarding interactions, accessibility and browser QA. All real integrations are intentionally deferred. No real admission availability is represented. Clear browser local storage to remove demo drafts.
