# Pre-integration handoff

The apply repository owns the public form and its API. The existing central admin and intern applications are separate deployments. No production database migration, live payment, credential provisioning, or incumbent-account migration has been performed.

## Run or deploy

- Install dependencies with `npm ci`. Use `npm run dev` for the local preview. Use fictional data.
- Production defaults to `disabled` when the mode is unset or invalid. Explicit `preview` mode is for private demos and test builds. It keeps demo records in the browser. Public live APIs return HTTP 503 in preview and disabled modes.
- For a staging deployment, copy `.env.example` to a local ignored environment file or populate the hosting secret store. Use a staging Supabase project and outbound email sender. Set `CODEXA_APPLICATION_MODE=live` only after applying the staging migrations, publishing policies, and configuring the integrations.
- Supply `CODEXA_SUPABASE_URL`, server-only `CODEXA_SUPABASE_SECRET_KEY` and `CODEXA_SUPABASE_PUBLISHABLE_KEY`. The latter is used by the server when it verifies centralized Supabase Auth access tokens. Never put the secret key in a public environment variable.
- Use the migration's private `codexa-application-documents` bucket. An alternate `CODEXA_DOCUMENT_BUCKET` must be created with matching privacy and upload restrictions first.
- Configure the Resend key, verified sender, optional reply-to, and a persistent random `CODEXA_SECURITY_SECRET` at least 32 characters long. Changing it invalidates outstanding email confirmation codes. Configure the official policy version and published HTTPS privacy and terms URLs.
- Variables marked reserved in `.env.example` document future dependencies. Setting them alone does not activate PayXa, SMTP, a different identity provider, the connected portal APIs, or document verification.
- Enable admissions only after a batch is configured and its server-side constraints have been verified. Run `npm run typecheck`, `npm run build`, and `npm run test`. Browser tests use explicit preview mode. Local database tests use PGlite with stand-ins for Supabase-owned roles and the bucket catalog.

## Database and migration

The two additive Supabase migrations create prefixed admissions and workflow tables, server-only RPC functions, and a private PDF bucket. The admissions migration covers settings, domains, batches, verification, rate limits, applications, audit, and acknowledgement queue. The workflow migration covers account links, assessment schedules and attempts, interviews, payment orders, offer records, intern access, and notifications.

Apply the migrations to an isolated staging copy first. Inspect the existing schema, auth provider, bucket names, roles, integrations, and any conflicts with the prefixed objects. Take a verified backup and record counts and identifiers for existing application records and the 39 enrolled interns. Build and dry-run a source-to-target mapping using stable account identifiers. Compare counts and account access after import, rehearse recovery, and confirm both portals before switching traffic or redirecting the legacy site. These migrations do not import or delete legacy application or intern records.

## APIs

All responses containing application data use `Cache-Control: no-store`. Public status returns the application reference, batch, domain, stage, status, and update time. It excludes applicant contact details, responses, and documents. The reference acts as a private lookup key. Central admin integrations should call from their own backend using the signed-in operator's Supabase bearer token. Grant that operator an explicit entry in `codexa_admission_admins` after verifying their identity. There is no new admin site in this repo.

| Method and path | Purpose |
|---|---|
| `GET /api/admissions/{domain}` | Currently open batches with capacity, required document kinds, and configured question overrides |
| `POST /api/applications/verify` | Email a time-limited confirmation code for the supplied `email` |
| `POST /api/applications` | Multipart submission containing `domain`, JSON `values`, `verification`, displayed `fee` in minor units, `policy-version`, four required confirmation checkboxes, and PDF attachments |
| `POST /api/applications/track` | Lookup by `reference` |
| `GET /api/admin/admissions`, `PATCH /api/admin/admissions` | Read or update global, domain, and batch settings. Updates use `kind` and `payload` and produce audit records |
| `GET /api/admin/applications`, `GET /api/admin/applications/{reference}` | Authorized list and detail |
| `PATCH /api/admin/applications/{reference}` | Review with `stage`, `status`, and current `revision` |
| `GET /api/admin/applications/{reference}/documents/{kind}` | Authorized private download |
| `POST /api/admin/applications/{reference}/acknowledgement` | Retry unsent acknowledgement |
| `POST /api/admin/applications/{reference}/account` | Link an existing verified centralized Supabase account by `userId`. The email must match |
| `GET /api/applicant/{reference}` | Workspace data for the linked applicant. Interviewer notes and assessment answer keys are excluded |
| `POST /api/applicant/{reference}/assessments` | Start or resume by `scheduleId` |
| `PATCH /api/applicant/attempts/{id}` | Save an answer with `questionId` and `answer`, or submit with `submit: true` |

The upload limit is 4 MiB for the multipart request. Live drafts stay in memory. Preview drafts still use browser storage. Timed assessment APIs require linked credentials and handle expiration when an attempt is updated. There is no separate background timer worker.

## Remaining before launch

- Verify the deployed Supabase REST/Auth/storage contracts, Resend sender and delivery, role grants, rate limits, and staging migrations. Add integration tests against a real staging project. Add upload malware scanning and orphan cleanup, automated outbox processing, up-to-date retention and privacy controls, and a restore drill.
- Wire the separate central admin and intern repos to the APIs. Confirm the production identity issuer and session hand-off. Add the protected dashboard UI for the 18 modules, access before credentials for invited assessment or interview stages, and direct admin support and correction workflows.
- Author and approve all five assessment banks, manage schedules in the central admin, add applicant exam UI, manual grading and result publishing, an expiry worker, interview scheduling and rescheduling, and notifications across selection stages.
- Finish waitlist operations, batch content publishing, policy copy, review decisions and notices, and any outstanding launch-specific admissions controls.
- Confirm the official PayXa API and webhook contract. Implement checkout, verification, reconciliation, waivers/refunds and receipts. The database enforces payment eligibility and duplicate active orders. The offer issue and decision database routines are foundations only. The offer API/UI, PDF rendering, official signatures, verification endpoint, and intern portal activation still need implementation.
- Verify migration of existing applications and all 39 enrolled interns before any live cutover.
