# Project — OwnersCircle
## A Private, Owner-Only Apartment Rental Management and Collaboration Portal

Act as an experienced Product Architect, UI/UX Designer, Business Analyst and Full-Stack Software Engineer.

Design and develop a complete, production-ready, responsive web application called "OwnersCircle" that helps apartment owners within a residential community manage, advertise and rent out their investment properties through a trusted, private network of fellow property owners.

The application name should be configurable so that it can be changed later.

---

# 1. Project Background

Many apartment owners purchase flats for investment purposes and do not reside in the apartment complex. These owners often face challenges in finding suitable tenants, managing vacancies, coordinating property visits, sharing rental opportunities and preparing rental agreements.

The objective is to create a collaborative platform where apartment owners can help each other rent out their properties with minimal effort and reduced dependency on external property brokers.

For example, an owner may receive multiple rental enquiries for their flat. Once their flat is rented, they should be able to share the remaining potential tenant leads with other owners whose flats are available.

The platform should operate as a trusted, private, invitation-only community.

The application should also have a configurable service fee mechanism to support its ongoing operational and maintenance expenses.

# 2. Core Objectives

- Help owners rent out vacant apartments quickly.
- Minimize vacancy periods.
- Encourage collaboration between apartment owners.
- Reduce dependency on property brokers.
- Provide centralized visibility of rental availability.
- Maintain accurate property and inventory information.
- Simplify rental agreement generation.
- Track rental income and upcoming lease expirations.
- Provide useful community-level rental insights.
- Make the platform financially self-sustainable.
- Keep the application extremely easy to use, including for non-technical users.

# 3. Fundamental Business Rules

- This is an exclusive apartment owners' portal.
- There must be no public registration.
- There must be no public property marketplace.
- Tenants, brokers and external agents cannot register.
- Only administrators can invite property owners.
- Every registered property must belong to a verified owner.
- An owner may own multiple flats.
- Multiple owners may jointly own a single flat, subject to authorization.
- Owners can manage only their own properties.
- Owners can view permitted rental information about other properties within their community.
- Sensitive financial, personal and tenant information must remain private.
- Initially, the system will support a single residential community, but the architecture should support multiple independent communities in the future.

# 4. User Roles and Permissions

## 4.1 Super Administrator

The Super Administrator should be able to:

- Configure the application.
- Create and manage residential communities.
- Manage buildings, towers, blocks and flats.
- Create and revoke invitations.
- Manage administrators and owners.
- Configure service fees.
- Manage rental agreement templates.
- Configure notifications.
- View operational and financial reports.
- Manage application-level settings.
- Review audit logs.

## 4.2 Community Administrator

The Community Administrator should be able to:

- Manage flats within their assigned community.
- Invite property owners.
- Verify property ownership.
- View community-wide rental availability.
- Manage unregistered and inactive properties.
- Coordinate rental leads.
- Manage community announcements.
- Monitor service fees and outstanding payments.
- Generate community reports.
- Manage ownership transfers.

Administrative access to private tenant documents and agreements should require explicit permission and be recorded in audit logs.

## 4.3 Property Owner

Property Owners should be able to:

- Manage their personal profile.
- Manage one or multiple properties.
- Update property details and availability.
- Upload property photographs.
- Maintain furniture and appliance inventory.
- View other available properties.
- Share and receive rental leads.
- Manage prospective tenants.
- Schedule property visits.
- Maintain tenancy details.
- Generate rental agreements.
- Track rent receipts.
- View applicable service fees.
- Receive notifications and reminders.
- Access their own rental history and reports.

# 5. Invitation-Based Registration

Registration must be extremely simple.

## 5.1 Flat Creation

Administrators should be able to create flats individually or through bulk Excel/CSV import.

Flat numbers must support flexible alphanumeric formats, including:

- B-2102
- B2102
- 2012
- V7-2003
- V72003
- A-101
- PH-01
- Villa-25

Do not impose a rigid flat numbering format.

Maintain a unique internal property identifier independently of the displayed flat number.

Detect potential duplicate flat numbers and allow administrators to resolve formatting variations.

## 5.2 Invitation Generation

Administrators should be able to:

- Select a flat.
- Generate a unique, secure registration URL.
- Copy the invitation link.
- Share it through WhatsApp.
- Send it through email.
- Generate a QR code.
- Configure an expiration date.
- Revoke an unused invitation.
- Regenerate an invitation.
- Generate invitations in bulk.
- Track invitation status.

Invitation statuses should include:

- Not Invited
- Invitation Generated
- Invitation Sent
- Registration Completed
- Expired
- Revoked
- Pending Verification

## 5.3 Invitation Security

- Each invitation must be associated with a specific flat.
- Invitation tokens must be secure and unpredictable.
- An invitation must become permanently invalid after successful registration.
- Opening the link without completing registration must not consume it.
- Simultaneous registration attempts must never result in duplicate ownership.
- Regenerating an invitation must invalidate previous unused invitations.
- Owners must not be able to change the assigned flat number during registration.
- Invitations should be optionally restricted to an intended email address or mobile number.
- Require administrator verification when ownership cannot be confirmed automatically.

## 5.4 Owner Registration Experience

The owner opens the invitation link and sees a welcome screen displaying:

- Community Name
- Building or Tower
- Flat Number
- Welcome Message

Registration should require only minimal information:

- Full Name
- Mobile Number
- Email Address
- Mobile or Email Verification
- Acceptance of Terms and Privacy Policy

Support passwordless OTP or magic-link authentication where practical.

After successful registration, guide the owner through a simple property setup wizard.

