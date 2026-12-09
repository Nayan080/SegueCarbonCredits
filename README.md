# SegueCarbonCredits

A responsive India-first climate-project facilitation website. The product introduces possible project pathways, explains the project lifecycle and India’s published CCTS materials, accepts private preliminary enquiries, and provides a transparent calculator that uses only user-entered credit-volume, price and cost assumptions.

SegueCarbonCredits is presented as an independent facilitator. It is not a government authority, carbon-credit registry, validator or issuer. A website enquiry is not an eligibility decision, credit issuance, buyer commitment or financial offer.

## Start locally

Requirements: Node.js 20+ and npm. Install the locked dependencies before building or running development mode.

```powershell
npm ci
npm run dev
```

Open `http://localhost:5173`. Without credentials, the public site and calculator work; form APIs return a clear unavailable response, and account pages explain that database setup is needed. Do not treat a success message as real until the backend has been configured.

Run the checks:

```powershell
npm test
npm run typecheck
npm run build
```

## Architecture

- `index.html`, `src/client.js`, `src/styles.css`: accessible, responsive, progressively enhanced multi-page website.
- `src/scenario.js`: input-only illustrative financial arithmetic; no land-area credit rates or market prices are embedded.
- `api/assessment.js`, `api/contact.js`: Vercel serverless form endpoints with input validation, same-origin checks, a honeypot, hashed-IP rate limiting and optional Resend notifications.
- `supabase/migrations/001_initial_schema.sql`: Postgres records, audit and status history, role policies, private document storage and server-side public enquiry RPCs.
- `supabase/migrations/002_workspace_workflows.sql`: staff assignments, technical reviews, document review decisions, and owner notifications for relevant changes.
- `src/workspace.js` and `src/workspace-storage.js`: role-aware project queues and individual assessment workspaces.
- `server.mjs`: local static server and serverless-function adapter.
- `src/story-motion.tsx`: the desktop story progress animation, built separately and loaded as the story approaches the viewport.
- `scripts/build.mjs`: copies static assets into `dist/`; Vercel deploys the `/api` functions from the project root.
- `src/experience.js` and `src/experience-visuals.js`: interactive public diagrams, guided previews and motion.
- `public/kerala-fields.webp`: [Kerala aerial photograph by Jeswin Thomas](https://unsplash.com/photos/an-aerial-view-of-a-rice-field-in-the-countryside-SX0jeTOlieo), used under the Unsplash License.
- `public/india-states.svg`: [Survey of India map artwork via Wikimedia Commons](https://commons.wikimedia.org/wiki/File:States_of_India_(Survey_of_India).svg), released into the public domain.

Supabase Authentication is used directly through its Auth REST API. Database reads and authenticated updates use the Supabase REST API with the signed-in user’s access token and database RLS. The service-role key is read only by server-side functions and must never be placed in `public/config.js`.

## Supabase setup

1. Create a Supabase project.
2. Apply the migrations in order with the SQL editor or Supabase CLI. On an existing installation with migration 001 applied, apply only `002_workspace_workflows.sql`. Apply it before deploying the workspace changes.
3. Copy the project URL and public anon/publishable key into `public/config.js`. This key is intended to be public; the RLS rules are the security boundary.
4. Add server-only variables to the Vercel project (and `.env` for local API work):
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` — server only
   - `RATE_LIMIT_SALT` — a long random secret, kept stable so rate-limit buckets remain consistent
   - `NOTIFICATION_EMAIL`, `RESEND_API_KEY` and `RESEND_FROM_EMAIL` — optional email notifications; verify your sender domain with Resend first.
5. In Supabase Auth, set the site URL and include the deployed site's `/login` URL in the allowed redirect URLs for password recovery. Choose email confirmation and password policy settings for your operating model.
6. Set the first operations role using a trusted SQL session after the user has registered (replace the email):

```sql
update public.profiles p
set role = 'super_admin'
from auth.users u
where p.id = u.id and lower(u.email) = lower('admin@example.com');
```

Only `super_admin` and `admin` can manage buyers and public content. Relationship managers and technical reviewers can review leads. Role assignments are not exposed in the browser.

The assessment wizard can be submitted without an account. Signed-in users’ new submissions attach to their account; anonymous submissions are visible only to authorized operations users. An account is required to use the private dashboard or upload supporting documents.

## Deploy to Vercel

1. Import the repository into Vercel with the project root as the root directory.
2. Use the included `vercel.json`; there is no client build dependency. Run `npm run build` if you want a static asset copy in `dist/` for review.
3. Set the Supabase server variables and, if enabled, Resend variables in Vercel’s project settings. Never set a service role key as a `VITE_` variable or in `public/config.js`.
4. Set `SITE_URL` to your canonical domain if it differs from Vercel’s production project URL. The build generates canonical links, social previews and the sitemap from that domain.
5. Configure Supabase Auth redirect URLs and, for email notifications, a verified Resend sender.
6. Promote a trusted user to `super_admin` through a secure database session; never provide a self-service role selector.

The Vercel functions depend on Node’s native `fetch` and `crypto` APIs. No fake successful submission is shown: if Supabase is unavailable or unconfigured, the API returns an error and asks the user to contact the team.

## Security and privacy

- Assessment/contact public inserts pass through server-side validation and fixed Postgres functions. Database functions hash the request IP key and enforce a one-hour request limit; the raw address is not persisted.
- Private land records live in `land_assessments.applicant`, which is protected by row-level policies. Users can only read records attached to their verified account. Public submissions have no public read route.
- The document bucket is private, restricts uploads to PDF/JPEG/PNG up to 10 MB and checks that user uploads live under their own user-ID prefix. Do not make the bucket public.
- For production, review Supabase Auth rate limits, MFA for privileged accounts, backups, data retention/deletion, privacy notices, email sender configuration, log retention and incident-response procedures.
- The privacy/terms/disclaimer pages are carefully scoped drafts. Obtain Indian legal/privacy counsel review before launch; they are not legal advice.

## India framework sources

Regulatory content is dated **7 December 2026** and must be rechecked before relying on it. Current information is linked directly to the [Bureau of Energy Efficiency’s Indian Carbon Market page](https://beeindia.gov.in/show_content.php?lang=1&level=1&lid=294&ls_id=189), its [published Offset Mechanism procedures and methodologies](https://www.beeindia.gov.in/show_content.php?lang=1&level=2&lid=640&ls_id=737), and official [Ministry of Power CCTS notification](https://www.beeindia.gov.in/WriteReadData/L45218/1734693005.pdf#page=6). CCTS and international-programme rules are not interchangeable.

## Current implementation boundaries

- The website, education pages, opportunity explorer, seven-step assessment, user-entered scenario calculator, project and buyer enquiry forms, Supabase authentication, account-owned dashboards, private document upload, owner-visible project notes, operations lead/status screen, private buyer records and basic article authoring are implemented. Hindi is available for the homepage and core assessment flow; most education and administration content remains in English.
- Real persisted submissions, login, uploads, notifications, and admin access require a configured Supabase project and the environment variables above.
- Buyer categories are educational only. There are no claimed buyer partnerships, public buyer contacts, market quotations, transactions or buyer-match guarantees. Staff buyer records are private and can be created only by admin roles; public buyer enquiries are stored for staff review.
- Full buyer-record editing and match negotiation, owner/representative threaded messaging, Hindi translation across all content, live operational charts, map integration, project scenario record-management and production email templates remain future product work. The current interfaces intentionally do not fabricate this data or status.
- Legal pages are not counsel-approved. Regulatory lists and methodologies may change after review.
## Market data and offer verification

Run `npm run sync:registry` to refresh the India snapshots from the public Carbonmark API. Configure `CARBONMARK_API_KEY` in the environment to use Carbonmark's authenticated endpoint. INR benchmarks use an indicative reference rate of ₹84.50 per USD by default. Set `USD_TO_INR` to override it. The ticker discloses the rate under Benchmark details.

To include official Verra or Gold Standard exports, put the CSV or JSON files under `data/raw/` with the registry in the filename or each row. Include project ID, name, country, and an explicit state where available, plus any official URL, methodology ID, or reported supply. Run `npm run sync:registry -- --local-only` to build the state snapshot using only local exports. Raw exports stay outside the deployed site and source control. Review source redistribution terms before adding data. The CC BY 4.0 label applies to the derived summary.

State counts cover the synced sources and geographically identifiable records. Supply totals include only records reporting supply. The offer checker uses exact project IDs with Carbonmark and links users to official registries for confirmation.
