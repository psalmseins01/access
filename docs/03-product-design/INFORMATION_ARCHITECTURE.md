# Phase 3 - Information Architecture

## Status

Draft for Phase 3 design review. This document defines proposed navigation and screen structure only. It does not approve pricing, providers, database behavior, or feature implementation.

## Design goals

1. Make immediate calling and scheduled booking primary actions.
2. Preserve public discovery content while reducing navigation ambiguity.
3. Separate client, corporate, interpreter, and administrator destinations.
4. Present unavailable or unverified workflows honestly.
5. Maintain responsive, accessible, keyboard-operable navigation.

## Public navigation

| Area | Proposed destinations | Notes |
|---|---|---|
| Primary | Home, Services, Languages, About, Contact | Keep the top-level navigation concise |
| Action | Call an Interpreter, Book Appointment | Primary persistent actions |
| Account | Login, Register, role portal | Role-aware destinations after authentication |
| Resources | FAQ, Reviews, Blog | Move to a secondary resources area |
| Legal | Privacy, Terms, Careers | Footer destinations |

The existing `/corporate-portal` route remains a separate enterprise entry; `/corporate-dashboard` is accessible only after tenant-authorised authentication.

## Role navigation

### Registered client

- Overview
- Bookings
- Call history
- Wallet
- Profile
- Security

The wallet area must not present an editable or browser-authoritative balance until trusted ledger operations are implemented.

### Corporate user

- Overview and usage
- Employees
- Call and booking history
- Billing summaries
- Company settings

Corporate scope must be tenant-bound and enforced by server-side authorization.

### Interpreter

- Assignments
- Availability
- Call queue
- Earnings
- Profile and credentials
- Session history

Approval status is an application state backed by verified authorization, not only a route check.

### Administrator

- Overview
- Users
- Interpreters
- Corporate accounts
- Bookings and calls
- Payments
- Reviews
- Languages
- Notifications
- Roles and permissions

## Primary screen states

Every critical workflow must define:

- Loading
- Empty
- Validation
- Not eligible
- Pending approval
- Provider unavailable
- Retry
- Cancel
- Success
- Unauthorized
- Partial failure

## Responsive behavior

- Desktop: concise top navigation, persistent primary actions, and role-aware account menu.
- Tablet: collapse dense navigation into a structured menu.
- Mobile: show call and booking actions first, followed by account and resources.
- Dashboards: convert desktop data tables and side navigation into scrollable cards and compact tabs.

## Existing reuse

Reuse the existing React route structure, Navbar, Footer, theme provider, public pages, and role dashboard shells where they already support the approved journeys.

Do not retain or expose prototype elements that imply production functionality. Specific examples include:

- Browser-authoritative wallet balances
- Immediate-call success before provider connectivity
- Browser-created payment success
- Static interpreter matches or rates
- Simulated bank transfer success

## Phase 3 acceptance

The Phase 3 gate is satisfied only when the owner approves:

1. Top-level navigation.
2. Role destination boundaries.
3. Critical journey wireframes.
4. Loading, error, approval, and unauthorized states.
5. Mobile priority actions.