Allow owners to save progress and complete their property profile later.

Existing registered owners receiving an invitation for an additional flat should be able to associate it with their existing account.

# 6. Property Setup and Management

Create a guided, step-by-step property setup experience.

## Step 1 — Basic Property Details

- Community
- Building
- Tower
- Block
- Flat Number
- Floor Number
- Total Floors
- Property Type
- Configuration
- Built-up Area
- Carpet Area
- Super Built-up Area
- Area Measurement Unit
- Facing Direction
- Property Age
- Corner Flat
- Entrance Direction
- View Type
- Property Description
- Special Features

Property configurations should include:

- Studio
- 1 RK
- 1 BHK
- 1.5 BHK
- 2 BHK
- 2.5 BHK
- 3 BHK
- 3.5 BHK
- 4 BHK
- 5 BHK
- Duplex
- Penthouse
- Villa
- Custom

## Step 2 — Rooms and Layout

Allow owners to specify:

- Bedrooms
- Attached Bathrooms
- Common Bathrooms
- Living Rooms
- Dining Rooms
- Kitchens
- Balconies
- Utility Areas
- Study Rooms
- Servant Rooms
- Storage Rooms
- Prayer Rooms
- Private Terraces
- Additional Rooms

Automatically generate individual room sections based on the selected configuration.

For example, selecting three bedrooms should generate:

- Master Bedroom
- Bedroom 2
- Bedroom 3

Owners should be able to rename, add and remove rooms.

## Step 3 — Furnishing and Inventory

Furnishing categories:

- Unfurnished
- Semi-Furnished
- Fully Furnished
- Custom Furnishing

Provide an easy checklist-based inventory system organized by room and category.

### Bedroom

- King Size Bed
- Queen Size Bed
- Single Bed
- Mattress
- Wardrobe
- Dressing Table
- Bedside Table
- Air Conditioner
- Ceiling Fan
- Curtains
- Study Table
- Chair

### Living Room

- Sofa
- Coffee Table
- Television
- TV Unit
- Air Conditioner
- Ceiling Fan
- Curtains
- Lighting Fixtures

### Dining Room

- Dining Table
- Dining Chairs
- Crockery Unit

### Kitchen

- Modular Kitchen
- Refrigerator
- Microwave
- Gas Stove
- Chimney
- Water Purifier
- Dishwasher
- Cooking Range
- Kitchen Cabinets
- Piped Gas Connection

### Bathroom

- Geyser
- Shower Enclosure
- Mirror
- Exhaust Fan
- Bathroom Cabinets

### Utility and Other Equipment

- Washing Machine
- Clothes Dryer
- Inverter
- Power Backup
- Wi-Fi Router
- Shoe Rack
- Additional Appliances

Allow custom inventory items.

Each inventory item should optionally support:

- Item Name
- Quantity
- Brand
- Model
- Serial Number
- Condition
- Purchase Date
- Warranty Expiration
- Photograph
- Remarks

Available condition values:

- New
- Excellent
- Good
- Fair
- Needs Repair
- Damaged

Provide quick furnishing presets so owners do not have to enter every item manually.

The inventory should also be reusable when generating rental agreements and property handover documents.

## Step 4 — Amenities and Facilities

### Property-Level Amenities

- Reserved Parking
- Covered Parking
- Open Parking
- Number of Parking Spaces
- EV Charging
- Power Backup
- Air Conditioning
- High-Speed Internet
- Gas Pipeline
- Water Supply
- Private Garden
- Smart Home Features
- Accessibility Features

### Community-Level Amenities

These should be configured centrally by the administrator and automatically inherited by all properties.

- Swimming Pool
- Gymnasium
- Clubhouse
- Children's Play Area
- Sports Facilities
- Walking Track
- Garden
- Security
- CCTV
- Visitor Parking
- Elevators
- Community Hall
- Convenience Store
- Maintenance Services
- Other Amenities

Owners should not have to repeatedly enter common community information.

# 7. Property Photographs and Media

Photographs must be optional but encouraged.

Allow photographs to be uploaded against individual rooms and property features.

Categories should include:

- Property Cover Photo
- Main Entrance
- Living Room
- Dining Room
- Master Bedroom
- Additional Bedrooms
- Kitchen
- Bathrooms
- Balcony
- Balcony View
- Utility Area
- Parking
- Floor Plan
- Building Exterior
- Community Amenities
- Other

Features:

- Multiple image uploads.
- Drag-and-drop upload.
- Mobile camera capture.
- Automatic image compression.
- Image preview.
- Image reordering.
- Cover photo selection.
- Photo captions.
- Full-screen gallery.
- Image removal and replacement.
- Removal of unnecessary location metadata.

Allow owners to provide optional external links:

- YouTube Video
- Virtual Property Tour
- Google Drive
- 99acres
- Magicbricks
- Housing.com
- NoBroker
- Other Property Listing URLs

Validate external URLs and display them securely.

# 8. Property Availability Management

Availability management is one of the most important features of the application.

The owner should be able to update availability directly from the dashboard with minimal interaction.

Supported property statuses:

| Status | Suggested Color |
|--------|-----------------|
| Available Immediately | Green |
| Available from a Future Date | Blue |
| Occupied by Tenant | Gray |
| Tenant Serving Notice | Orange |
| Under Negotiation | Purple |
| Reserved / Booking Confirmed | Teal |
| Self-Occupied | Dark Blue |
| Under Maintenance | Yellow |
| Temporarily Unavailable | Red |
| Not Interested in Renting | Neutral Gray |

Depending on the selected status, capture relevant information such as:

