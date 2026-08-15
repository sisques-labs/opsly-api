import { IBaseReadRepository } from '@sisques-labs/nestjs-kit';

import { UserViewModel } from '../../view-models/user.view-model';

export const USER_READ_REPOSITORY = Symbol('USER_READ_REPOSITORY');

export type IUserReadRepository = IBaseReadRepository<UserViewModel>;
