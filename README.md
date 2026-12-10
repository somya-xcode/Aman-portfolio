# Aman Jain — Independent Developer Portfolio

A dark, editorial portfolio built around an original studio terminal, a spiral-bound discipline index and five interactive doors. The site includes a project archive, individual case studies, a chronological story index, a two-sided ability card and a five-step hiring inquiry.

## Run locally

Use **Node.js 22.12 or later** and npm. From the repository root:

```sh
npm ci
npm run dev
```

Open **http://127.0.0.1:5173**. Vite proxies `/api`, `/robots.txt` and `/sitemap.xml` to Express on port 4000. No credentials are needed for the local preview.

- **Database:** without `MONGODB_URI`, development starts a real MongoDB server bound to loopback. The first start downloads the MongoDB binary if it isn’t cached. Records persist under `.local/mongo/` across restarts. Alternatively, point `MONGODB_URI` at a local installation or a dedicated Atlas database.
- **Email:** without SMTP settings, the notification worker writes an `.eml` message to `.local/mail/`. Open it in an email client to inspect it. Local-preview mail does not reach an external inbox.
- **Configuration:** copy `.env.example` to `.env` at the root for overrides. Restart the server after editing it. On PowerShell, `Copy-Item .env.example .env` creates the file.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start both the frontend and API |
| `npm run dev:web` / `npm run dev:api` | Start either service separately |
| `npm run build` | Build the frontend into `frontend/dist/` |
| `npm start` | Serve the built site and API from Express |
| `npm test` | Run integration tests against a disposable MongoDB and local SMTP receiver |

## Site map

| Route | Experience |
| --- | --- |
| `/` or `/home` | Introduction, studio doors, featured work, timeline, skill card and hiring CTA |
| `/web-development`, `/app-development`, `/ui-ux-design` | Individual discipline pages with project previews |
| `/backend-development`, `/ai-machine-learning` | Additional rooms accessible from the door wall |
| `/projects` | Searchable archive with shareable `?category=` and `?q=` filters |
| `/projects/:slug` | Screenshots, technologies, case notes and supplied external links |
| `/my-story` | Chronological education, internship, employment, freelance and achievement entries |
| `/contact` | Accessible standalone inquiry; a hiring link opens the same form in a dialog |
| `/admin` | Optional token-protected content desk |

## Make it Aman’s

`shared/portfolio.js` holds the public profile, room descriptions and **first-install** catalogue. Edit `profile` there for availability, GitHub, LinkedIn, optional Instagram and public email. Unlisted profiles are text; the email inquiry remains available without publishing an address. `AMAN_EMAIL` is a separate, private notification destination.

The one published build is **this portfolio**. Its preview is a screenshot of the working site, and its live link opens the site itself. The mobile and UI/UX records are explicitly labelled editable slots with original specimen illustrations. No external project, employer, qualification, date, achievement or proficiency score is attributed to Aman. A missing score is `null` (shown as “Unrated”); `0` is a valid supplied score.

On first database initialization the starter records are inserted without replacing existing records. Subsequent restarts preserve edits and deletions. **Once initialized, use `/admin` or the management API** to change database content. Public profile and room copy are source configuration and require a rebuild in production.

### Optional content desk