- Available From Date
- Expected Vacancy Date
- Current Lease End Date
- Notice Period
- Expected Move-out Date
- Maintenance Completion Date
- Reservation Expiration Date
- Expected Rental Amount
- Owner Remarks

Automatically calculate and display information such as:

- Available Today
- Available in 7 Days
- Available in 15 Days
- Available Next Month
- Vacant for 32 Days
- Lease Expiring in 20 Days

When an availability date arrives, update the derived availability display and request confirmation from the owner where necessary.

Do not automatically assume that an expired lease means the tenant has vacated.

Maintain a complete history of availability changes.

Provide periodic reminders to owners to confirm that their property status is still accurate.

# 9. Rental Expectations and Terms

Owners should be able to specify the following information:

- Expected Monthly Rent
- Minimum Acceptable Rent, private to owner
- Negotiable Rent
- Security Deposit
- Advance Rent
- Monthly Maintenance Charges
- Maintenance Included in Rent
- Parking Charges
- Other Monthly Charges
- Electricity Billing Arrangement
- Water Charges
- Minimum Lease Duration
- Preferred Lease Duration
- Lock-in Period
- Notice Period
- Annual Rent Escalation Percentage
- Available From Date
- Pets Allowed
- Smoking Policy
- Maximum Occupancy
- Property Usage Conditions
- Additional Rental Terms

Support configurable currencies, with INR as the initial default.

Provide the option to display expected rent to other owners or show "Contact Owner for Rent."

Ensure property restrictions and rental preferences comply with applicable housing and anti-discrimination requirements.

# 10. Owner Dashboard

The dashboard should provide an immediate understanding of the owner's properties and community rental activity.

## 10.1 Personal Dashboard

Display summary cards for:

- My Properties
- Occupied Properties
- Vacant Properties
- Properties Becoming Available
- Active Rental Leads
- Upcoming Property Visits
- Monthly Rent Expected
- Monthly Rent Received
- Outstanding Rent
- Upcoming Lease Expirations
- Outstanding Platform Fees

Each property should have an attractive summary card displaying:

- Cover Photograph
- Flat Number
- Configuration
- Furnishing
- Area
- Current Status
- Expected or Current Rent
- Availability Date
- Active Leads
- Profile Completion Percentage
- Last Updated Date

Quick actions:

- Update Availability
- Edit Property
- Upload Photos
- Add Lead
- Share Property
- Record Rent
- Generate Agreement
- View Tenancy
- Schedule Visit

## 10.2 Community Overview

All registered owners should have access to a community-wide overview showing:

- Total Registered Flats
- Flats Available Immediately
- Flats Available Within 30 Days
- Flats Available Within 60 Days
- Flats Available Within 90 Days
- Occupied Flats
- Self-Occupied Flats
- Flats Under Negotiation
- Active Shared Rental Leads
- Average Asking Rent by Configuration
- Community Occupancy Rate

Provide an easy way to switch between personal and community views.

# 11. Community Availability Explorer

This module should be one of the central features of the application.

Provide multiple synchronized views of apartment availability.

## 11.1 Property Card View

Display visually appealing property cards containing:

- Cover Photograph
- Flat Number
- Tower
- Floor
- Configuration
- Area
- Furnishing
- Expected Rent, if shared
- Availability Status
- Availability Date
- Contact Owner Button
- Refer a Tenant Button
- View Details Button

## 11.2 List View

Provide a compact, sortable table suitable for users who prefer viewing multiple properties together.

Columns should include:

- Flat Number
- Tower
- Floor
- Configuration
- Furnishing
- Area
- Expected Rent
- Availability
- Available From
- Last Updated
- Actions

## 11.3 Calendar View

Provide an interactive monthly, weekly and agenda calendar.

Display:

- Upcoming Property Availability
- Confirmed Vacancy Dates
- Expected Vacancy Dates
- Upcoming Move-ins
- Property Reservations
- Maintenance Completion Dates

Selecting a calendar entry should open the relevant property summary.

Only display information permitted for the current user.

## 11.4 Tower and Floor View

Create a visual representation of the apartment building.

Organize flats by:

- Tower
- Block
- Floor
- Flat Number

Represent each flat using a color-coded tile based on its availability.

Users should be able to:

- Switch between towers.
- Expand and collapse floors.
- Select a flat to view its permitted details.
- Filter by availability.
- Quickly identify vacant properties.

Support irregular building layouts and different numbers of flats per floor.

## 11.5 Availability Timeline

Provide a horizontal timeline similar to a hotel reservation calendar.

Each row represents a flat, and the horizontal axis represents dates.

Use color-coded periods to represent:

- Occupied
- Available
- Reserved
- Under Maintenance
- Expected Availability

Support 30-day, 60-day, 90-day, six-month and annual views.

## 11.6 Search and Filters

Allow filtering by:

- Flat Number
- Tower
- Floor
- Configuration
- Furnishing
- Rent Range
- Area
- Availability Date
- Parking
- Amenities
- Pets Allowed
- Property Status

Provide quick filters such as:

- Available Now
- Available This Month
- Available Next Month
- Fully Furnished
- Semi-Furnished
- Recently Updated
- Matching My Lead

Allow owners to shortlist properties and compare up to four properties side by side.

# 12. Rental Lead Management and Referral System

This should be a major differentiating feature of the application.

Owners should be encouraged to collaborate and share genuine rental opportunities.

## 12.1 Create a Rental Lead

Allow an owner to create a prospective tenant enquiry with the following details:

