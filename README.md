# ACCESS Lingua

ACCESS Lingua is a React 19/Vite interpretation and translation platform for ACCESS Lingua Ltd.

## Current state

- The frontend is implemented in `src/` with React Router, Tailwind CSS and PWA build support.
- Supabase/PostgreSQL schema and security evidence is maintained under `docs/05-implementation/`.
- WP0 and WP1 repository compatibility work, WP2 database/security review and its isolated remediation follow-up are documented.
- WP2.1 residual validation and documentation reconciliation is complete as evidence for independent review.
- No hosted Supabase database was contacted or changed.
- No WP3 implementation or later work is authorized.

## Documentation

- [Documentation index](docs/README.md)
- [AI context](AI_CONTEXT.md)
- [Implementation state](docs/05-implementation/IMPLEMENTATION_STATE.md)
- [Handoff](docs/05-implementation/HANDOFF.md)
- [WP2.1 acceptance report](docs/05-implementation/WP2_1_SECURITY_ACCEPTANCE_REPORT.md)
- [Risk register](docs/02-discovery/RISK_REGISTER.md)
- [Requirements traceability matrix](docs/01-requirements/REQUIREMENTS_TRACEABILITY_MATRIX.md)

## Local development

```powershell
npm install
npm run dev
```

Copy `.env.example` to `.env` for local configuration. Never commit `.env`, secrets, provider keys or Supabase service-role keys.

Validation scripts:

```powershell
npm run lint
npm test
npm run build
```
