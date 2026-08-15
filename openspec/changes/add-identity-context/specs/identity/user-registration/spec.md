## Purpose

Lets a prospective user create an Opsly account with an email, password, display name, and role, so they can later authenticate and be referenced by other bounded contexts (e.g. as a business owner or staff member).

## ADDED Requirements

### Requirement: Register a new user
The system SHALL allow a prospective user to register with an email, password, name, and role.

#### Scenario: Successful registration
- **WHEN** a client submits registration with a valid, unused email, a password meeting the minimum strength policy, a non-empty name, and one of the supported roles
- **THEN** the system creates a new user, persists the password only in hashed form, and emits a `UserRegistered` event

#### Scenario: Duplicate email is rejected
- **WHEN** a client submits registration with an email that already belongs to an existing user
- **THEN** the system rejects the request with a conflict error and does not create a new user

#### Scenario: Weak password is rejected
- **WHEN** a client submits registration with a password that does not meet the minimum strength policy (minimum length)
- **THEN** the system rejects the request with a validation error and does not create a new user

#### Scenario: Invalid email format is rejected
- **WHEN** a client submits registration with a malformed email address
- **THEN** the system rejects the request with a validation error and does not create a new user

#### Scenario: Invalid role is rejected
- **WHEN** a client submits registration with a role outside the supported set (`CUSTOMER`, `STAFF`, `BUSINESS_OWNER`, `PLATFORM_ADMIN`)
- **THEN** the system rejects the request with a validation error and does not create a new user

### Requirement: Password is never stored or exposed in plaintext
The system SHALL store passwords only as salted hashes and SHALL NOT return the password or its hash in any response.

#### Scenario: Password excluded from registration response
- **WHEN** a user successfully registers
- **THEN** the response confirming registration does not include the password or password hash