- Prospective Tenant Name
- Mobile Number
- Email Address
- Required Configuration
- Preferred Furnishing
- Minimum Budget
- Maximum Budget
- Preferred Move-in Date
- Expected Lease Duration
- Number of Occupants
- Parking Requirements
- Pet Requirements
- Special Requirements
- Lead Source
- Notes
- Consent to Share Contact Information

Only essential information should be mandatory.

## 12.2 Lead Sharing Options

The owner should be able to select:

- Keep Private
- Share with All Owners
- Share with Selected Owners
- Share with Owners of Matching Properties
- Share with Community Administrator

When sharing a lead with the community, display the rental requirements without exposing personal contact details by default.

Allow authorized contact sharing only when appropriate consent has been recorded.

## 12.3 Intelligent Property Matching

Automatically match rental leads with suitable properties using:

- Budget
- Configuration
- Availability Date
- Furnishing
- Parking
- Property Features
- Other Rental Requirements

Display the best matching properties with a match percentage and clear reasons for the match.

For example:

Lead Requirement:

- 3 BHK
- Semi-Furnished
- Budget ₹30,000–₹35,000
- Move-in Date 1 June
- One Covered Parking

Matching Properties:

- B-2102 — 100% Match
- V7-2003 — 90% Match
- A-1501 — 80% Match

Use transparent, configurable matching rules.

## 12.4 Lead Management Workflow

Support the following statuses:

- New
- Shared
- Interested
- Contacted
- Visit Scheduled
- Visit Completed
- Follow-up Required
- Negotiation
- Shortlisted
- Converted
- Not Interested
- Lost
- Expired
- Duplicate

Allow each interested owner to maintain their own follow-up status independently.

When a lead is successfully converted, notify relevant participants and close the shared opportunity.

Prevent unnecessary duplicate contact and allow the referring owner to coordinate introductions.

## 12.5 Community Lead Board

Create a centralized board where owners can view shared rental requirements.

Each lead card should display:

- Required Configuration
- Budget
- Move-in Date
- Furnishing Preference
- Special Requirements
- Posted Date
- Referring Owner
- Number of Interested Owners
- Matching Properties
- Express Interest Button
- Recommend a Property Button

Provide optional community recognition for owners who contribute successful referrals.

# 13. Property Sharing

Allow owners to generate an attractive, professional property information sheet.

The property sheet should contain:

- Property Photographs
- Configuration
- Area
- Furnishing
- Inventory Summary
- Amenities
- Expected Rent
- Security Deposit
- Availability
- Rental Terms
- Contact Details selected by the owner

Available sharing options:

- Download PDF
- Copy WhatsApp-Friendly Description
- Copy Property Summary
- Share with Another Registered Owner
- Email Property Details

External sharing must be explicitly initiated by the property owner.

The portal itself must remain private and invitation-only.

Do not expose private tenant records, financial information, internal notes or documents in shared property materials.

# 14. Property Visit Management

Allow owners to schedule and manage property visits.

Capture:

- Property
- Prospective Tenant
- Visit Date
- Visit Time
- Assigned Contact Person
- Visit Coordinator
- Meeting Instructions
- Visit Status
- Feedback
- Follow-up Date

Visit statuses:

- Requested
- Scheduled
- Confirmed
- Completed
- Rescheduled
- Cancelled
- No Show

Allow owners who live outside the apartment complex to designate an authorized local contact or another registered owner to coordinate visits.

Provide calendar integration through downloadable calendar events.

# 15. Tenant and Tenancy Management

Once a property is rented, allow the owner to convert a successful lead into a tenancy record without re-entering existing information.

Capture:

## Tenant Information

- Full Name
- Mobile Number
- Email Address
- Permanent Address
- Current Address
- Emergency Contact
- Additional Occupants
- Optional Supporting Documents

Collect identity documents only when necessary and legally appropriate.

## Tenancy Information

- Property
- Lease Start Date
- Lease End Date
- Actual Move-in Date
- Actual Move-out Date
- Monthly Rent
- Security Deposit
- Advance Rent
- Maintenance Charges
- Rent Due Date
- Lock-in Period
- Notice Period
- Annual Escalation
- Special Conditions
- Agreement Document

Tenancy actions should include:

- Create Tenancy
- Renew Lease
- Increase Rent
- Record Notice
- Extend Lease
- Record Move-out
- Settle Security Deposit
- Close Tenancy

Maintain historical tenancy records.

Prevent conflicting active tenancies and overlapping confirmed bookings for the same property.

Tenant information must remain private to the respective property owner and explicitly authorized users.

# 16. Rental Agreement Generator

Create a comprehensive, template-based document generation module.

The objective is to allow an owner to generate a professional rental agreement in a few minutes.

## 16.1 Agreement Templates

Administrators should be able to create and maintain reusable templates for:

- Residential Rental Agreement
- Furnished Flat Rental Agreement
- Unfurnished Flat Rental Agreement
- Lease Agreement
- Lease Renewal
- Rent Revision Letter
- Notice to Vacate
- Security Deposit Receipt
- Rent Receipt
- Property Handover Form
- Inventory Checklist
- Move-in Inspection
- Move-out Inspection
- Security Deposit Settlement
- No Dues Certificate

Support jurisdiction-specific and language-specific templates.

Templates should support versioning and approval before publication.

## 16.2 Dynamic Variables

Support dynamic placeholders such as:

{{OwnerName}}
{{OwnerAddress}}
{{OwnerMobile}}
{{TenantName}}
{{TenantAddress}}
{{PropertyAddress}}
{{FlatNumber}}
{{TowerName}}
{{MonthlyRent}}
{{MonthlyRentInWords}}
{{SecurityDeposit}}
{{SecurityDepositInWords}}
{{AgreementStartDate}}
{{AgreementEndDate}}
{{LeaseDuration}}
{{NoticePeriod}}
{{LockInPeriod}}
{{MaintenanceCharges}}
{{RentEscalationPercentage}}
{{InventoryList}}
{{ParkingDetails}}
{{AgreementDate}}
{{WitnessDetails}}

Automatically populate these values from existing property, owner and tenancy records.

## 16.3 Agreement Generation Workflow

1. Select Property.
2. Select Tenant.
3. Select Agreement Template.
4. Automatically Populate Available Information.
5. Highlight Missing Information.
6. Allow Editing of Rental Terms.
7. Select Optional Clauses.
8. Include Inventory Annexure if required.
9. Preview the Complete Agreement.
10. Generate and Download.

## 16.4 Document Features

- Rich-text editing.
- Professional print-ready formatting.
- Automatic page numbering.
- Editable clause sections.
- Amounts converted into words.
- Signature sections.
- Witness sections.
- Inventory annexures.
- Document version history.
- PDF download.
- Editable Microsoft Word download.
- Secure document storage.
- Regeneration of previous versions.

Generated agreements must be identified as drafts until reviewed and executed.

Do not represent generated agreements as automatically registered, stamped, legally validated or legally executed.

Provide architecture for future integration with electronic signatures, e-stamping and registration services.

# 17. Rental Income and Payment Tracking

Provide a simple financial management module for individual property owners.

## 17.1 Rent Schedule

Automatically generate expected rent schedules based on tenancy details.

Track:

- Monthly Rent
- Rent Due Date
- Amount Received
- Outstanding Amount
- Payment Date
- Payment Method
- Transaction Reference
- Maintenance Charges
- Additional Charges
- Remarks

Payment statuses:

- Upcoming
- Due
- Paid
- Partially Paid
- Overdue
- Waived

Allow partial payments, advance payments, corrections and refunds with appropriate audit history.

## 17.2 Rent Receipts

Allow owners to generate professional rent receipts containing:

- Receipt Number
- Owner Details
- Tenant Details
- Property Details
- Rental Period
- Amount
- Payment Date
- Payment Method
- Signature Section

## 17.3 Additional Financial Tracking

Optionally allow tracking of:

- Maintenance Expenses
- Repairs
- Property Tax
- Insurance
- Furnishing Expenses
- Brokerage
- Platform Fees
- Other Expenses

Provide monthly and annual summaries of:

- Gross Rental Income
- Total Expenses
- Net Rental Income
- Outstanding Rent
- Vacancy Loss
- Occupancy Percentage
- Rental Yield, when property purchase value is provided

The initial application should support recording payments received outside the portal without requiring tenants to register.

# 18. Platform Service Fee and Self-Funding Model

The platform should support a flexible and configurable service fee mechanism to cover hosting, maintenance and operational expenses.

Do not hardcode a single fee structure.

Administrators should be able to configure the following models:

| Fee Model | Example |
|-----------|---------|
| Percentage of Monthly Rent Received | 10% |
| One-Time Successful Rental Fee | 10% of First Month's Rent |
| Fixed Successful Rental Fee | ₹1,000 |
| Monthly Subscription | ₹100 per property |
| Annual Subscription | ₹1,000 per property |
| Fixed Monthly Service Fee | ₹250 per occupied flat |
| Voluntary Contribution | Owner-selected amount |
| Free Membership | No charges |

The proposed percentage-based model should initially support 10% of rent actually received.

For example:

Monthly Rent: ₹30,000
Rent Received: ₹30,000
Platform Fee: ₹3,000
Net Amount After Platform Fee: ₹27,000

Administrators should be able to configure:

- Fee Percentage
- Fixed Fee Amount
- Minimum Fee
- Maximum Fee
- Effective Date
- Grace Period
- Promotional Discounts
- Owner-Specific Exemptions
- Property-Specific Exemptions
- Applicable Taxes
- Whether fees apply to all rentals or only portal-generated rentals
- Recurring or one-time collection
- Fee calculation rules

By default, exclude security deposits, refundable amounts, maintenance reimbursements and other non-rent payments from percentage-based service fees.

Calculate percentage fees on rent actually received, including partial payments, and correctly adjust for refunds.

Prevent duplicate fee calculations.

Maintain historical fee configurations so changes do not alter previously finalized transactions.

The selected fee model must be clearly disclosed to owners before activation and acceptance.

Keep automatic charging disabled until a fee model, payment provider and authorization process have been configured.

## 18.1 Owner Service Fee Dashboard

Display:

- Applicable Fee Model
- Current Fee Rate
- Fee Calculation Breakdown
- Total Fees Paid
- Outstanding Fees
- Upcoming Fees
- Payment History
- Downloadable Receipts

## 18.2 Administrator Financial Dashboard

Display:

- Total Service Fees Generated
- Total Fees Collected
- Outstanding Fees
- Monthly Revenue
- Annual Revenue
- Operational Expenses
- Net Operating Balance
- Monthly Operating Cost per Property
- Break-even Analysis

Provide reports to help determine whether the platform is financially self-sustainable.

Support future integration with suitable payment gateways, including UPI where available.

# 19. Notifications and Reminders

Provide a centralized notification center.

Support configurable delivery through:

- In-App Notifications
- Email
- WhatsApp
- SMS
- Browser Push Notifications

Notification events should include:

