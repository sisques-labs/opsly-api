import { IBaseWriteRepository } from '@sisques-labs/nestjs-kit';

import { UserAggregate } from '../../aggregates/user.aggregate';

export const USER_WRITE_REPOSITORY = Symbol('USER_WRITE_REPOSITORY');

export interface IUserWriteRepository extends IBaseWriteRepository<UserAggregate> {
  findByEmail(email: string): Promise<UserAggregate | null>;
}