1. Generate a secret with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`.
2. Set it as `ADMIN_TOKEN` in the server environment and restart the API. Leaving it blank disables all management writes.
3. Open `/admin`, unlock the desk, choose projects, skills or experiences, and edit a record. Select **+ New record** to add one. Deleting requires confirmation. The editor accepts the JSON shape documented below and reports field-level validation errors.

The token is held only in memory in the unlocked tab. It is never included in a frontend build, stored in browser storage or placed in a URL. There is no public contact-message listing.

## Design and implementation

The desktop and mobile versions of [the reference portfolio](https://therishithakor.com/) informed the type-led hero, tactile role index, arched-door navigation, reversible ability card, editorial project spreads, timeline and guided contact flow. This implementation uses original components and imagery.

- **Visual system:** warm charcoal, ivory paper, oxidized door colours and an orange accent. Locally served Onest provides the main typeface, with a system serif for editorial emphasis and monospace figure captions. Base typography, spacing, focus styles and colours are in `frontend/src/styles/base.css`.
- **Artwork:** the AJ computer, keyboard and mouse were modeled for this portfolio and rendered to responsive WebP stills. The browser does not load a 3D engine. Doors and card depth use CSS perspective; the two archive specimens are original SVGs. The Onest OFL licence is included at `/onest-license.txt`.
- **Motion and input:** React Router navigation, Framer Motion reveals, hinged doors, pointer tilt, touch scrolling, manual carousel controls, pauseable role rotation, native modal focus containment and Escape dismissal. Reduced-motion preferences suppress animated travel and autoplay.
- **Delivery:** the public archive is backed by MongoDB. The frontend can render the clearly labelled starter catalogue if opened without the API; inquiries require a successful server acknowledgment. Public assets and the font are local. Contact, management and archive views are code-split.

```text
frontend/      React, Vite, page components, interactive sections, styles and public media
backend/       Express application, configuration, models, HTTP routes, mail worker and tests
shared/        Public profile, catalogue defaults, route metadata and inquiry validation
```

## API

The API uses same-origin JSON. A success response has `{ "data": ... }`; an error has `{ "error": { "message": "...", "fields": { ... } } }`. `fields` is present for validation errors. Mutations with bodies require `Content-Type: application/json`.

| Method and path | Access | Purpose |
| --- | --- | --- |
| `GET /api/health` | Public | Readiness and database connection status |
| `GET /api/content` | Public | Projects, skills and chronologically ordered experiences |
| `GET /api/{projects,skills,experiences}` | Public | List records |
| `GET /api/{collection}/:slug` | Public | Read one record |
| `POST /api/admin/session` | Bearer token | Verify an administrator token |
| `POST /api/{collection}` | Bearer token | Create a record; returns `201` |
| `PUT /api/{collection}/:slug` | Bearer token | Replace editable fields; the slug must match |
| `DELETE /api/{collection}/:slug` | Bearer token | Delete a record |
| `POST /api/contact` | Public, rate-limited | Validate and store a brief and queue one notification |

For management, send `Authorization: Bearer <ADMIN_TOKEN>`. `{collection}` is restricted to `projects`, `skills` and `experiences`. All records use a lowercase hyphenated `slug` and optional integer `order`. Slugs must be unique within a collection. Invalid values return `422`; missing records `404`; duplicate slugs `409`.

### Record shapes

`GET /api/content` returns complete examples suitable for editing and sending back. Database-internal identifiers are omitted.

| Collection | Fields |
| --- | --- |
| `projects` | Required: `slug`, `title`, `category` (one of the five room slugs), `summary`. Optional: `order`, `technologies` (string array), `image`, `imageAlt`, `liveUrl`, `githubUrl`, `caseStudyUrl`, `featured`, `placeholder`, `caseStudy` (array of notes with `heading`, `body`, and optional `image` and `imageAlt`). URLs accept HTTPS or a site-root path. |
| `skills` | Required: `slug`, `name`. Optional: `level` (`null` or a supplied number from 0 to 100), `tools` (string array), `order`. |
| `experiences` | `slug`, `kind` (`Education`, `Internships`, `Work experience`, `Freelance work`, `Achievements`), `role`, `organization`, `startDate`, `endDate`, `current`, `description`, `responsibilities` (string array), `placeholder`, `order`. A published entry needs a role and starting month (`YYYY-MM`). A current entry has no end month. Confirmed records are shown oldest first; empty chapters follow. |

For screenshots, place a licensed image in `frontend/public/media/`, rebuild and set the record’s `image` to `/media/filename.webp`, or supply an HTTPS image URL. Add meaningful `imageAlt`. Live and GitHub buttons appear only when their URLs are supplied.

### Inquiry contract

Send an `Idempotency-Key` header containing a UUID v4. Keep the same key when retrying a submission after a network error. Example request body, with illustrative visitor details:

```json
{
  "name": "Example visitor",
  "email": "visitor@example.com",
  "phone": "+91 00000 00000",
  "company": "",
  "requirement": "Website or web application",
  "budget": "Not decided",
  "timeline": "Flexible",
  "description": "I would like to discuss a new website.",
  "additional": "",
  "websiteConfirm": ""
}
```

The exact requirement, INR budget and timeline options, length limits and field validation are shared by client and server in `shared/inquiry.js`. `websiteConfirm` is a honeypot and should be empty. The public form allows 12 requests per IP per 15 minutes per server process; a `429` includes `Retry-After`. Request bodies are limited to 64 KiB.

The first successful request returns `201` and `{ "data": { "received": true, "delivery": "queued" } }` (`"preview"` in local mail-preview mode). Unique database indexes on the request key and normalized brief prevent duplicate records on concurrent clicks, retries or an identical resubmission with a new key. Replays return `200`; reuse of a stored key for a different brief returns `409`.

The private `contactMessages` collection stores the brief and its notification state in one document. A worker claims pending messages using a database lease. SMTP failure leaves the brief saved and schedules another attempt with exponential backoff, up to one hour between attempts. Expired leases are recoverable after a restart. SMTP delivery is at-least-once across a crash during acknowledgment; retries reuse the same email `Message-ID`.

## Production deployment

Deploy the repository as **one Node web service** with HTTPS, a persistent MongoDB database and SMTP access. Express serves the built assets, API, deep links, route-specific HTML metadata, canonical URLs, `robots.txt` and a sitemap that includes published project records. A static-only deployment cannot process inquiries.

1. Configure a dedicated MongoDB database and database user; allow connections from the service. Include the database name in `MONGODB_URI`.
2. Set `NODE_ENV=production`, `HOST=0.0.0.0`, the platform’s `PORT`, and `SITE_URL` to the real HTTPS origin. Set `MONGODB_URI`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `EMAIL_FROM` (a verified sender) and `AMAN_EMAIL` (Aman’s receiving inbox). Supply `SMTP_USER` and `SMTP_PASS` together when the relay requires authentication. Use port 465 with `SMTP_SECURE=true` or port 587 with STARTTLS.
3. Build with `npm ci --include=dev` followed by `npm run build`. Use `npm start` as the service command. Production does not use the development MongoDB binary or local email previews.
4. Set `TRUST_PROXY_HOPS` only to the verified proxy depth of the host so the form limiter sees the correct client address. For a multi-replica deployment, configure a shared rate-limit store or enforce a global limit at the reverse proxy.
5. Check `/api/health`, open a direct project URL, and send an authorized test inquiry to verify the configured recipient and mail provider. The database and email settings belong only in the server environment.

`npm test` covers read/write access, field validation, concurrent duplicates, SMTP delivery and retry, honeypot handling and rate limiting. Its database and SMTP receiver are isolated from both development and production.