- New Owner Invitation
- Registration Confirmation
- Property Profile Incomplete
- Property Availability Reminder
- New Matching Rental Lead
- Lead Shared with Owner
- Owner Interested in Lead
- Property Visit Scheduled
- Upcoming Property Visit
- New Matching Property
- Lease Expiring in 90 Days
- Lease Expiring in 60 Days
- Lease Expiring in 30 Days
- Lease Expiring in 15 Days
- Rent Due
- Rent Overdue
- Rent Received
- Service Fee Generated
- Service Fee Due
- Agreement Generated
- Property Status Confirmation
- Community Announcement

Allow users to control notification preferences.

Provide daily and weekly digest options to avoid excessive notifications.

External messaging integrations must respect consent and should only operate after the required provider credentials have been configured.

# 20. Community Communication

Provide a simple, property-focused communication module.

Features:

- Owner Directory
- Private Owner-to-Owner Messaging
- Property-Specific Enquiries
- Rental Lead Discussions
- Community Rental Announcements
- Administrator Announcements
- Request Assistance
- Offer Assistance

Allow owners to request help with:

- Showing a Flat
- Property Inspection
- Key Handover Coordination
- Tenant Move-in
- Tenant Move-out
- Local Maintenance Coordination

Contact information should only be visible according to the owner's privacy preferences.

Keep communication focused on rental and property management activities.

# 21. Administrator Dashboard

Create a comprehensive central dashboard for administrators.

## Community Statistics

- Total Flats
- Registered Flats
- Unregistered Flats
- Invitations Pending
- Active Owners
- Available Flats
- Occupied Flats
- Self-Occupied Flats
- Flats Under Maintenance
- Flats Becoming Available
- Community Occupancy Rate
- Average Vacancy Duration
- Active Rental Leads
- Successful Rentals
- Upcoming Lease Expirations
- Outdated Property Records

## Interactive Visualizations

- Occupancy vs Vacancy
- Availability by Tower
- Availability by Configuration
- Availability by Furnishing
- Upcoming Vacancies
- Monthly Rental Trends
- Average Asking Rent
- Lead Conversion Rate
- Average Time to Rent
- Service Fee Collection
- Community Registration Progress

Every dashboard metric should be clickable and open the corresponding filtered records.

Provide centralized access to:

- Property Management
- Owner Management
- Invitation Management
- Availability Calendar
- Tower View
- Lead Management
- Agreement Templates
- Service Fee Management
- Notifications
- Reports
- Application Settings
- Audit Logs

# 22. Reports and Analytics

## Owner Reports

- Property Portfolio Summary
- Rental Income Statement
- Monthly Rent Collection
- Outstanding Rent
- Expense Statement
- Net Rental Income
- Occupancy History
- Vacancy History
- Tenant History
- Lease Expiration Report
- Inventory Report
- Lead Conversion Report
- Platform Fee Statement

## Community Reports

- Property Availability Report
- Tower-Wise Occupancy
- Configuration-Wise Availability
- Average Asking Rent
- Rental Demand by Configuration
- Rental Demand by Budget
- Upcoming Availability
- Successful Referrals
- Community Rental Trends

Community reports must use aggregated and privacy-protected information.

Do not expose individual owners' actual rental income, tenant identities or private financial information.

Support export to:

- Excel
- CSV
- PDF
- Print

# 23. Privacy and Data Visibility

Implement strict role-based and property-level access control.

The following visibility rules should apply by default.

| Information | Property Owner | Other Owners | Administrator |
|-------------|----------------|--------------|---------------|
| Flat Number | Yes | Yes | Yes |
| Property Configuration | Yes | Yes | Yes |
| Furnishing | Yes | Yes | Yes |
| Availability Status | Yes | Yes | Yes |
| Expected Rent | Yes | Owner Controlled | Yes |
| Property Photos | Yes | Owner Controlled | Yes |
| Owner Contact Details | Yes | Owner Controlled | Authorized |
| Actual Rent Received | Yes | No | Restricted |
| Tenant Name | Yes | No | Restricted |
| Tenant Contact Details | Yes | No | Restricted |
| Tenant Documents | Yes | No | Restricted |
| Rental Agreements | Yes | No | Restricted |
| Security Deposit | Yes | No | Restricted |
| Private Notes | Yes | No | No |
| Platform Fees | Yes | No | Authorized |
| Shared Rental Leads | Yes | As Permitted | As Permitted |

All access restrictions must be enforced on the backend as well as the frontend.

Owners must never be able to access another owner's private information by modifying URLs, identifiers or API requests.

# 24. Ownership Transfer and Account Management

Support situations where a property is sold or ownership changes.

Provide a controlled workflow to:

- Initiate ownership transfer.
- Verify the new owner.
- Revoke the previous owner's property access.
- Generate a new invitation.
- Preserve authorized property information.
- Archive historical ownership records.
- Protect previous owners' private financial and tenant information.

Do not automatically transfer historical private documents to a new owner.

Support:

- Account Recovery
- Mobile Number Change
- Email Address Change
- Co-owner Invitation
- Co-owner Removal
- Account Deactivation
- Account Deletion Requests
- Personal Data Export

# 25. User Interface and Design Requirements

The application must feel modern, premium, trustworthy and extremely easy to operate.

The design should combine the simplicity of a modern property listing application with the functionality of a professional property management dashboard.

## Design Principles

- Clean and uncluttered layouts.
- Generous white space.
- Professional typography.
- Consistent icons.
- Attractive property photographs.
- Subtle shadows.
- Rounded cards.
- Clearly identifiable action buttons.
- Simple navigation.
- Minimal data entry.
- Contextual help.
- Progressive disclosure of advanced features.
- Clear success and error messages.
- Accessible color contrast.
- Status indicators using both colors and text.
- Skeleton loading states.
- Helpful empty states.
- Confirmation before destructive actions.

