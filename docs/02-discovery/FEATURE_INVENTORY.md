# Feature Inventory

## Public corporate and content pages

| Area | Routes | Evidence | Initial disposition |
|---|---|---|---|
| Home | `/` | [src/pages/HomePage.jsx](../../src/pages/HomePage.jsx) | PENDING_REVIEW |
| About | `/about` | [src/pages/AboutUs.jsx](../../src/pages/AboutUs.jsx) | PENDING_REVIEW |
| Services | `/services` | [src/pages/Services.jsx](../../src/pages/Services.jsx) | PENDING_REVIEW |
| Contact | `/contact` | [src/pages/ContactUs.jsx](../../src/pages/ContactUs.jsx) | PENDING_REVIEW |
| FAQ | `/faq` | [src/pages/FAQ.jsx](../../src/pages/FAQ.jsx) | PENDING_REVIEW |
| Languages | `/languages` | [src/pages/Languages.jsx](../../src/pages/Languages.jsx) | REFACTOR |
| Reviews | `/reviews` | [src/pages/Reviews.jsx](../../src/pages/Reviews.jsx) | REFACTOR |
| Careers | `/careers` | [src/pages/Careers.jsx](../../src/pages/Careers.jsx) | PENDING_REVIEW |
| Blog | `/blog`, `/blog/:id` | [src/pages/Blog.jsx](../../src/pages/Blog.jsx), [src/pages/BlogPost.jsx](../../src/pages/BlogPost.jsx) | PENDING_REVIEW |
| Privacy and terms | `/privacy`, `/terms` | Policy pages present | REFACTOR |

## Booking and interpretation

| Area | Route/evidence | Initial disposition | Reason |
|---|---|---|---|
| Interpreter booking | `/book` | REFACTOR | Useful UI exists, but payment and database mutations occur in the browser and booking integrity is unverified. |
| Video interpretation | `/video`, `/video-booking` | REFACTOR | Scheduling UI exists, but final conferencing/provider behavior and server-side concurrency are unverified. |
| Instant call | `/call-interpreter` | REPLACE | Simulated connection UI and timer; no verified real-time voice provider or billing boundary. |
| Calendar | Shared component | REFACTOR | Availability query exists, but database uniqueness and overlapping duration enforcement are not evidenced. |

## Portals and administration

| Area | Evidence | Initial disposition | Reason |
|---|---|---|---|
| Client portal/dashboard | `/client-portal`, `/client-dashboard` | REFACTOR | UI and Supabase reads exist; schema/RLS and tenant isolation require verification. |
| Corporate portal/dashboard | `/corporate-portal`, `/corporate-dashboard` | REFACTOR | Corporate UI exists; company-level isolation must be enforced at the database. |
| Interpreter portal/dashboard | `/interpreter-portal`, `/interpreter-dashboard` | REFACTOR | Approval is partially guarded in UI; server-authorisation and assignment policies are unverified. |
| Admin dashboard | `/admin-dashboard` | REFACTOR | Profile lookup protects the route; privileged operations require RLS/server controls. |

## Authentication

| Area | Evidence | Initial disposition |
|---|---|---|
| Login | [src/pages/Login.jsx](../../src/pages/Login.jsx) | REFACTOR |
| Registration | [src/pages/Register.jsx](../../src/pages/Register.jsx) | REFACTOR |
| Role routing | [src/App.jsx](../../src/App.jsx) | REFACTOR |
| Interpreter approval | Route guard plus profile status | PENDING_REVIEW |

## Payments, wallet, and ledger

| Area | Evidence | Initial disposition | Reason |
|---|---|---|---|
| Wallet | [src/pages/Wallet.jsx](../../src/pages/Wallet.jsx) | REPLACE | Browser code updates a stored balance and inserts transactions directly. |
| Payment modal | [src/components/PaymentModal.jsx](../../src/components/PaymentModal.jsx) | REPLACE | Browser callback and simulated bank transfer are not authoritative payment evidence. |
| Booking debit | Booking pages | REPLACE | Financial mutations depend on browser callbacks and unverified schema. |
| Call debit | [src/pages/CallInterpreter.jsx](../../src/pages/CallInterpreter.jsx) | REPLACE | Deduction and call record creation are browser-driven. |

## PWA and integrations

| Area | Evidence | Initial disposition |
|---|---|---|
| PWA manifest/service worker | [vite.config.js](../../vite.config.js), generated `dev-dist/` | REFACTOR |
| WhatsApp | Global component | PENDING_REVIEW |
| AI chat widget | Global component | PENDING_REVIEW |
| Transcript viewer | Component present | PENDING_REVIEW |
| Flutterwave/PayPal | Not discovered in active source | PENDING_CLIENT |
