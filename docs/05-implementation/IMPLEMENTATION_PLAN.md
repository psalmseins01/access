# Implementation Plan

## Current slice

Foundation and quality baseline

## Objective

Restore executable lint configuration and establish a minimal automated test command without changing application workflows or database state.

## Scope

- Repair ESLint flat configuration using installed React Hooks and React Refresh presets.
- Add a Node test script.
- Add a public environment-variable guard for the Supabase browser client.
- Add focused tests for the environment guard.
- Update implementation state and handoff.

## Out of scope

- Supabase migrations or live project changes
- Payment implementation
- Wallet mutations
- Booking concurrency
- OPI calling provider
- Corporate RLS
- UI redesign

## Verification

- `npm test`
- `npm run lint`
- `npm run build`

## Approval gate

This slice requires no change to MOU scope and may proceed incrementally.