## Suggested Color Palette

- Primary — Deep Navy Blue
- Secondary — Teal
- Background — Soft Off-White
- Success — Green
- Warning — Amber
- Error — Red
- Text — Dark Slate

Support both light mode and dark mode.

## Desktop Navigation

Use a collapsible left-hand sidebar with:

- Dashboard
- My Properties
- Community Availability
- Rental Leads
- Property Visits
- Tenancies
- Agreements
- Rent & Expenses
- Documents
- Calendar
- Notifications
- Reports
- Community
- Settings

Display additional administration options only to authorized users.

## Mobile Navigation

Use a simplified bottom navigation bar:

- Home
- Properties
- Availability
- Leads
- More

Provide a prominent quick-action button for:

- Update Availability
- Add Lead
- Share Property
- Record Rent

The application should be mobile-first and work smoothly on Android, iPhone, tablets and desktop browsers.

Support installation as a Progressive Web App (PWA).

# 26. Ease-of-Use Requirements

Simplicity is a critical success factor.

Design the application so that:

- Registration can normally be completed within two minutes.
- A basic property profile can be created within five minutes.
- Availability can be updated in a few seconds.
- A rental lead can be shared in less than one minute.
- A rental agreement can be generated within a few minutes when the required information is already available.
- Users never have to repeatedly enter the same information.
- Only essential information is mandatory.
- Advanced information can be completed later.
- Forms automatically save progress.
- Existing property information can be reused.
- Owners can duplicate property configurations across similar flats.
- Common information is automatically populated.
- Frequently used actions are accessible directly from the dashboard.

Include a guided onboarding experience for first-time users and a property profile completion indicator.

# 27. Intelligent and AI-Assisted Features

Design the architecture to support optional AI-powered functionality.

## Property Description Generator

Generate professional rental descriptions using:

- Property Configuration
- Furnishing
- Inventory
- Amenities
- Rent
- Availability
- Property Features

Generate different formats for:

- WhatsApp
- Email
- Property Portals
- Professional Property Brochures
- Short Community Listings

## Rental Price Insights

Provide suggested rental ranges using sufficient comparable community data.

Consider:

- Configuration
- Area
- Furnishing
- Floor
- Amenities
- Recent Rental Information
- Current Availability

Clearly distinguish asking rents from completed rental transactions.

Display the number of comparable properties and avoid generating unsupported estimates.

## Intelligent Lead Matching

Recommend suitable properties to owners who receive rental enquiries.

## Vacancy Insights

Identify properties that have remained vacant longer than comparable properties and suggest practical actions.

## Property Inventory Assistance

Allow future AI-assisted identification of furniture and appliances from uploaded photographs, subject to owner confirmation.

All AI-generated information must be editable and confirmed by the owner before publication or use.

Core application functionality must remain available without AI integrations.

# 28. Recommended Technical Architecture

Use a modern, scalable, maintainable and cost-effective technology stack.

Preferred stack, subject to the capabilities of the development platform:

- Frontend — React or Next.js with TypeScript
- UI — Tailwind CSS and a reusable component library
- Backend — Node.js, NestJS or equivalent
- Database — PostgreSQL
- Authentication — Secure OTP, Magic Link or OAuth-based authentication
- Object Storage — Private S3-compatible storage
- API — REST or equivalent
- Calendar — FullCalendar or equivalent
- Charts — Recharts or equivalent
- Document Generation — PDF and DOCX generation
- Background Processing — Scheduled jobs and notification queues
- Deployment — Containerized or managed cloud infrastructure

A managed platform such as Supabase may be used to simplify initial development and reduce maintenance costs.

Prefer a modular monolithic architecture for the initial release to minimize hosting expenses and operational complexity.

Ensure the system can scale to multiple communities without requiring a complete redesign.

# 29. Database Design

Design a normalized relational database supporting at least the following entities:

- Communities
- Buildings
- Towers
- Floors
- Properties
- Users
- Roles
- Permissions
- PropertyOwnership
- Invitations
- PropertyDetails
- Rooms
- InventoryCategories
- InventoryItems
- Amenities
- PropertyAmenities
- PropertyMedia
- ExternalLinks
- PropertyAvailability
- AvailabilityHistory
- RentalPreferences
- RentalLeads
- LeadSharing
- LeadMatches
- LeadActivities
- LeadConsent
- PropertyVisits
- Tenants
- Tenancies
- LeaseRenewals
- AgreementTemplates
- AgreementVersions
- GeneratedDocuments
- RentSchedules
- RentPayments
- Expenses
- SecurityDeposits
- ServiceFeeConfigurations
- ServiceFeeTransactions
- PaymentReceipts
- Notifications
- NotificationPreferences
- Messages
- Announcements
- OwnershipTransfers
- AuditLogs
- ApplicationSettings

Include appropriate:

- Primary Keys
- Foreign Keys
- Unique Constraints
- Indexes
- Validation Rules
- Creation and Modification Timestamps
- Created By and Updated By
- Historical Records
- Community-Level Data Isolation
- Financial Transaction Integrity

Use precise decimal or minor-unit representations for monetary values.

# 30. Security and Reliability

Implement production-grade security practices.

