# CodeXa Internship Portal

CodeXa Agency’s application portal for its two-month remote internship program. Applicants choose a track, complete a seven-step application, and use the issued application ID to check their status. The repository includes the public website, application and tracking APIs, server integrations, and Supabase migrations.

**Project status**

The local preview works without credentials. Live submission, email verification, tracking, central admin APIs, and applicant workspace APIs are implemented in this repository and still need verification against the real staging services. Production defaults to disabled. The central admin and intern portals are separate deployments.

## Contents

- [Quick start](#quick-start)
- [Applicant journey](#applicant-journey)
- [Selection stages and status](#selection-stages-and-status)
- [Operating modes](#operating-modes)
- [Architecture](#architecture)
- [Data model and access](#data-model-and-access)
- [Staging configuration](#staging-configuration)
- [Staging acceptance checklist](#staging-acceptance-checklist)
- [API overview](#api-overview)
- [API request and response examples](#api-request-and-response-examples)
- [Testing](#testing)
- [Troubleshooting](#troubleshooting)
- [Remaining work and launch](#remaining-work-and-launch)

## Quick start

Use Node.js 20 or newer and npm. From the repository root:

```powershell
npm ci
npm run dev
```

Open the [local homepage](http://localhost:3000/), [application track picker](http://localhost:3000/apply), or [application tracker](http://localhost:3000/track). With no mode configured, development starts in preview mode. Use fictional information and the demo resume. The local preview can be tried without setting up Supabase or Resend.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Next.js development server. |
| `npm run typecheck` | Check TypeScript without emitting files. |
| `npm run build` | Create the Next.js production build. |
| `npm start` | Serve the production build. |
| `npm test` | Run the Playwright browser, API, rule, and database checks. |

## Applicant journey

The public flow begins at `/apply`. Applicants can start without an account. In live mode, the form uses the currently open batches, available capacity, required document kinds, and any configured questions for the selected track.

| Code | Internship track | Details | Application |
| --- | --- | --- | --- |
| FSE | AI-Powered Full Stack Engineering | `/domains/fse` | `/apply/fse` |
| AIA | Agentic AI & Intelligent Automation | `/domains/aia` | `/apply/aia` |
| CSE | Cyber Defence & Security Engineering | `/domains/cse` | `/apply/cse` |
| DIA | Data Intelligence & Analytics | `/domains/dia` | `/apply/dia` |
| CDE | Cloud & DevOps Engineering | `/domains/cde` | `/apply/cde` |

1. Complete personal information, education, technical profile, track questions, availability, documents, and review.
2. Once a section’s required answers are valid, the form advances after a short pause. **Stay on this step** keeps the section open for editing, and applicants can revisit completed sections. Final submission always requires an explicit action.
3. In live mode, confirm the email address with an emailed code and acknowledge the fee, privacy policy, terms, and accuracy declaration. Successful submission creates a server-issued application ID and queues an email acknowledgement.
4. Enter the ID at `/track`. Treat a live ID as a private lookup key. Anyone who has it can see the limited public status.
5. The current public sign-in and dashboard routes redirect to tracking. An authorized administrator can use the API to link an existing, verified centralized Supabase account whose email matches the application. The linked account can access the applicant workspace API. The protected dashboard UI and production session hand-off are still pending.

### Required answers and documents

| Section | What the applicant provides |
| --- | --- |
| Personal information | Name, email, mobile, country, state, district or city, and communication language. WhatsApp is optional. |
| Education | Institution, qualification, degree, branch, academic year, graduation year, and current student or graduate status. Roll number, semester, and CGPA or percentage are optional in the current form. |
| Technical profile | Programming languages, technical skills, and experience level. Previous work, projects, certifications, and profile links are optional. |
| Domain questions | The selected domain’s questions. Live admin overrides replace the bundled questions when a nonempty override is configured. |
| Availability | Preferred batch, daily hours, session preference, device and internet availability, learning language, live-session availability, and learning goals. |
| Documents | A resume in PDF format. A live batch can also require college ID, a certificate, or a portfolio. Preview mode offers a fictional demo resume. |
| Review and submit | Review the answers and documents. Live submissions require the emailed code and four explicit confirmations covering the displayed fee, privacy, terms, and accuracy. |

The public fee page shows the proposed baseline of ₹450, made up of ₹150 for the ID card and ₹300 for the AI developer tools pack. The live form displays the configured batch fee, which the server validates again at submission. Payment collection is still pending.

## Selection stages and status

| Stage | Meaning in the current workflow |
| --- | --- |
| 1 · Choose a track | The applicant selects the internship domain before any submission exists. |
| 2 · Application | A live submission begins here with status `submitted`. |
| 3 · Eligibility screening | Authorized reviewers assess eligibility. |
| 4 · Profile review | Authorized reviewers check the resume and profile. |
| 5 · Technical assessment | Linked applicants can use an assessment API when the application is under review and a schedule is available. The exam UI is pending. |
| 6 · Interview | Interview records are included in the linked workspace API when available. Scheduling and rescheduling tooling is pending. |
| 7 · Selection and payment | The review API permits selection through the authorized stage transition. Payment-provider activation is pending. |
| 8 · Onboarding | Offer issuance and decisions have database routines. Applicant-facing offers and intern portal activation are pending. |

A stage number identifies the point in the process. A status such as `under_review`, `correction_required`, `waitlisted`, `rejected`, or `selected` describes the current outcome. The review API requires the current record revision, limits which transitions each role can make, and records successful updates in the audit log. Status changes for corrections and waitlists exist at the data level. Applicant resubmission and full waitlist operations are still pending.

## Operating modes

| `CODEXA_APPLICATION_MODE` | Form and tracker behavior | Service requirements |
| --- | --- | --- |
| `preview` | Drafts and submissions use browser storage. The receipt contains a demo ID that works in that browser. Resume filenames may be saved with the draft. | None. This is the default for local development when the variable is unset. Production-build tests opt in explicitly. |
| `disabled` | Public information remains available. Live applications and tracking are unavailable. | None. This is the default for production when the variable is unset or invalid. |
| `live` | The form holds the draft in memory until submission. Supabase stores the submitted application and private documents. The ID can be used from another device. | Configured Supabase, Resend, and published policies, plus an enabled track and an open batch for submissions. |

The live API routes return HTTP 503 when live mode is disabled or when required configuration is missing. A closed or full batch cannot accept a live submission. Private PDFs are subject to a 4 MiB limit for the entire multipart request.

## Architecture

The app uses Next.js App Router, React, TypeScript, and Tailwind CSS. It serves the public experience and the API used by connected portals.

| Path | Responsibility |
| --- | --- |
| `app/` | Route rendering, API handlers, application layout, and global styles. |
| `components/` | Animated homepage, track pages, seven-step form, application receipt, tracker, and dashboard components. |
| `config/` and `lib/domains.json` | Site content, branding, default domain questions and curriculum, fees, and navigation. Live admissions settings come from the database. |
| `hooks/`, `schemas/`, and `types/` | Form state, field validation, application types, and shared API contracts. |
| `services/server/` | Server-side admission logic, Supabase calls, centralized identity checks, and Resend email delivery. |
| `supabase/migrations/` | Admissions and workflow tables, server-only database functions, role restrictions, audit records, and the private document bucket. |
| `tests/` | Browser flows, domain and validation rules, API behavior, and local migration tests. |

Public tracking exposes the reference, domain, batch, stage, status, and update time. Applicant contact details, form responses, and documents stay behind authorized APIs. Admin operations use the operator’s Supabase bearer token and the application’s admin-role records. The apply site has no separate admin interface.

### Request flow

```mermaid
flowchart LR
    Web["Public form and tracker"] --> API["Next.js API"]
    Admin["Separate central admin portal"] --> API
    Account["Linked applicant account"] --> API
    API --> DB["Supabase Postgres"]
    API --> Auth["Supabase Auth"]
    API --> Files["Private Supabase Storage"]
    API --> Mail["Resend"]
    DB -. "onboarding fields prepared" .-> Intern["Separate intern portal"]
```

The admin, applicant, and intern portal boxes describe system boundaries. Wiring the existing portal UIs and production sessions remains part of the staging work.

## Data model and access

| Data group | Main tables | What they hold |
| --- | --- | --- |
| Admissions catalog | `codexa_admission_settings`, `codexa_admission_domains`, `codexa_admission_batches` | Global accepting flag, domain visibility and question overrides, batch windows, capacity, fee, and required documents. |
| Intake | `codexa_applications`, `codexa_email_challenges`, `codexa_request_limits`, `codexa_mail_outbox` | Application reference and responses, hashed verification challenge, request limits, and acknowledgement delivery state. |
| Administration and identity | `codexa_admission_admins`, `codexa_admission_audit`, `codexa_applicant_accounts` | Authorized operator roles, recorded review and configuration changes, and links between verified accounts and applications. |
| Assessment and interview | `codexa_assessment_questions`, `codexa_assessment_schedules`, `codexa_assessment_attempts`, `codexa_interviews` | Question-bank records, scheduling, saved attempts and grades, and interview records. |
| Payment and onboarding | `codexa_payment_orders`, `codexa_offer_letters`, `codexa_intern_access`, `codexa_workflow_notifications` | Foundations for payment orders, offers, intern access, and applicant notification records. |

See the [admissions migration](supabase/migrations/20261215160356_codexa_admissions.sql) and [workflow migration](supabase/migrations/20261215163024_codexa_workflow.sql) for exact columns, constraints, grants, and RPC signatures.

- **Submission consistency.** The submission RPC rechecks the batch and locks it for the capacity check. Every application status except `rejected` counts toward capacity. The normalized email and batch combination is unique. A replay using the original verification code and batch returns the existing reference.
- **Documents.** The server validates the PDF extension, MIME type when available, size, and PDF header. Live uploads are limited to 3.5 MiB per file and 4 MiB for the full multipart request. An authorized admin route streams files from the private bucket. Content scanning and cleanup for unreferenced uploads are pending.
- **Email.** Confirmation codes expire after 15 minutes. Requests are rate-limited and new codes have a one-minute cooldown. Submission and the acknowledgement outbox entry are created together in the database. The service attempts delivery after submission and exposes an admin retry route. A valid receipt remains valid if email delivery fails. Automated outbox processing is pending.
- **Roles.** Admin requests require a valid Supabase access token and an enabled admin record. Reviewers can use the review path within its restrictions. Catalog updates and account linking require an admissions or owner role. Linked applicants access only their own workspace. Verification digests, assessment answer keys, and private interviewer notes are outside the public tracking response.
- **Support and privacy.** Use the application reference in support requests. Avoid sharing documents, verification codes, bearer tokens, or full application payloads in issue trackers or logs.

## Staging configuration

The complete variable inventory is in [`.env.example`](.env.example). If configuring a local staging client on Windows, copy it to an ignored local environment file before setting values:

```powershell
Copy-Item .env.example .env.local
```

Use the hosting secret store for deployed environments. Keep all secrets server-side and out of Git.

| Configuration | Variables and purpose |
| --- | --- |
| Mode | `CODEXA_APPLICATION_MODE`. Leave at `disabled` until the staging prerequisites are ready. |
| Supabase | `CODEXA_SUPABASE_URL`, `CODEXA_SUPABASE_SECRET_KEY`, and `CODEXA_SUPABASE_PUBLISHABLE_KEY`. The publishable key is used when the server validates Supabase Auth access tokens. |
| Document storage | `CODEXA_DOCUMENT_BUCKET`, which defaults to `codexa-application-documents`. An alternate bucket requires equivalent private access and upload restrictions. |
| Email | `CODEXA_RESEND_API_KEY`, `CODEXA_EMAIL_FROM`, and optional `CODEXA_EMAIL_REPLY_TO`. Configure and verify the sender in Resend. |
| Published policies | `CODEXA_POLICY_VERSION`, `CODEXA_PRIVACY_URL`, and `CODEXA_TERMS_URL`. Both policy links must use HTTPS. |
| Verification secret | `CODEXA_SECURITY_SECRET`. Use a persistent random secret of at least 32 characters. Rotating it invalidates outstanding email confirmation codes. |

Before turning on live mode, review and apply the migrations to an isolated staging Supabase project, verify the private bucket, configure an authorized admin and a test batch, and confirm the approved policy URLs. Use the [pre-integration handoff](docs/pre-integration.md) for migration and deployment procedures. Variables marked **reserved** in the template describe future integrations and do not activate those features by themselves.

## Staging acceptance checklist

1. **Prepare the environment.** Use a dedicated staging Supabase project, a verified Resend sender, a controlled test mailbox, and approved HTTPS policy pages. Confirm the configured project URL points to staging before running migrations.
2. **Review both migrations.** Check the existing schema and migration history, review prefix conflicts and access rules, and confirm the bucket stays private. These migrations create tables and functions. They do not transfer historical records.
3. **Prepare a test admissions catalog.** Add a verified test operator to the central admin role mapping. Enable global accepting and the intended track. Configure one currently open batch, a fee, seat capacity, and required PDFs.
4. **Exercise the applicant path.** In live mode, request a verification email, submit with required documents and policy confirmations, and confirm that the receipt and acknowledgement agree. Check status using the reference from a separate browser. Retry the same submission and confirm that it returns the existing reference.
5. **Exercise failures and permissions.** Verify expired verification codes, closed and full batches, invalid documents, stale review revisions, unauthorized document access, and account-link mismatches. Confirm anonymous requests cannot read private records.
6. **Exercise the admin and applicant hand-off.** Review the test submission through the central API, link the verified staging user, and confirm the user sees only their own workspace. Test assessment timing with a staging schedule and the approved test questions available for that batch.
7. **Decide whether to launch.** Record what passed, defects still open, who approves each external integration, and the rollback owner. Keep production admissions disabled until launch blockers in the [remaining work](#remaining-work-and-launch) section are resolved.

## API overview

| Route | Purpose |
| --- | --- |
| `GET /api/admissions/{domain}` | Return open batches with capacity, required documents, and question overrides. |
| `POST /api/applications/verify` | Email a time-limited confirmation code. |
| `POST /api/applications` | Validate and persist a live multipart submission and return its reference. |
| `POST /api/applications/track` | Look up limited status by reference. |
| `/api/admin/admissions` and `/api/admin/applications` | Admin configuration, application review, private document access, acknowledgement retry, and account linking. |
| `/api/applicant/{reference}` | Return workspace data for the linked account, without interviewer notes or answer keys. |
| `/api/applicant/{reference}/assessments` and `/api/applicant/attempts/{id}` | Start or resume an assessment, save answers, and submit the attempt. |

For methods, request fields, and integration details, see the [API reference in the handoff](docs/pre-integration.md#apis).

## API request and response examples

The examples use PowerShell and an illustrative staging hostname. Replace it with your own verified staging deployment. Use test records and a mailbox you control. JSON errors use an `error` field, and application responses are served without caching.

### Discover a batch and track an application

```powershell
$portal = 'https://staging.example.test'
Invoke-RestMethod -Uri "$portal/api/admissions/fse"

$payload = @{ reference = '<live application reference from the receipt>' } | ConvertTo-Json -Compress
Invoke-RestMethod -Method Post -Uri "$portal/api/applications/track" -ContentType 'application/json' -Body $payload
```

A successful tracking response has `reference`, `domain`, `batch`, `stage`, `status`, and `updatedAt`. An unknown or malformed reference returns 404. Demo references are looked up through the preview UI and remain in the browser that created them.

### Verify and submit

1. Send `POST /api/applications/verify` with `{"email":"<test mailbox you control>"}`. HTTP 202 with `{"sent":true}` means the email provider accepted the request. Check the mailbox for actual delivery.
2. Send the application as `multipart/form-data`. Let the browser or HTTP client generate the multipart boundary.

| Form key | Format |
| --- | --- |
| `domain` | Lowercase track code, such as `fse`. |
| `values` | JSON object of string field names and values. `Email address` must match the verification request. `Preferred batch` is the UUID from the live catalog. Include the valid answers for the selected domain. |
| `verification` | The emailed 32-character hexadecimal code. |
| `fee` | The batch fee in integer minor units, sent as text. For example, ₹450 is `45000`. |
| `policy-version` | The current published policy version, from the form. |
| `accept-fee`, `accept-privacy`, `accept-terms`, `confirm-accuracy` | Each must be the text `on`. |
| `resume`, `college-id`, `certificate`, `portfolio` | PDF file parts. A resume and every document required by the selected batch must be attached. |

New submissions return **201** with `{"reference":"…","replayed":false}`. A recognized replay returns **200** with the same reference and `"replayed":true`. The supported way to test a complete submission is through the live staging form so its questions, fee, and policy version match the catalog.

### Review through the central admin API

Run administrative calls from the central admin backend or an authorized staging shell. In this example, `CODEXA_OPERATOR_ACCESS_TOKEN` is a shell-only variable holding a test operator’s Supabase token. It is not an application environment setting.

```powershell
$headers = @{ Authorization = "Bearer $env:CODEXA_OPERATOR_ACCESS_TOKEN" }
$reference = '<live application reference>'
$application = Invoke-RestMethod -Uri "$portal/api/admin/applications/$reference" -Headers $headers

# Example for a fresh stage-2 submission.
$review = @{ stage = 3; status = 'under_review'; revision = $application.revision } | ConvertTo-Json -Compress
Invoke-RestMethod -Method Patch -Uri "$portal/api/admin/applications/$reference" -Headers $headers -ContentType 'application/json' -Body $review
```

The list endpoint accepts a zero-based `page` query parameter and returns up to 50 records per page. The detail endpoint returns the current revision. A 409 during review means the caller should reload the record and check the requested transition before retrying.

## Testing

```powershell
npm run typecheck
npm run build
npx playwright install chromium
npm test
```

Playwright starts its own server on port 3197 and explicitly uses preview mode. Set `PLAYWRIGHT_BROWSER_CHANNEL` to `msedge` to use an installed Microsoft Edge browser. After a build, set `CODEXA_TEST_PRODUCTION` to `1` to use `npm start` for the test server.

- Browser coverage includes all five application routes, step validation and auto-advance, final submission, tracking, and mobile, tablet, and desktop layouts.
- API tests check that live endpoints refuse requests in the credential-free preview.
- Database tests apply the migrations to a local PGlite instance and check seat limits, submission replay handling, review permissions, and denied anonymous access. PGlite uses local stand-ins for Supabase roles and Storage metadata. The hosted database, Auth, Storage, email delivery, and connected portals still need a staging end-to-end test.

### Run focused checks

```powershell
npm test -- tests/portal.spec.ts
npm test -- tests/rules.spec.ts
npm test -- tests/api.spec.ts tests/database.spec.ts
```

The portal suite covers the public application workflow. The rule tests exercise domain content, fees, and draft compatibility. The API and database tests cover fail-closed behavior and migration constraints. These checks use no production records or provider credentials.

## Troubleshooting

| Symptom | Where to check |
| --- | --- |
| The form says applications are unavailable | Confirm the mode, published HTTPS policy URLs, global accepting flag, visible and enabled domain, and the batch’s open period and capacity. |
| An API returns 400 | Check the validation message and compare the request fields with the current catalog and policy version. |
| Admin or applicant API returns 401 or 403 | Check that the token is active and belongs to the configured Supabase project. For an admin 403, verify that the operator has an enabled admin-role record and permission for the requested action. |
| Applicant workspace returns 404 | Verify the application reference and that the current account is enabled and linked to it. |
| A formerly visible batch returns 409 on submission | Refresh the available batches. Capacity, deadlines, fees, and the current policy version are checked on the server at submit time. |
| A PDF submission returns 413 | Reduce the total attachment and request size. The 4 MiB request limit includes multipart overhead. |
| Verification returns 429 | Wait before requesting another code. Requests have a cooldown and rate limits. Use the newest valid code when retrying submission. |
| The receipt exists but acknowledgement email did not arrive | Keep the reference. Have an authorized operator check the outbox and Resend delivery, then use the acknowledgement retry route when appropriate. |
| Live endpoints return 503 | Check the operating mode, environment configuration, staging migrations, and upstream service health. Public responses deliberately use a generic message. |
| A demo ID is missing from tracking | Use the browser profile where it was generated. Clearing site storage removes its demo submission. |
| Browser tests fail to start | Check that port 3197 is free and that Chromium is installed or the Edge channel is configured. Production-mode tests need a completed build. |

## Remaining work and launch

| Area | Work still pending |
| --- | --- |
| Live admissions | Verify Supabase REST, Auth, and Storage with real staging credentials. Confirm Resend delivery and complete waitlists, automated acknowledgement retries, upload scanning, and orphaned-upload cleanup. |
| Central admin and applicant access | Connect the existing admin portal, finish correction and support workflows, verify the production session hand-off, and complete the protected 18-module dashboard UI. |
| Assessments and selection | Approve five question banks, build the applicant exam UI, finish grading, scheduled expiry, interview scheduling, result publishing, and stage notifications. |
| Payments, offers, and onboarding | Confirm the PayXa contract and build checkout, webhook verification, reconciliation, and receipts. Finish the offer workflow, verifiable PDFs, and intern portal activation. |
| Migration and cutover | Back up and reconcile existing applications and all **39 enrolled intern accounts**. Validate account access, rehearse recovery, and confirm both connected portals before redirecting the legacy site. |

### Cutover and rollback

- Before redirecting the old site, take a verified backup and record source counts and stable identifiers for applications and the 39 enrolled interns. Dry-run the mapping in staging. Reconcile results and confirm representative existing accounts can still sign in.
- Deploy and test the apply, central admin, and intern portals against the same approved integration plan. Record who owns each service and when admissions can open.
- If launch checks fail, pause new submissions with the global accepting control while keeping the live tracker available when its backend is healthy. Record any applications created during the cutover window. Revert traffic only after confirming what happened to those records and who can access them.

Read the [full pre-integration handoff](docs/pre-integration.md) for operational details and the [original program specification](reference/specification.txt) for the wider requirements. For internship support, email [internship@codxa-agency.online](mailto:internship@codxa-agency.online).
