import { UserRole } from '../../../domain/enums/user-role.enum';
import { RegisterUserCommand } from './register-user.command';

describe('RegisterUserCommand', () => {
  it('wraps valid input into value objects', () => {
    const command = new RegisterUserCommand({
      email: 'Jane@Example.com',
      password: 'Str0ng-Pass!',
      name: 'Jane Doe',
      role: UserRole.CUSTOMER,
    });

    expect(command.email.value).toBe('jane@example.com');
    expect(command.password.value).toBe('Str0ng-Pass!');
    expect(command.name.value).toBe('Jane Doe');
    expect(command.role.value).toBe(UserRole.CUSTOMER);
  });

  it('rejects a malformed email', () => {
    expect(
      () =>
        new RegisterUserCommand({
          email: 'not-an-email',
          password: 'Str0ng-Pass!',
          name: 'Jane Doe',
          role: UserRole.CUSTOMER,
        }),
    ).toThrow();
  });

  it('rejects a password below the minimum strength policy', () => {
    expect(
      () =>
        new RegisterUserCommand({
          email: 'jane@example.com',
          password: 'short',
          name: 'Jane Doe',
          role: UserRole.CUSTOMER,
        }),
    ).toThrow();
  });

  it('rejects an unsupported role', () => {
    expect(
      () =>
        new RegisterUserCommand({
          email: 'jane@example.com',
          password: 'Str0ng-Pass!',
          name: 'Jane Doe',
          role: 'NOT_A_ROLE',
        }),
    ).toThrow();
  });
});
