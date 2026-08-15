import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  BaseDatabaseRepository,
  Criteria,
  PaginatedResult,
} from '@sisques-labs/nestjs-kit';
import { applyCriteriaToQueryBuilder } from '@sisques-labs/nestjs-kit/typeorm';
import { Repository } from 'typeorm';

import { UserAggregate } from '../../../../domain/aggregates/user.aggregate';
import { IUserWriteRepository } from '../../../../domain/repositories/write/user-write.repository';
import { UserEntity } from '../entities/user.entity';
import { UserTypeOrmMapper } from '../mappers/user-typeorm.mapper';

@Injectable()
export class UserTypeOrmWriteRepository
  extends BaseDatabaseRepository
  implements IUserWriteRepository
{
  private readonly mapper = new UserTypeOrmMapper();

  constructor(
    @InjectRepository(UserEntity)
    private readonly repository: Repository<UserEntity>,
  ) {
    super();
  }

  async findById(id: string): Promise<UserAggregate | null> {
    const entity = await this.repository.findOne({ where: { id } });
    return entity ? this.mapper.toAggregate(entity) : null;
  }

  async findByEmail(email: string): Promise<UserAggregate | null> {
    const entity = await this.repository.findOne({ where: { email } });
    return entity ? this.mapper.toAggregate(entity) : null;
  }

  async findByCriteria(
    criteria: Criteria,
  ): Promise<PaginatedResult<UserAggregate>> {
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
      entities.map((entity) => this.mapper.toAggregate(entity)),
      total,
      page,
      limit,
    );
  }

  async save(aggregate: UserAggregate): Promise<UserAggregate> {
    const saved = await this.repository.save(this.mapper.toEntity(aggregate));
    return this.mapper.toAggregate(saved);
  }

  async delete(id: string): Promise<void> {
    await this.repository.softDelete(id);
  }
}
