import { UserAggregate } from '../../../../domain/aggregates/user.aggregate';
import { UserRole } from '../../../../domain/enums/user-role.enum';
import { UserEntity } from '../entities/user.entity';
import { UserTypeOrmMapper } from './user-typeorm.mapper';

describe('UserTypeOrmMapper', () => {
  const mapper = new UserTypeOrmMapper();

  function buildEntity(): UserEntity {
    const entity = new UserEntity();
    entity.id = '3fa85f64-5717-4562-b3fc-2c963f66afa6';
    entity.email = 'jane@example.com';
    entity.name = 'Jane Doe';
    entity.role = UserRole.CUSTOMER;
    entity.passwordHash = 'hashed-value';
    entity.createdAt = new Date('2026-01-01T00:00:00.000Z');
    entity.updatedAt = new Date('2026-01-02T00:00:00.000Z');
    return entity;
  }

  it('maps an entity to an aggregate', () => {
    const entity = buildEntity();

    const aggregate = mapper.toAggregate(entity);

    expect(aggregate).toBeInstanceOf(UserAggregate);
    expect(aggregate.email.value).toBe(entity.email);
    expect(aggregate.passwordHash.value).toBe(entity.passwordHash);
  });

  it('maps an aggregate to an entity', () => {
    const aggregate = mapper.toAggregate(buildEntity());

    const entity = mapper.toEntity(aggregate);

    expect(entity).toBeInstanceOf(UserEntity);
    expect(entity.email).toBe('jane@example.com');
    expect(entity.role).toBe(UserRole.CUSTOMER);
  });

  it('round-trips entity -> aggregate -> entity', () => {
    const original = buildEntity();

    const roundTripped = mapper.toEntity(mapper.toAggregate(original));

    expect(roundTripped).toEqual(original);
  });

  it('maps an entity to a view model without exposing the password hash', () => {
    const entity = buildEntity();

    const viewModel = mapper.toViewModel(entity);

    expect(viewModel.id).toBe(entity.id);
    expect(viewModel.email).toBe(entity.email);
    expect(viewModel.name).toBe(entity.name);
    expect(viewModel.role).toBe(entity.role);
    expect(viewModel).not.toHaveProperty('passwordHash');
  });
});