- Secure authentication.
- Optional multi-factor authentication.
- Server-side authorization.
- Property-level access control.
- Community-level data isolation.
- Secure, single-use invitation tokens.
- Encrypted network communication.
- Encryption of sensitive stored data.
- Private document storage.
- Time-limited signed file URLs.
- Secure session management.
- Input validation.
- File type and size validation.
- Protection against common web application vulnerabilities.
- Rate limiting.
- Audit logging.
- Automated backups.
- Disaster recovery procedures.
- Configurable data retention policies.
- Consent management.
- Secure secrets management.
- Monitoring and error reporting.

Never expose credentials, private storage URLs or sensitive information in client-side code or application logs.

Support configurable localization, date formats, time zones and currencies.

# 31. Initial Configuration

Use the following configurable defaults:

- Application Name — OwnersCircle
- Country — India
- Currency — INR
- Time Zone — Asia/Kolkata
- Date Format — DD-MMM-YYYY
- Area Unit — Square Feet
- Default Language — English
- Future Languages — Hindi and other regional languages
- Proposed Service Fee — 10%
- Service Fee Collection — Disabled until configured
- Invitation Expiration — 7 Days
- Property Status Confirmation — Every 30 Days

All these values should be configurable from the administration settings.

# 32. Development Priorities

Organize the development into logical releases while designing the database and architecture for the complete application.

## Phase 1 — Core Rental Collaboration Platform

- Authentication
- Invitation Management
- Owner Registration
- Property Management
- Furnishing and Inventory
- Property Photographs
- Availability Management
- Owner Dashboard
- Administrator Dashboard
- Community Property Explorer
- Calendar View
- Tower and Floor View
- Rental Lead Sharing
- Basic Property Matching
- Property Information PDF
- Notifications
- Privacy and Permissions

## Phase 2 — Rental Management

- Property Visits
- Tenant Management
- Tenancy Management
- Rental Agreement Generator
- Document Management
- Inventory Handover
- Rent Tracking
- Rent Receipts
- Lease Reminders
- Financial Reports

## Phase 3 — Monetization and Automation

- Service Fee Management
- Payment Gateway Integration
- Automated Fee Calculations
- WhatsApp Integration
- Advanced Analytics
- Intelligent Lead Matching
- Rental Price Insights
- Multiple Community Support

# 33. Sample Data and Demonstration

Provide realistic fictional demonstration data for a sample residential community containing:

- 4 Towers
- 20 Floors per Tower
- 4 Flats per Floor
- 320 Total Flats
- Multiple Registered Owners
- Owners with Multiple Properties
- Different Furnishing Types
- Occupied Properties
- Vacant Properties
- Future Availability
- Shared Rental Leads
- Upcoming Property Visits
- Active Tenancies
- Expiring Agreements
- Rental Payment Records
- Service Fee Examples

Create separate demonstration accounts for:

- Super Administrator
- Community Administrator
- Property Owner with One Flat
- Property Owner with Multiple Flats
- Co-owner

Keep demonstration data isolated from production data.

# 34. Acceptance Criteria

Before considering the application complete, verify the following end-to-end scenarios:

1. An administrator creates a flat and generates an invitation.
2. An owner successfully registers using the invitation.
3. The same invitation cannot be used again.
4. An existing owner registers an additional property.
5. An owner completes a property profile with photographs and inventory.
6. An owner changes a flat's availability.
7. The updated availability appears across all relevant community views.
8. Another owner creates and shares a rental lead.
9. Matching properties are correctly identified.
10. An owner expresses interest in a shared lead.
11. A property visit is scheduled.
12. A successful lead is converted into a tenancy.
13. A rental agreement is generated using existing data.
14. The agreement can be downloaded as a valid PDF and DOCX file.
15. A rent receipt is recorded and generated.
16. The configured platform fee is calculated correctly.
17. Partial payments and refunds are handled correctly.
18. Lease expiration reminders are generated.
19. A tenant moves out and the property becomes available again.
20. An owner cannot access another owner's private information.
21. An administrator can view combined property availability.
22. Ownership can be transferred securely.
23. Data persists correctly after logout and login.
24. All major workflows function correctly on mobile devices.
25. All dashboard statistics match actual database records.

# 35. Expected Deliverables

Provide:

1. Complete Product Requirements Document.
2. Application architecture.
3. Database schema and entity relationships.
4. User roles and permission matrix.
5. Application navigation structure.
6. Complete frontend implementation.
7. Complete backend implementation.
8. Database migrations.
9. Authentication and authorization.
10. Functional administrative portal.
11. Functional property owner portal.
12. Document generation functionality.
13. Responsive mobile experience.
14. Sample data.
15. Automated tests for critical workflows.
16. Deployment instructions.
17. Environment configuration template.
18. Administrator user guide.
19. Property owner user guide.
20. Estimated monthly infrastructure and operating costs.

# 36. Important Implementation Instructions

Build a fully functional application with persistent database storage.

Do not stop after producing wireframes, static screens or a visual prototype.

Every visible button, menu, filter, form and action must have a meaningful implementation.

All dashboard statistics must be calculated from actual database records.

All forms must include appropriate validation, loading states, error handling and success confirmation.

Where third-party integrations require external credentials, implement the integration interface, configuration screens and a clearly identified development mode.

Do not simulate successful payments, messages or legally executed agreements.

Avoid unnecessary complexity and prioritize the experience of an apartment owner who has limited technical knowledge.

Where a requirement is ambiguous, make a reasonable, configurable business decision and document the assumption.

Begin by designing the application structure, database schema and user experience. Then proceed with implementation, testing and validation of the complete application.

The final product should feel like a premium, professionally designed, private rental management platform that apartment owners would genuinely enjoy using.

The primary measure of success is how quickly and easily an owner can register a flat, advertise its availability within the community, receive a suitable rental lead and complete the rental process.
