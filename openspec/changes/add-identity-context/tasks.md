## 1. Setup

- [ ] 1.1 Add dependencies: `bcrypt`, `@types/bcrypt`, `@nestjs/jwt`, `@nestjs/passport`, `passport`, `passport-jwt`, `@types/passport-jwt`
- [ ] 1.2 Add `JWT_SECRET` and `JWT_EXPIRES_IN` to `.env.example` and to the config validation schema (`src/core/config/**`, wherever env validation currently lives)
- [ ] 1.3 Scaffold `src/contexts/identity/` folder tree per `.claude/skills/architecture/SKILL.md` (empty `domain/application/infrastructure/transport` subfolders + `identity.module.ts`)

## 2. Domain Layer

- [ ] 2.1 `domain/enums/user-role.enum.ts` — `UserRole` enum: `CUSTOMER`, `STAFF`, `BUSINESS_OWNER`, `PLATFORM_ADMIN`
- [ ] 2.2 Value objects (each with co-located `.spec.ts` covering valid/invalid inputs): `domain/value-objects/email/email.vo.ts` (`EmailValueObject extends StringValueObject`, format validation), `domain/value-objects/user-name/user-name.vo.ts` (`UserNameValueObject`, non-empty), `domain/value-objects/user-role/user-role.vo.ts` (`UserRoleValueObject extends EnumValueObject<typeof UserRole>`), `domain/value-objects/password-hash/password-hash.vo.ts` (`PasswordHashValueObject`, non-empty string wrapper), `domain/value-objects/plain-password/plain-password.vo.ts` (`PlainPasswordValueObject`, transient — enforces minimum strength policy, used only inside the register/login command handlers, never persisted)
- [ ] 2.3 `domain/interfaces/user.interface.ts` — `IUser` shape using the value objects above
- [ ] 2.4 `domain/primitives/user.primitives.ts` — `UserPrimitives extends BasePrimitives` (raw fields, `passwordHash` included but never exposed past the write repository)
- [ ] 2.5 `domain/events/user-registered/user-registered.event.ts` + `domain/events/interfaces/user-registered.event-interface.ts`
- [ ] 2.6 `domain/exceptions/user-already-exists.exception.ts`, `domain/exceptions/user-not-found.exception.ts`, `domain/exceptions/invalid-credentials.exception.ts` (all extend `BaseException`)
- [ ] 2.7 `domain/interfaces/password-hasher.interface.ts` — `IPasswordHasher` port (`hash`, `verify`) + DI token
- [ ] 2.8 `domain/interfaces/token-issuer.interface.ts` — `ITokenIssuer` port (`sign`, `verify`) + DI token
- [ ] 2.9 `domain/aggregates/user.aggregate.ts` — `UserAggregate extends BaseAggregate<UserPrimitives>`; constructor = hydration only; `register()` instance method emits `UserRegisteredEvent`; `toPrimitives()`. Unit spec: registering emits the event with correct payload, no event on construction alone.
- [ ] 2.10 `domain/builders/user.builder.ts` — `UserBuilder extends BaseBuilder`, primitives in → `UserAggregate` out. Unit spec covers required-field validation.
- [ ] 2.11 `domain/view-models/user.view-model.ts` — `UserViewModel extends BaseViewModel` (id, email, name, role — **no password hash field**)
- [ ] 2.12 `domain/repositories/write/user-write.repository.ts` — interface extends `IBaseWriteRepository<UserAggregate>` + DI token (Symbol); `domain/repositories/read/user-read.repository.ts` — interface extends `IBaseReadRepository<UserViewModel>` + DI token, with an added `findByEmail(email): Promise<UserViewModel | null>` (needed for the uniqueness check and login lookup)

## 3. Application Layer

