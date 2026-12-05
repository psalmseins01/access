# Phase 3 - Critical User Journeys

## Status

Draft for Phase 3 review. It defines interactions for later prototyping and implementation; it is not a feature implementation approval.

## Journey J1 - Discover and choose a service

**Actor:** Visitor

**Entry points:** Home page; navbar; service and language pages

**Steps**

1. Visitor views the service proposition.
2. Visitor selects an available service:
   - Instant call
   - Scheduled appointment
   - Video interpretation
   - Corporate service
3. The interface displays eligibility or sign-in requirements.
4. For calling or booking, the visitor is moved to the appropriate workflow.
5. Unverified or unavailable provider capabilities are clearly labelled.

**Acceptance states**

- Mobile and desktop call-to-action is visible.
- Pricing is not presented as approved where no price decision exists.
- Authentication and eligibility are explained before payment or scheduling.

## Journey J2 - Registered client schedules interpretation

**Actor:** Registered client

**Steps**

1. User selects a date and time.
2. User chooses language, duration, industry context, and required briefing.
3. User reviews timezone and overtime preferences.
4. The system checks eligibility and real availability.
5. User confirms the approved cost and proceeds to the approved payment workflow.
6. A server-authorised booking confirmation replaces the payment confirmation.
7. The user receives confirmation and future reminders through an approved delivery mechanism.

**Failure states**

- Slot unavailable or changed
- Session expired
- Eligibility rejected
- Payment not verified
- Payment verification delayed
- Duplicate submission
- Service provider unavailable

## Journey J3 - Registered client requests an instant call

**Actor:** Registered client or authorised corporate user

**Status:** Prototype only until an approved voice provider and billing model exist.

**Steps**

1. User confirms language and call purpose.
2. The system verifies eligibility, account status, and approved balance or payment method.
3. The system requests routing through the approved voice provider.
4. The provider reports connection state.
5. Duration and termination states come from provider-authoritative events.
6. Billing and call history are reconciled server-side.

**Blocked states**

- No approved voice provider
- Missing eligibility
- Insufficient approved funds
- Interpreter unavailable
- Provider outage

## Journey J4 - Corporate employee uses an authorised service

**Actor:** Corporate employee

**Steps**

1. User signs in and is matched to an authorised company tenant.
2. The interface exposes only company-approved services and limits.
3. The user schedules or requests a call.
4. Authorisation and cost assignment are checked server-side.
5. Activity is shown only to authorised company roles.

**Failure states**

- Company inactive
- Membership removed
- Employee limit reached
- No company balance or approved payment arrangement
- Unauthorized cross-company access attempt

## Journey J5 - Interpreter receives work

**Actor:** Approved interpreter

**Steps**

1. Interpreter completes approval and profile setup.
2. Interpreter sets availability and languages.
3. Interpreter receives only authorised assignments.
4. Interpreter reviews briefing and confirms or declines where rules permit.
5. The system updates assignment and call or booking state.
6. Interpreter reviews session history and approved earnings.

**Failure states**

- Account pending approval
- Profile incomplete
- Assignment no longer available
- Language or skill mismatch
- Provider session failure
- Unauthorized assignment access

## Journey J6 - Administrator manages operations

**Actor:** Administrator

**Steps**

1. Administrator signs in with a server-verified privileged role.
2. Administrator reviews operational summaries.
3. Actions use scoped role permissions and are audited.
4. Financial changes pass through trusted operations, not direct profile updates.
5. Sensitive records are shown only to roles with a recorded need.

## Wireframe requirements

The design prototype must include:

1. Desktop and mobile home page.
2. Desktop and mobile navigation.
3. Booking form with review and confirmation.
4. Instant-call eligibility and provider state.
5. Login and registration.
6. Client dashboard tabs.
7. Corporate overview and employee management.
8. Interpreter availability and assignments.
9. Administrator overview and role management.
10. Loading, empty, success, error, pending, and unauthorized states.

## Explicitly excluded prototype behavior

- Confirmed availability before server-side verification
- Confirmed booking before payment and provider authorization
- Wallet balance as an editable field
- Recording or transcription without consent and approved provider controls
- Static compliance claims that are not contractually or technically verified

## Approval checklist

| Decision | Required evidence | Status |
|---|---|---|
| Critical journey scope | Requirement IDs and owner review | PENDING |
| Public IA | Approved top-level navigation | PENDING |
| Role IA | Approved role boundaries | PENDING |
| Responsive wireframes | Desktop, tablet, and mobile review | PENDING |
| State definitions | Loading, failure, and unauthorized states | PENDING |
| Provider-labelled call/video flows | Approved provider decisions | PENDING |
