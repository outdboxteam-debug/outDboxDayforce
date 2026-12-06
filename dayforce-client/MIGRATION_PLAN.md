# OutDBox Monorepo Migration Plan

## Goal

Create one `OutDBox` GitHub repository containing the React client and FastAPI server, deploy both through one Vercel project/domain, apply the supplied OutDBox branding, remove the organization chart UI, and remove AWS S3/Mailjet configuration without replacing those integrations.

## Progress update

Completed in the current client/server worktrees:

- Removed AWS/S3 and Mailjet environment entries from the server `.env`, and updated its `MONGODB_URL` to the connection string supplied by the owner.
- Removed S3 upload/download/delete code and UI, S3 backup integration, AWS/Mailjet dependencies, and S3-specific API routes. Existing SMTP email sending and local backup generation remain.
- Removed the `/orgchart` route, home-page tab, sidebar entry, chart files, and chart dependencies. Employee/team records were not changed.
- Kept existing email addresses, account identifiers, and Git remotes unchanged.

Still pending: new repository creation, monorepo/Vercel setup, OutDBox UI branding, new email/domain details, and a durable production backup decision. No Git remote/history or AWS bucket data has been changed.

## Baseline before this update

- `dayforce-client` and `dayforce-server` are separate Git repositories. Both `origin` remotes point to `bhavanamsc2c`; the client has an untracked `src/assets/Logo.png` that should be preserved.
- The client is a Vite/React app. Its Vercel config currently only rewrites requests to the SPA entry point.
- `src/Api/api.js` hardcodes the Cloud Run server URL. `src/Api/Task.js` also contains a direct `localhost:5000` file request.
- The client has an `/orgchart` route and renders the organization chart in the home-page tabs. Two org-chart packages are listed in `package.json`.
- Brand remnants include `BHMC2C`, Bhavanam logos/copyright, `bhavanamsc2c` domains, and Dayforce titles/URLs. Some occurrences are actual email addresses, not just display branding.
- AWS S3 is used for task attachments, profile images, and Quill images. The server also uses S3 for backup uploads/listing/retention. The server already has a MongoDB GridFS upload path, but the client primarily uses S3 upload helpers.
- `MJ_FROM_EMAIL` is not used by current application code. Email sending currently uses SMTP configuration (`MAIL_FROM` and SMTP credentials); this plan removes Mailjet-specific configuration/dependency only and leaves SMTP behavior alone.
- The FastAPI startup currently launches a continuous overdue-task worker and an APScheduler weekly backup. These cannot be assumed to run reliably inside Vercel serverless functions.
- The server uses MongoDB, and uploaded files/metadata are already represented in MongoDB in some paths.

## Proposed target layout

```text
OutDBox/
  client/       # existing Vite application
  server/       # existing FastAPI application
  api/          # Vercel Python function entry point / API adapter
  vercel.json
```

Deploy one Vercel project from the repository root. Serve the Vite build at `/` and route `/api/*` to the FastAPI function. Change client API calls to a same-origin `/api/` base path; do not retain a production backend URL in client code. Keep MongoDB as an external managed database, configured with Vercel environment variables.

Before adopting this topology, validate Vercel's current Python runtime, function duration/body-size limits, dependency discovery, and the existing API's upload/report workloads. The existing 80 MB upload limit and long-running/background jobs need particular attention.

## Work plan

### 1. Confirm repository and identity decisions

- Create a new GitHub repository named `OutDBox` under the intended owner/team and initialize it from the two projects.
- Preserve the existing repositories and their history until the new repository builds, deploys, and passes acceptance checks. Do not delete either `.git` directory or archive/delete the old GitHub repositories as part of the code migration.
- Keep existing `bhavanamsc2c.com` email addresses and account identifiers until the owner provides the new email/domain details. Do not rewrite email delivery or authentication data before then.

### 2. Consolidate and deploy the application

- Move the client and server into the monorepo layout and provide one root-level deployment configuration.
- Add the Vercel API entry point and route `/api/*` to FastAPI; retain SPA fallback behavior for client-side routes.
- Replace hardcoded client API hosts (including the `localhost:5000` file request) with the same-origin API path.
- Move secrets/configuration to Vercel environment variables. Keep MongoDB external; do not rely on Vercel local disk for durable state.
- Remove the in-process overdue worker and scheduler from application startup. Replace them with bounded, authenticated scheduled Vercel functions where suitable, or another explicitly selected scheduler/backup service.
- Validate API routes, CORS/auth behavior, function limits, and production build/deployment before switching traffic.

### 3. Apply OutDBox branding

- Use `src/assets/Logo.png` as the supplied primary logo. It already contains the dark teal, yellow, and white treatment; preserve the image rather than recoloring it.
- Establish shared design tokens for `#04383f` (Darkazure), `#c7b632` (Greyolive), and `#ffffff` (white), with accessible text/hover/focus states and compatible light/dark theme behavior.
- Update all user-visible titles, logo references, loading/auth screens, favicon/app metadata, copyright text, and old company/product labels.
- Keep operational email/domain/account values unchanged until their replacement is confirmed.

### 4. Remove the organization chart UI

- Remove the `/orgchart` route, home-page organization-chart panel/tab, and any navigation entry that exposes it.
- Remove the chart component/styles and chart dependencies if they have no remaining consumers.
- Keep the separate team directory and employee records unless “org box” was intended to include those too.

### 5. Remove AWS S3 and Mailjet integrations

- Remove client S3 upload/download/delete and Quill image-upload handlers. Disable new task-file, submission-file, and profile-image uploads; do not introduce a replacement storage service.
- Remove server presigned-S3 endpoints, S3 file handling, backup upload/list/retention integrations, AWS dependencies, and AWS/S3 environment values.
- Keep existing non-S3 MongoDB GridFS endpoints and existing file references only where they are independent of S3. Do not delete existing S3 bucket objects or database metadata as part of this code change.
- Keep local backup generation if desired, but it is not durable storage on Vercel. Select a separate backup approach before relying on backups in production.
- Remove the unused Mailjet dependency and Mailjet environment values including `MJ_FROM_EMAIL`; preserve the existing SMTP email implementation.

## Decisions required before implementation

1. What GitHub owner/team should own the new `OutDBox` repository, and should the two old repositories remain archived/read-only after migration?
2. What new email/domain details should replace old user-facing company branding? Keep current email addresses and account identifiers unchanged until provided.
3. What durable backup approach should be used in production? S3 is removed and local files on Vercel are not durable.

## Acceptance checks

- A clean checkout of the single `OutDBox` repository builds and deploys as one Vercel project.
- Client pages and `/api/*` calls use one origin; no production Cloud Run, localhost, or old separate-backend URL remains in client API calls.
- The supplied logo and all three specified colors appear consistently across auth, loading, navigation, and main application states, with readable contrast and correct dark-mode behavior.
- No organization chart route, tab, navigation item, unused component, or unused chart dependency remains; the team directory behavior is unchanged unless explicitly included.
- New profile-image, task-file, submission-file, and editor-image uploads are not available; existing records are not deleted by the code change.
- No AWS S3 client or credentials are required by the app. Existing S3 objects are not deleted; existing private S3 links may no longer be accessible through the app.
- The Mailjet environment values and unused dependency are removed; SMTP email behavior remains unchanged.
- Local backup generation is clearly distinguished from durable backups; do not claim durable production backups without a separately selected and tested approach.
- Scheduled work runs through a supported scheduled mechanism and not a persistent Vercel process.
- Existing authentication, task, leave, attendance, and notification behavior passes targeted tests and smoke checks.