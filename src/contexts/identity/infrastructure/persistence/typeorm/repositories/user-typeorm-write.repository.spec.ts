import { Criteria } from '@sisques-labs/nestjs-kit';
import { Repository } from 'typeorm';

import { UserAggregate } from '../../../../domain/aggregates/user.aggregate';
import { UserRole } from '../../../../domain/enums/user-role.enum';
import { UserEntity } from '../entities/user.entity';
import { UserTypeOrmWriteRepository } from './user-typeorm-write.repository';

function buildEntity(): UserEntity {
  const entity = new UserEntity();
  entity.id = '3fa85f64-5717-4562-b3fc-2c963f66afa6';
  entity.email = 'jane@example.com';
  entity.name = 'Jane Doe';
  entity.role = UserRole.CUSTOMER;
  entity.passwordHash = 'hashed-value';
  entity.createdAt = new Date();
  entity.updatedAt = new Date();
  return entity;
}

describe('UserTypeOrmWriteRepository', () => {
  let repository: jest.Mocked<Repository<UserEntity>>;
  let sut: UserTypeOrmWriteRepository;

  beforeEach(() => {
    repository = {
      findOne: jest.fn(),
      save: jest.fn(),
      softDelete: jest.fn(),
      createQueryBuilder: jest.fn(),
    } as unknown as jest.Mocked<Repository<UserEntity>>;
    sut = new UserTypeOrmWriteRepository(repository);
  });

  it('findById returns the mapped aggregate when found', async () => {
    repository.findOne.mockResolvedValue(buildEntity());

    const result = await sut.findById('3fa85f64-5717-4562-b3fc-2c963f66afa6');

    expect(result).toBeInstanceOf(UserAggregate);
    expect(repository.findOne).toHaveBeenCalledWith({
      where: { id: '3fa85f64-5717-4562-b3fc-2c963f66afa6' },
    });
  });

  it('findById returns null when not found', async () => {
    repository.findOne.mockResolvedValue(null);

    await expect(sut.findById('missing')).resolves.toBeNull();
  });

  it('findByEmail returns the mapped aggregate when found', async () => {
    repository.findOne.mockResolvedValue(buildEntity());

    const result = await sut.findByEmail('jane@example.com');

    expect(result).toBeInstanceOf(UserAggregate);
    expect(repository.findOne).toHaveBeenCalledWith({
      where: { email: 'jane@example.com' },
    });
  });

  it('save persists the mapped entity and returns the mapped aggregate', async () => {
    repository.save.mockResolvedValue(buildEntity());
    const aggregate = new UserAggregate(buildEntity() as never);

    const result = await sut.save(aggregate);

    expect(repository.save).toHaveBeenCalledTimes(1);
    expect(result).toBeInstanceOf(UserAggregate);
  });

  it('delete soft-deletes by id', async () => {
    await sut.delete('3fa85f64-5717-4562-b3fc-2c963f66afa6');

    expect(repository.softDelete).toHaveBeenCalledWith(
      '3fa85f64-5717-4562-b3fc-2c963f66afa6',
    );
  });

  it('findByCriteria paginates and maps results', async () => {
    const qb = {
      skip: jest.fn().mockReturnThis(),
      take: jest.fn().mockReturnThis(),
      andWhere: jest.fn().mockReturnThis(),
      orderBy: jest.fn().mockReturnThis(),
      addOrderBy: jest.fn().mockReturnThis(),
      getManyAndCount: jest.fn().mockResolvedValue([[buildEntity()], 1]),
    };
    repository.createQueryBuilder.mockReturnValue(qb as never);

    const result = await sut.findByCriteria(
      new Criteria([], [], { page: 1, perPage: 10 }),
    );

    expect(result.items).toHaveLength(1);
    expect(result.items[0]).toBeInstanceOf(UserAggregate);
    expect(result.total).toBe(1);
  });
});
