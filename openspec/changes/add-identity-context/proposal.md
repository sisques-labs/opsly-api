## Why

Opsly is a multi-tenant SaaS for small businesses (customers place orders on business-configurable items; businesses manage catalog, inventory, and orders). The service template has no bounded contexts yet — `src/contexts/` is empty. Every future context (Business/Tenant, Catalog, Orders, Staff Invitations) needs users to authenticate against, so **Identity** must exist first. It also serves as the reference implementation of the DDD+CQRS+Hexagonal pattern (folder structure, naming, testing layers) that every subsequent context will follow.

## What Changes

- Add the `identity` bounded context with a `User` aggregate: email, hashed password, name, and role.
- Add four roles: `CUSTOMER`, `STAFF`, `BUSINESS_OWNER`, `PLATFORM_ADMIN`.
- Add self-registration: a new user signs up with email/password/name and a role, password is hashed (bcrypt), a `UserRegistered` domain event is emitted.
- Add password-based login: verify credentials, issue a JWT access token.
- Add "get current user": resolve the authenticated user's profile from a valid JWT.
- Add a `JwtAuthGuard` (infrastructure) other contexts can reuse to protect their own transport layers.
- Expose registration, login, and current-user via GraphQL (mutations/query) and REST, per template convention.
- Out of scope (explicitly deferred): password recovery, email verification, social/OAuth login, MFA, refresh tokens, associating a user with a business/tenant (belongs to the future Business/Tenant context, which will depend on Identity via a port/adapter — never the other way around).

## Capabilities

### New Capabilities
- `identity/user-registration`: a prospective user creates an account with email, password, name, and role; email uniqueness is enforced; password is stored hashed, never in plaintext.
- `identity/authentication`: a registered user logs in with email/password and receives a JWT; invalid credentials are rejected; an authenticated request can resolve "who am I" from the token.

### Modified Capabilities
(none — this is the first bounded context in the repo)

## Impact

- New code: `src/contexts/identity/**` (domain/application/infrastructure/transport), following `.claude/skills/architecture/SKILL.md`.
- New TypeORM migration for the `users` table.
- `src/contexts/contexts.module.ts` gains `IdentityModule` in `CONTEXT_MODULES` (module registration only — no other core file should need edits).
- New env vars: `JWT_SECRET`, `JWT_EXPIRES_IN` (documented in `.env.example`).
- New dependency: a password-hashing library (bcrypt) if not already present; JWT support via `@nestjs/jwt` if not already present.
- No breaking changes (net-new context, no existing consumers).
- Rollback plan: the context is additive and isolated under `src/contexts/identity/`; reverting is dropping the `IdentityModule` registration, the migration (down-migration drops the `users` table), and the directory — no other context depends on it yet.
