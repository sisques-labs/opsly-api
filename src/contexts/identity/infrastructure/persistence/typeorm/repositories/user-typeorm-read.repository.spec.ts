import { Criteria } from '@sisques-labs/nestjs-kit';
import { Repository } from 'typeorm';

import { UserRole } from '../../../../domain/enums/user-role.enum';
import { UserViewModel } from '../../../../domain/view-models/user.view-model';
import { UserEntity } from '../entities/user.entity';
import { UserTypeOrmReadRepository } from './user-typeorm-read.repository';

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

describe('UserTypeOrmReadRepository', () => {
  let repository: jest.Mocked<Repository<UserEntity>>;
  let sut: UserTypeOrmReadRepository;

  beforeEach(() => {
    repository = {
      findOne: jest.fn(),
      update: jest.fn(),
      softDelete: jest.fn(),
      createQueryBuilder: jest.fn(),
    } as unknown as jest.Mocked<Repository<UserEntity>>;
    sut = new UserTypeOrmReadRepository(repository);
  });

  it('findById returns a view model without the password hash', async () => {
    repository.findOne.mockResolvedValue(buildEntity());

    const result = await sut.findById('3fa85f64-5717-4562-b3fc-2c963f66afa6');

    expect(result).toBeInstanceOf(UserViewModel);
    expect(result).not.toHaveProperty('passwordHash');
  });

  it('findById returns null when not found', async () => {
    repository.findOne.mockResolvedValue(null);

    await expect(sut.findById('missing')).resolves.toBeNull();
  });

  it('save updates the projection row', async () => {
    const now = new Date();
    const viewModel = new UserViewModel(
      '3fa85f64-5717-4562-b3fc-2c963f66afa6',
      'jane@example.com',
      'Jane Doe',
      UserRole.CUSTOMER,
      now,
      now,
    );

    await sut.save(viewModel);

    expect(repository.update).toHaveBeenCalledWith(
      '3fa85f64-5717-4562-b3fc-2c963f66afa6',
      expect.objectContaining({ email: 'jane@example.com' }),
    );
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
    expect(result.items[0]).toBeInstanceOf(UserViewModel);
  });
});
