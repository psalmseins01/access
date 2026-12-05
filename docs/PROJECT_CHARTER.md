# ACCESS Lingua — Project Charter

## 1. Purpose

Realign and complete the existing ACCESS Lingua application as a secure, maintainable multilingual interpretation and translation platform in accordance with the signed Software Development MOU and subsequent written approvals.

## 2. Product outcomes

The MOU identifies these intended outcomes:

- Professional, multilingual and responsive corporate website.
- Online interpretation and translation service requests.
- Interim business booking form during website development.
- Appointment scheduling and availability.
- Secure client, interpreter and corporate portals.
- Prepaid interpretation credits and subscriptions.
- Approved payment methods.
- Booking and call records.
- Direct audio interpretation calling for eligible users, subject to agreed calling technology.
- Scheduled video interpretation.
- Optional AI-assisted transcription/transliteration.
- Administrative management.
- PWA capability where technically appropriate.

## 3. Technical baseline

Existing frontend:
- React 19
- Vite 6
- JavaScript/JSX
- React Router 7
- Tailwind CSS 4

Backend:
- Supabase, including PostgreSQL, Auth, RLS and other approved Supabase services.

External providers:
- Payment, voice, video, email and AI providers must be selected or confirmed through documented decisions. The MOU names possible payment providers but does not by itself establish that every provider must be integrated at launch.

## 4. Redevelopment strategy

Use specification-led realignment with selective reuse.

Classify existing implementation as:
- RETAIN
- REFACTOR
- REDESIGN
- REPLACE
- REMOVE
- PENDING_REVIEW

Every classification must include evidence and rationale.

## 5. Engineering principles

- Security and privacy by design.
- Least privilege.
- Supabase RLS as a database security boundary.
- Trusted execution for privileged operations.
- Transactional integrity for bookings and financial workflows.
- Version-controlled database migrations.
- Modular architecture and separation of concerns.
- Accessible and responsive UX.
- Testability and observability.
- Model-independent Markdown documentation.
- Incremental, reviewable implementation.
- Explicit change control.

## 6. Scope control

The signed MOU governs contractual scope. Engineering recommendations do not automatically become approved deliverables.

Any proposed scope change, new paid third-party service, material business-rule change or additional recurring cost must be recorded and approved as required.

## 7. Important dependencies

- Approved booking questionnaire and business rules.
- Approved pricing and subscription entitlements.
- Payment provider accounts and credentials.
- Voice provider and calling architecture.
- Video meeting provider.
- Email delivery provider.
- AI provider, if optional AI features are approved.
- Domain, hosting and deployment arrangements.
- Actual Supabase project access and schema evidence.
- Approved branding, content and UX reference materials.

## 8. Definition of done

A feature is complete only when:
1. Its requirement and acceptance criteria are identified.
2. Its implementation is reviewed.
3. Relevant security and data-integrity controls are implemented.
4. Relevant tests are executed and pass.
5. No known blocking regression remains.
6. Documentation and implementation state are updated.
7. Outstanding limitations are disclosed.
