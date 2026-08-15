import { LoginCommand } from './login.command';

describe('LoginCommand', () => {
  it('wraps valid input into value objects', () => {
    const command = new LoginCommand({
      email: 'Jane@Example.com',
      password: 'whatever-the-user-typed',
    });

    expect(command.email.value).toBe('jane@example.com');
    expect(command.password.value).toBe('whatever-the-user-typed');
  });

  it('rejects a malformed email', () => {
    expect(
      () => new LoginCommand({ email: 'not-an-email', password: 'x' }),
    ).toThrow();
  });

  it('rejects an empty password', () => {
    expect(
      () => new LoginCommand({ email: 'jane@example.com', password: '' }),
    ).toThrow();
  });

  it('does not enforce a strength policy on the login password', () => {
    // A short password must still be allowed to fail as "invalid
    // credentials" (401) at the handler, not as a validation error (400).
    expect(
      () => new LoginCommand({ email: 'jane@example.com', password: 'ab' }),
    ).not.toThrow();
  });
});
