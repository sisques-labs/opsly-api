import { BaseTypeOrmMapper } from '@sisques-labs/nestjs-kit/typeorm';

import { UserAggregate } from '../../../../domain/aggregates/user.aggregate';
import { UserViewModel } from '../../../../domain/view-models/user.view-model';
import { UserEntity } from '../entities/user.entity';

export class UserTypeOrmMapper extends BaseTypeOrmMapper<
  UserAggregate,
  UserEntity
> {
  toAggregate(entity: UserEntity): UserAggregate {
    return new UserAggregate({
      id: entity.id,
      email: entity.email,
      name: entity.name,
      role: entity.role,
      passwordHash: entity.passwordHash,
      createdAt: this.normalizeDate(entity.createdAt),
      updatedAt: this.normalizeDate(entity.updatedAt),
    });
  }

  toEntity(aggregate: UserAggregate): UserEntity {
    const entity = new UserEntity();
    entity.id = aggregate.id.value;
    entity.email = aggregate.email.value;
    entity.name = aggregate.name.value;
    entity.role = aggregate.role.value;
    entity.passwordHash = aggregate.passwordHash.value;
    entity.createdAt = aggregate.createdAt.value;
    entity.updatedAt = aggregate.updatedAt.value;
    return entity;
  }

  toViewModel(entity: UserEntity): UserViewModel {
    return new UserViewModel(
      entity.id,
      entity.email,
      entity.name,
      entity.role,
      this.normalizeDate(entity.createdAt),
      this.normalizeDate(entity.updatedAt),
    );
  }
}
