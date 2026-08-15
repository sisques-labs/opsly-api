## Context

`src/contexts/` is empty. This design fixes the reference shape for `src/contexts/{context}/` (see `.claude/skills/architecture/SKILL.md`) — domain/application/infrastructure/transport — using `identity` as the first, concrete instance. See `proposal.md` for motivation; see `specs/identity/*/spec.md` for the behavior contract this design must satisfy.

## Goals / Non-Goals

**Goals:**
- Model `User` as an aggregate with value-object fields, built via a `UserBuilder`, emitting `UserRegistered` from a named `register()` method (never from the constructor).
- Keep password hashing and JWT issuance behind ports, so the domain/application layers never depend on `bcrypt` or `@nestjs/jwt` directly.
- Make `identity` reusable by other contexts without inversion: other contexts will depend on `identity` (via port/adapter, per the cross-context boundary rule), `identity` depends on nothing else in `src/contexts/`.
- Ship a `JwtAuthGuard` + decorator other future contexts can import to protect their own resolvers/controllers.

**Non-Goals:**
- Rate limiting / account lockout on repeated failed logins (flagged as a follow-up hardening change).
- Refresh tokens, password recovery, email verification, OAuth/social login, MFA (listed as out of scope in `proposal.md`).
- Associating a `User` with a business/tenant — that FK lives in the future `business` context, not here.

## Decisions

**Aggregate & value objects.** `User` fields: `id` (`UuidValueObject`), `email` (`EmailValueObject extends StringValueObject`, regex-validated + lower-cased in the constructor), `name` (`UserNameValueObject extends StringValueObject`, non-empty), `role` (`UserRoleValueObject extends EnumValueObject<typeof UserRole>`), `passwordHash` (`PasswordHashValueObject extends StringValueObject`, wraps an already-hashed string — it never sees plaintext). `User.register(...)` is the named factory-style instance method used after `UserBuilder.build()` hydrates the shell; it's what emits `UserRegistered`. Alternative considered: put password strength validation on `PasswordHashValueObject` — rejected, because by the time a value reaches that VO it's already a hash (fixed-length, always "valid" as a string); strength must be validated on the raw plaintext *before* hashing, so it lives in the command handler via a transient `PlainPasswordValueObject` (validates min length/policy, is never persisted or logged, and is discarded after hashing).

**Password hashing is a port.** `IPasswordHasher` (`domain/interfaces/password-hasher.interface.ts`) with `hash(plain): Promise<string>` / `verify(plain, hash): Promise<boolean>`, DI token `PASSWORD_HASHER`, implemented by `infrastructure/services/bcrypt-password-hasher.service.ts` using `bcrypt` (cost factor 12). Rationale: keeps `application/commands/register-user` and `application/commands/login` free of a concrete hashing library, mirrors the existing repository-interface-in-domain pattern, and makes the hasher swappable/mockable in unit tests (`jest.Mocked<IPasswordHasher>`). Argon2 was considered; bcrypt is chosen for lower operational footprint (no native build step beyond what the template already tolerates) and it's the more common default in the NestJS ecosystem — revisit if a future security review asks for Argon2id.

**JWT issuance is also a port.** `ITokenIssuer` (`domain/interfaces/token-issuer.interface.ts`) with `sign(payload): string` / `verify(token): payload`, DI token `TOKEN_ISSUER`, implemented by `infrastructure/services/jwt-token-issuer.service.ts` wrapping `@nestjs/jwt`'s `JwtService`. The `JwtStrategy` (`infrastructure/strategies/jwt.strategy.ts`, passport-jwt) and `JwtAuthGuard` (`infrastructure/guards/jwt-auth.guard.ts`) are stateless: they verify the signature/expiry and trust the payload (`{ sub: userId, role }`) without a DB round-trip per request — standard JWT tradeoff, acceptable because Non-Goals excludes token revocation for this change.

