import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  BaseDatabaseRepository,
  Criteria,
  PaginatedResult,
} from '@sisques-labs/nestjs-kit';
import { applyCriteriaToQueryBuilder } from '@sisques-labs/nestjs-kit/typeorm';
import { Repository } from 'typeorm';

import { IUserReadRepository } from '../../../../domain/repositories/read/user-read.repository';
import { UserViewModel } from '../../../../domain/view-models/user.view-model';
import { UserEntity } from '../entities/user.entity';
import { UserTypeOrmMapper } from '../mappers/user-typeorm.mapper';

@Injectable()
export class UserTypeOrmReadRepository
  extends BaseDatabaseRepository
  implements IUserReadRepository
{
  private readonly mapper = new UserTypeOrmMapper();

  constructor(
    @InjectRepository(UserEntity)
    private readonly repository: Repository<UserEntity>,
  ) {
    super();
  }

  async findById(id: string): Promise<UserViewModel | null> {
    const entity = await this.repository.findOne({ where: { id } });
    return entity ? this.mapper.toViewModel(entity) : null;
  }

  async findByCriteria(
    criteria: Criteria,
  ): Promise<PaginatedResult<UserViewModel>> {
    const { limit, skip, page } = await this.calculatePagination(criteria);

    const qb = applyCriteriaToQueryBuilder(
      this.repository.createQueryBuilder('user'),
      criteria,
      { alias: 'user' },
    )
      .skip(skip)
      .take(limit);

    const [entities, total] = await qb.getManyAndCount();

    return new PaginatedResult(
      entities.map((entity) => this.mapper.toViewModel(entity)),
      total,
      page,
      limit,
    );
  }

  async save(viewModel: UserViewModel): Promise<void> {
    await this.repository.update(viewModel.id, {
      email: viewModel.email,
      name: viewModel.name,
      role: viewModel.role,
      updatedAt: viewModel.updatedAt,
    });
  }

  async delete(id: string): Promise<void> {
    await this.repository.softDelete(id);
  }
}
