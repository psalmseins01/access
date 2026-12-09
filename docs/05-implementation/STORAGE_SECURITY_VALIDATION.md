# Storage Security Validation

**Scope:** Isolated project `access-wp2-validation`. No hosted Supabase, privilege modification, TRUNCATE, policy change or role assumption was performed.

## Effective privileges

`storage.objects` is owned by `supabase_storage_admin`. `has_table_privilege` returns `TRUNCATE = true` for `anon`, `authenticated`, `service_role` and `postgres`. In contrast, inspected `public` tables return `TRUNCATE = false` for `anon` and `authenticated`.

The live ACL also grants `SELECT`, `INSERT`, `UPDATE`, `DELETE`, `TRUNCATE`, `REFERENCES` and `TRIGGER` to the table owner and broad ACL entries to browser roles.

## Ownership and grantors

- Object owner: `supabase_storage_admin`.
- Live ACL grantor: `supabase_storage_admin`.
- Migration runner `postgres` is not a member of `supabase_storage_admin`.
- `supabase_storage_admin` is a member of `authenticator`.
- `postgres` has platform operational memberships but cannot assume `supabase_storage_admin`.

## Supabase behavior

The remaining grant is platform-managed. Final live Docker inspection showed the Storage container running and healthy, while the service log retained unauthenticated DELETE rejection evidence. Direct SQL deletion of `storage.objects` is protected by Supabase Storage triggers and was not attempted. Ordinary migration/default-privilege statements cannot safely change the platform-owned object's ACL.

## API reachability

Unauthenticated loopback DELETE requests for normal and encoded-looking object paths both returned HTTP 400. This confirms unauthenticated rejection, but not authenticated API reachability or the existence of a SQL `TRUNCATE` endpoint.

## Path handling

Earlier rollback-only owner-prefix checks passed; foreign-prefix and private-read checks remain documented. Complete nested/encoded/traversal paths remain PARTIAL/BLOCKED.

## DB-019 conclusion

Unresolved at the platform level. A platform-capable reviewer must revoke or confirm-safe browser-role Storage privileges and test authenticated API reachability. No local policy or platform privilege change was made.
