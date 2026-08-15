## Purpose

Lets a registered user prove their identity with email/password and obtain a token that downstream requests use to identify "who is calling", so any bounded context can authorize actions per role.

## ADDED Requirements

### Requirement: Login with email and password
The system SHALL allow a registered user to authenticate with their email and password and, on success, SHALL issue a signed JWT access token.

#### Scenario: Successful login
- **WHEN** a client submits login with an email and password matching an existing user's stored credentials
- **THEN** the system returns a signed JWT access token containing the user's id and role, with an expiration

#### Scenario: Wrong password is rejected
- **WHEN** a client submits login with an email that exists but a password that does not match the stored hash
- **THEN** the system rejects the request with an authentication error and does not issue a token

#### Scenario: Unknown email is rejected
- **WHEN** a client submits login with an email that has no matching user
- **THEN** the system rejects the request with an authentication error and does not issue a token, without revealing whether the email exists

### Requirement: Resolve the current authenticated user
The system SHALL allow a request carrying a valid JWT access token to resolve the identity (id, email, name, role) of the authenticated user.

#### Scenario: Valid token resolves current user
- **WHEN** a client sends a request with a valid, non-expired JWT access token
- **THEN** the system returns the authenticated user's id, email, name, and role

#### Scenario: Missing or invalid token is rejected
- **WHEN** a client sends a request with no token, a malformed token, or a token with an invalid signature
- **THEN** the system rejects the request with an authentication error

#### Scenario: Expired token is rejected
- **WHEN** a client sends a request with a JWT access token past its expiration
- **THEN** the system rejects the request with an authentication error
