# Product Requirements

## Actors

| Actor | Primary goals | Main boundaries |
|---|---|---|
| Visitor | Learn about services, languages, and contact options | Cannot access protected records or account operations |
| Registered client/member | Book, call, view history, and manage profile/wallet | Own records only |
| Corporate administrator | Manage employees, usage, and billing information | Own company records only |
| Corporate employee/member | Access authorised company services | Only permissions granted by company |
| Interpreter | Maintain profile and availability, accept authorised assignments | Own profile and authorised assignments only |
| ACCESS Lingua administrator | Operate users, interpreters, bookings, financial records, reviews, and reports | Privileged access restricted by role policy |
| Support/operations staff | Support approved operational workflows | Minimum necessary access |

## Public journeys

1. Visitor discovers services and languages.
2. Visitor completes contact or approved interim booking information.
3. Visitor registers or signs in.
4. Registered user selects booking, video, wallet, subscription, or eligible calling service.

## Protected journeys

1. Client reviews own bookings, calls, wallet, and transactions.
2. Corporate administrator manages authorised employees and company usage.
3. Interpreter manages profile, availability, assignments, and authorised history.
4. Administrator manages users, interpreters, companies, bookings, payments, reviews, and reports.

## Common UX states

Each implemented workflow must define loading, empty, validation, error, retry, cancellation, success, and unauthorised states.

## Constraints

- Approved branding and existing useful assets must be preserved.
- Business rules and pricing require authoritative approval.
- UI controls are not security boundaries.
- Optional AI, transcription, and recording require explicit approval and consent.