- [ ] 3.1 `application/services/write/assert-user-not-exists.service.ts` — throws `UserAlreadyExistsException` when email is taken (used by register)
- [ ] 3.2 `application/services/read/assert-user-exists.service.ts` — throws `UserNotFoundException` when not found (used by get-current-user)
- [ ] 3.3 `application/commands/register-user/register-user.command.ts` (+ `RegisterUserCommandInput`) and `register-user.handler.ts`: validates password strength via `PlainPasswordValueObject`, checks uniqueness via 3.1, hashes via `IPasswordHasher`, builds + persists the aggregate via `UserBuilder`/write repository, calls `register()`, logs on completion. Unit spec with `jest.Mocked` collaborators covers: happy path, duplicate email, weak password.
- [ ] 3.4 `application/commands/login/login.command.ts` (+ `LoginCommandInput`) and `login.handler.ts`: looks up user by email via read repository, verifies password via `IPasswordHasher` (constant-time path even when the email doesn't exist — verify against a dummy hash), issues a token via `ITokenIssuer` on success, throws `InvalidCredentialsException` otherwise. Unit spec covers: happy path, wrong password, unknown email (same error/shape as wrong password).
- [ ] 3.5 `application/queries/get-current-user/get-current-user.query.ts` (+ `GetCurrentUserQueryInput`) and `get-current-user.handler.ts`: resolves a `UserViewModel` by id via 3.2 + read repository. Unit spec covers found/not-found.

## 4. Infrastructure Layer

- [ ] 4.1 `infrastructure/persistence/typeorm/entities/user.entity.ts` — `UserEntity` (`id` uuid PK, `email` unique, `password_hash`, `name`, `role`, template's standard audit columns)
- [ ] 4.2 `infrastructure/persistence/typeorm/mappers/user-typeorm.mapper.ts` — entity ↔ aggregate/view-model, with spec
- [ ] 4.3 `infrastructure/persistence/typeorm/repositories/user-typeorm-write.repository.ts` and `user-typeorm-read.repository.ts` (implements `findByEmail`) — implements the domain interfaces from 2.12
- [ ] 4.4 `infrastructure/services/bcrypt-password-hasher.service.ts` — implements `IPasswordHasher` with `bcrypt` (cost factor 12), with spec
- [ ] 4.5 `infrastructure/services/jwt-token-issuer.service.ts` — implements `ITokenIssuer` wrapping `@nestjs/jwt`'s `JwtService`, with spec
- [ ] 4.6 `infrastructure/strategies/jwt.strategy.ts` — passport-jwt `Strategy`, validates signature/expiry, returns `{ id, email, role }` from the payload (no DB round-trip)
- [ ] 4.7 `infrastructure/guards/jwt-auth.guard.ts` — `JwtAuthGuard extends AuthGuard('jwt')`, reusable by future contexts
- [ ] 4.8 `infrastructure/decorators/current-user.decorator.ts` — param decorator reading the authenticated user off the request (populated by `JwtAuthGuard`)
- [ ] 4.9 TypeORM migration: create `users` table (unique index on `email`); write the down-migration (drops table)

## 5. Transport Layer

- [ ] 5.1 GraphQL: `transport/graphql/objects/user.object.ts` (no password hash field), `transport/graphql/dtos/register-user.input.ts`, `transport/graphql/dtos/login.input.ts`, `transport/graphql/mappers/user.mapper.ts`, `transport/graphql/enums/user-registered-enums.graphql.ts` (registers `UserRole` for GraphQL)
- [ ] 5.2 `transport/graphql/resolvers/user.resolver.ts` — `registerUser` mutation, `login` mutation, `me` query (guarded by `JwtAuthGuard` + `@CurrentUser()`); dispatches via `CommandBus`/`QueryBus` only
- [ ] 5.3 REST: `transport/rest/dtos/register-user.dto.ts`, `transport/rest/dtos/login.dto.ts`, `transport/rest/auth.controller.ts` — `POST /auth/register`, `POST /auth/login`, `GET /auth/me` (guarded)
- [ ] 5.4 Transport entry points log at entry with relevant id/input, per `openspec/config.yaml` logging rule

## 6. Wiring & Docs

- [ ] 6.1 `identity.module.ts` — group providers into `COMMAND_HANDLERS`, `QUERY_HANDLERS`, `APPLICATION_SERVICES`, `DOMAIN_BUILDERS`, `INFRASTRUCTURE_REPOSITORIES`, `INFRASTRUCTURE_MAPPERS`, `INFRASTRUCTURE_ENTITIES`, `TRANSPORT_PROVIDERS`; import `CqrsModule`, `JwtModule.registerAsync(...)`, `PassportModule`; use `useClass` (not `useExisting`) for repository DI tokens
- [ ] 6.2 Register `IdentityModule` in `CONTEXT_MODULES` (`src/contexts/contexts.module.ts`)
- [ ] 6.3 Write `src/contexts/identity/README.md` documenting the context's public commands/queries/events (first one in the repo — this becomes the reference example the architecture skill points to)

## 7. Integration & E2E Tests

- [ ] 7.1 `test/helpers/integration-bootstrap.ts` — slim bootstrap for bounded-context integration tests (first one in the repo)
- [ ] 7.2 `test/integration/identity/user-write.repository.integration-spec.ts` and `user-read.repository.integration-spec.ts` against real Postgres (persist, findByEmail, uniqueness constraint)
- [ ] 7.3 `test/helpers/app-bootstrap.ts` — full `AppModule` bootstrap for E2E (first one in the repo, if it doesn't already exist)
- [ ] 7.4 `test/identity.e2e-spec.ts` covering the spec scenarios end-to-end: register success, duplicate email, weak password, invalid role; login success, wrong password, unknown email; `me` with valid/missing/expired token — both GraphQL and REST surfaces

## 8. Verification

- [ ] 8.1 `pnpm lint` and `tsc --noEmit` pass
- [ ] 8.2 `pnpm test`, `pnpm test:integration`, `pnpm test:e2e` all pass; `pnpm test:cov` meets the 80% threshold
- [ ] 8.3 Manually verify via REST/GraphQL playground: register → login → call `me` with the returned token
