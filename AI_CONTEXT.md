# AI Context

## Project

ACCESS Lingua is a React/Vite interpretation platform. Supabase is the intended primary backend.

## Entry points

- [src/App.jsx](src/App.jsx) - route map and route guards
- [src/main.jsx](src/main.jsx) - application bootstrap
- [src/lib/supabaseClient.js](src/lib/supabaseClient.js) - Supabase client
- [vite.config.js](vite.config.js) - build/PWA configuration

## Governance

Canonical governance and discovery documents are under [docs/](docs/).

- [Project charter](docs/00-governance/PROJECT_CHARTER.md)
- [Current-state audit](docs/02-discovery/CURRENT_STATE_AUDIT.md)
- [Feature inventory](docs/02-discovery/FEATURE_INVENTORY.md)
- [Gap analysis](docs/02-discovery/GAP_ANALYSIS.md)
- [Risk register](docs/02-discovery/RISK_REGISTER.md)
- [Implementation state](docs/05-implementation/IMPLEMENTATION_STATE.md)
- [Handoff](docs/05-implementation/HANDOFF.md)

## Verified baseline

- `npm run build`: passes
- `npm run lint`: passes
- `npm test`: passes 2 environment guard tests
- A draft Supabase migration exists but has not been validated locally or applied to a hosted project
- No Supabase functions discovered
- No authorised live project schema or RLS evidence available
- The main Vite bundle emits a size warning (approximately 1.11 MB)
- WP0/WP1 repository audit is complete at revision `50f6a0f`; see `docs/05-implementation/BASELINE_REVALIDATION.md` and `SCHEMA_FRONTEND_COMPATIBILITY.md`
- `profiles.wallet_balance` is absent from the draft migration
- `public.transactions` is a view, not an insertable table
- The frontend has one Edge Function invoke (`generate-ai-summary`) but no repository implementation
- No `.rpc(...)` or browser `.storage` call was found

## Current gate
WP0/WP1 stopped at the evidence review gate. Preserve existing work. Do not edit application source or migrations and do not apply hosted Supabase changes. Begin WP2 only after explicit authorization.