**Login modeled as a Command, not a Query.** Login has a side effect (a signed token is minted, arguably audit-worthy) even though it doesn't mutate the `User` aggregate's persisted state, so it goes through `CommandBus` (`application/commands/login/login.command.ts` + handler) to keep the "resolvers/controllers use CommandBus/QueryBus only" rule uniform — a resolver never special-cases "this one hits a service directly." `GetCurrentUser` (`application/queries/get-current-user/`) is a plain read query keyed by the `sub` claim already verified by `JwtAuthGuard`.

**Timing-safe login.** To satisfy the spec's "without revealing whether the email exists," the login handler always calls `IPasswordHasher.verify` — against a pre-computed dummy hash when the email isn't found — before returning the generic authentication error, so failure latency doesn't leak which branch was taken.

**Transport surface.** GraphQL: `registerUser` mutation, `login` mutation, `me` query. REST: `POST /auth/register`, `POST /auth/login`, `GET /auth/me` (mirrors the GraphQL surface per template convention of exposing both). No MCP tools for this change — login/registration are human-interactive flows, not the kind of thing an AI agent should call on a user's behalf; `me` could be added later if an MCP consumer needs "who am I."

**Persistence.** One `users` table (TypeORM entity `UserEntity`): `id uuid PK`, `email varchar unique`, `password_hash varchar`, `name varchar`, `role varchar` (Postgres enum or check-constrained varchar, following whatever the existing `nestjs-kit` `BaseAggregate`/entity convention already does for enums — confirm at implementation time), plus the template's standard audit columns. One migration, additive only.

## Risks / Trade-offs

- **[Risk]** JWT is stateless → cannot revoke a token before expiry (e.g. compromised token, role change). **Mitigation**: short expiry (`JWT_EXPIRES_IN`, default 1h) now; revocation/refresh-token design deferred to a follow-up change, called out as a Non-Goal.
- **[Risk]** No rate limiting on `/auth/login` → brute-force risk. **Mitigation**: out of scope here (Non-Goal), but flagged so it isn't forgotten; the port-based `IPasswordHasher`/`ITokenIssuer` design doesn't block adding throttling later at the transport layer.
- **[Risk]** `bcrypt` requires a native addon; some deploy targets (e.g. certain serverless images) complicate native builds. **Mitigation**: template already runs on a standard Node/Docker image; if this becomes an issue, swap the `IPasswordHasher` implementation for `bcryptjs` or `argon2` without touching application/domain code — that's the point of the port.
- **[Risk]** First bounded context sets the pattern — mistakes here get copied into every future context. **Mitigation**: this design intentionally over-explains rationale so the human reviewer can catch pattern mistakes before `identity` becomes precedent.

## Migration Plan

1. Add dependencies (`bcrypt` + `@types/bcrypt`, `@nestjs/jwt`, `@nestjs/passport` + `passport` + `passport-jwt` + `@types/passport-jwt` if not already present).
2. Add `JWT_SECRET` / `JWT_EXPIRES_IN` to `.env.example` and config validation.
3. Implement `identity` bottom-up: domain → application → infrastructure → transport (per architecture skill layering), with tests at each layer (TDD, per `openspec/config.yaml` `testing.strict_tdd`).
4. Generate and run the `users` table migration.
5. Register `IdentityModule` in `CONTEXT_MODULES` (`src/contexts/contexts.module.ts`).
6. Write `src/contexts/identity/README.md` documenting the public commands/queries/events, per `openspec/config.yaml` apply rules.

**Rollback**: revert the `CONTEXT_MODULES` registration, run the down-migration (drops `users`), delete `src/contexts/identity/`. No other context depends on `identity` yet, so this is a clean revert.

## Open Questions

- Enum-vs-varchar storage for `role` in Postgres — resolve by following whatever pattern `@sisques-labs/nestjs-kit`'s existing entity/enum helpers already establish (check at implementation time); doesn't affect the spec, domain model, or task breakdown either way.
