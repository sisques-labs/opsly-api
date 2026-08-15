import { UserRegisteredEvent } from '../events/user-registered/user-registered.event';
import { UserPrimitives } from '../primitives/user.primitives';
import { UserRole } from '../enums/user-role.enum';
import { UserAggregate } from './user.aggregate';

function buildPrimitives(
  overrides: Partial<UserPrimitives> = {},
): UserPrimitives {
  const now = new Date();
  return {
    id: '3fa85f64-5717-4562-b3fc-2c963f66afa6',
    email: 'jane@example.com',
    name: 'Jane Doe',
    role: UserRole.CUSTOMER,
    passwordHash: 'hashed-value',
    createdAt: now,
    updatedAt: now,
    ...overrides,
  };
}

describe('UserAggregate', () => {
  it('hydrates from primitives without emitting any event', () => {
    const aggregate = new UserAggregate(buildPrimitives());

    expect(aggregate.getUncommittedEvents()).toHaveLength(0);
  });

  it('exposes the hydrated fields', () => {
    const primitives = buildPrimitives();
    const aggregate = new UserAggregate(primitives);

    expect(aggregate.id.value).toBe(primitives.id);
    expect(aggregate.email.value).toBe(primitives.email);
    expect(aggregate.name.value).toBe(primitives.name);
    expect(aggregate.role.value).toBe(primitives.role);
    expect(aggregate.passwordHash.value).toBe(primitives.passwordHash);
  });

  describe('register()', () => {
    it('emits a UserRegisteredEvent with the aggregate data', () => {
      const primitives = buildPrimitives();
      const aggregate = new UserAggregate(primitives);

      aggregate.register();

      const events = aggregate.getUncommittedEvents();
      expect(events).toHaveLength(1);
      expect(events[0]).toBeInstanceOf(UserRegisteredEvent);
      const event = events[0] as UserRegisteredEvent;
      expect(event.data).toMatchObject({
        id: primitives.id,
        email: primitives.email,
        name: primitives.name,
        role: primitives.role,
      });
    });
  });

  it('round-trips through toPrimitives()', () => {
    const primitives = buildPrimitives();
    const aggregate = new UserAggregate(primitives);

    expect(aggregate.toPrimitives()).toEqual(primitives);
  });
});
