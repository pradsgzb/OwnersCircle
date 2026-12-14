# Product scope and next pull requests

[The full 36-section brief](REQUIREMENTS.md) describes the intended product. This starter implements a first working path through Phase 1. The numbered references below point to acceptance scenarios in section 34.

| User journey | Current behavior | Remaining work |
| --- | --- | --- |
| 1–4 · Invitation and ownership | Create a flat and one-use link, preview, claim, reissue, revoke, add another flat | Verified email or OTP, ownership evidence, terms, bulk import, co-owners |
| 5–7 · Property and availability | Layout, furnishing, private inventory notes, optional shared asking rent, ten statuses, history, filters and dated agenda | Rooms, itemized inventory, photos, external links, calendar grid, tower map |
| 8–10 · Referrals | Share requirements with the community or one owner, match and close | Interest, consent, controlled introductions and follow-up |
| 11–15 · Visits and agreements | Planned | Visits, tenancy, template editor, versioned PDF and DOCX drafts, receipts |
| 16–19 · Payments and move-out | Planned | Ledger, policy acceptance, fee calculation, alerts, move-out reconciliation |
| 20–25 · Permissions and operations | Ownership checks, private fields, administrator overview, edit persistence and responsive layouts | Transfer workflow, full audit trail, accessibility review, broader browser and reporting tests |

## Suggested delivery sequence

### 1. Verify the identity behind each invitation

Connect an email provider or managed identity service. Associate a verified identity with a member before committing ownership. Keep the flat locked to the invitation. Add recovery, session revocation, durable throttling and a versioned consent receipt. Test forwarded, expired, replaced and simultaneous claims.

### 2. Turn a flat into a complete listing

Add room counts, area and amenities. Use room IDs for inventory and media. Add private object storage, upload limits, metadata removal and owner-selected visibility. Keep source documents separate. Verify a second owner cannot fetch an unshared file by URL. Generate an owner-approved property summary from the shared fields.

### 3. Make the referral actionable

Let owners express interest with a flat. Track each owner's follow-up independently. Keep contact data separate from the requirements board. Record the permitted recipients, purpose, consent date, expiry and withdrawal. Test closure and withdrawal while several owners are interested.

### 4. Schedule a visit and create a tenancy

Add appointments, reminders and a rental calendar. Convert an accepted lead into an owner-private tenancy. Prevent overlapping confirmed tenancies with a PostgreSQL constraint. Preserve the distinction between expected vacancy and owner-confirmed availability.

### 5. Prepare a draft agreement

Implement versioned, jurisdiction-specific approved templates and required-field validation. Generate an immutable snapshot, inventory annexure, preview and PDF/DOCX downloads. Keep the draft status until execution has been recorded. Have local counsel review the templates before release.

### 6. Record receipts and evaluate a service fee

Use integer paise for transactions and basis points for percentage rates. Keep the fee policy off until the rate, scope, recurrence, refunds and owner acceptance are settled. Give each receipt and reversal a unique key. Link calculations to the accepted policy version.

Example for testing a proposed 10% policy on eligible rent actually received

| Event | Eligible amount | Fee change |
| --- | ---: | ---: |
| Partial rent | ₹12,000 | ₹1,200 |
| Security deposit | ₹60,000 | ₹0 |
| Remaining rent | ₹18,000 | ₹1,800 |
| Replay of the same remaining-rent event | ₹0 | ₹0 |
| Refund | −₹5,000 | −₹500 |

A recurring fee would total ₹36,000 on twelve full receipts of ₹30,000. A first-month-only policy would total ₹3,000 for that tenancy. These are options for review. The starter has no billing integration.

### 7. Prepare the pilot

Complete the release checks in [Architecture](ARCHITECTURE.md). Add a transfer process that preserves former owners' private records. Introduce reminders, opt-out controls, tenant data retention, community reporting and review of small-group privacy. Expand fixtures to the requested 320-flat scenario and exercise the remaining acceptance cases.
