import { UuidValueObject } from '@sisques-labs/nestjs-kit';

import { UserRole } from '../enums/user-role.enum';
import { UserBuilder } from './user.builder';

function validBuilder(): UserBuilder {
  const now = new Date();
  return new UserBuilder()
    .withId(UuidValueObject.generate().value)
    .withCreatedAt(now)
    .withUpdatedAt(now)
    .withEmail('jane@example.com')
    .withName('Jane Doe')
    .withRole(UserRole.CUSTOMER)
    .withPasswordHash('hashed-value');
}

describe('UserBuilder', () => {
  it('builds a UserAggregate when all required fields are set', () => {
    const aggregate = validBuilder().build();

    expect(aggregate.email.value).toBe('jane@example.com');
    expect(aggregate.role.value).toBe(UserRole.CUSTOMER);
  });

  it('builds a UserViewModel when all required fields are set', () => {
    const viewModel = validBuilder().buildViewModel();

    expect(viewModel.email).toBe('jane@example.com');
    expect(viewModel.name).toBe('Jane Doe');
    expect(viewModel.role).toBe(UserRole.CUSTOMER);
  });

  it.each(['withEmail', 'withName', 'withRole', 'withPasswordHash'] as const)(
    'throws when %s was never called',
    (method) => {
      const now = new Date();
      const incomplete = new UserBuilder()
        .withId(UuidValueObject.generate().value)
        .withCreatedAt(now)
        .withUpdatedAt(now);
      if (method !== 'withEmail') incomplete.withEmail('jane@example.com');
      if (method !== 'withName') incomplete.withName('Jane Doe');
      if (method !== 'withRole') incomplete.withRole(UserRole.CUSTOMER);
      if (method !== 'withPasswordHash')
        incomplete.withPasswordHash('hashed-value');

      expect(() => incomplete.build()).toThrow();
    },
  );

  it('throws when id was never set', () => {
    const now = new Date();
    const builder = new UserBuilder()
      .withCreatedAt(now)
      .withUpdatedAt(now)
      .withEmail('jane@example.com')
      .withName('Jane Doe')
      .withRole(UserRole.CUSTOMER)
      .withPasswordHash('hashed-value');

    expect(() => builder.build()).toThrow();
  });
});
