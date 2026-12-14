# Technical design

## Why this stack

One Next.js application serves the browser and API. A single TypeScript model defines the data shown on screen. Zod validates user input at the server boundary. SQL enforces ownership relationships, uniqueness and transactions. Local development uses PGlite with its own data directory. A PostgreSQL connection string switches to a server database through the same SQL adapter.

This keeps local setup to Node and npm. It also lets the team exercise concurrent requests on PostgreSQL before changing invitation, tenancy or billing code. Switching database modes creates a separate environment. No local records are uploaded.

## Code boundaries

| File | Responsibility |
| --- | --- |
| [App entry](../src/app/page.tsx) | Session state and demo login |
| [Invitation page](../src/app/join/page.tsx) | Preview a link and submit a claim |
| [Workspace](../src/components/workspace.tsx) | Owner and community views, filters and referrals |
| [Forms](../src/components/forms.tsx) | Edit a listing, share and close leads, issue and revoke invitations |
| [Shared model](../src/domain/model.ts) | Types, statuses, date rendering, INR formatting and match rules |
| [Route handler](../src/app/api/portal/route.ts) | Cookie, origin check, rate limit and response handling |
| [Portal service](../src/server/portal.ts) | Input validation, role and ownership enforcement, transactions and dashboard projection |
| [Identity helpers](../src/server/identity.ts) | Password hashing and opaque sessions |
| [Database adapter](../src/server/db.ts) | Connections and transactions for both database modes |
| [Schema](../db/migrations/001_core.sql) | Tables, foreign keys, constraints and indexes |

Keep new features in small domain modules. Split the service by invitations, listings and leads as those workflows expand. Keep privileged code out of client components.

## Registration lifecycle

```mermaid
sequenceDiagram
  participant A as Administrator
  participant S as Portal server
  participant D as PostgreSQL
  participant O as Owner
  A->>S: Verified flat and email
  S->>D: Lock flat and replace unused link
  D-->>S: Commit token digest
  S-->>A: Return one-use link
  A->>O: Deliver privately
  O->>S: Preview invitation
  S-->>O: Community and flat number
  O->>S: Register or authenticate
  S->>D: Lock and recheck invitation
  alt Valid and unclaimed
    S->>D: Commit owner, claim and session
    S-->>O: Set session cookie
  else Unavailable
    S-->>O: Reject claim
  end
```

The URL fragment keeps the token out of the initial HTTP request path. The browser submits the token in a POST body. The database retains a SHA-256 digest. Opening a link does not consume it. A password is salted and hashed with scrypt. An existing account must authenticate to link another flat.

The recipient email must match, but a matching typed address does not prove control of that mailbox. The administrator verifies ownership and delivers the link out of band in this starter. Introduce verified email before using real owner data.

## Request contract

All requests use `/api/portal`. GET returns `{demo, data}` with null data when signed out. Authenticated data contains the member, visible flat summaries, active referrals, authorized invitation records and the current date in India. Responses are private and uncached.

POST uses JSON, the same origin and a session cookie when required. The server derives the community and actor from the session. A successful mutation returns an empty object except for preview and invitation creation. Refresh the dashboard after a mutation.

| Action | Who | Fields other than action |
| --- | --- | --- |
| login | Account holder | email, password |
| preview | Link holder | token |
| claim | Invited owner | token, name, email, password |
| logout | Session holder | None |
| invite | Community admin | label, email |
| revoke | Community admin | id of invitation |
| update | Flat owner | id, layout, furnishing, status, available_on, rent_inr, share_rent, inventory |
| lead | Member | layout, budget_inr, move_on, flat_id or null for the community |
| close | Lead author | id of lead |

Dates use YYYY-MM-DD. Asking rent and budget use whole INR. Availability dates are required for an expected vacancy or a tenant serving notice. A passed date needs confirmation. Leads match on layout, visible budget and an eligible date. A notice alone does not establish availability. Direct referrals go to the current primary owner of the selected flat. There is one registration per flat in this release.

## Visibility and persistence

- Communities scope all listings and referrals. Foreign keys prevent relationships across communities. A member currently belongs to one community.
- The administrator sees invitation status. Private inventory and unshared asking rent are visible only to the owner, including when the viewer is an administrator.
- Community leads are visible to authenticated members. Direct leads are visible only to their author and recipient. A lead contains no prospect name, phone number or email.
- Login sessions last seven days. Logout deletes the session. Production cookies require HTTPS.
- The embedded database runs in a single development process. Stop the app before migrations, seeding or copying its directory. Use a dedicated PostgreSQL instance for concurrent deployments.
- Database access is server-side. Treat the database as private. If using a hosted provider with a public data API, disable that API for these tables or isolate them in a non-exposed schema with appropriate grants and policies.

## Before a real pilot

- Verify mailbox ownership, add recovery and session management, and bind terms acceptance to a version.
- Set an exact HTTPS application origin, enforce TLS to PostgreSQL and put request limits and durable abuse controls at the trusted edge. The in-process login limit resets on restart.
- Separate database migration and runtime privileges. Review every query for owner and community scoping. Include direct object access regression tests.
- Configure encrypted backups, test restore, redact logs, periodically purge expired sessions and define retention rules.
- Review privacy, access, consent and housing requirements for the intended location. Keep uploads and payments off until the corresponding controls and reviews exist.
- Test keyboard navigation, assistive technology, mobile browsers and a 320-flat dataset. Record performance limits before inviting real users.
