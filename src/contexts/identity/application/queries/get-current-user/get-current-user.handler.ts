import { Logger } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';

import { UserViewModel } from '../../../domain/view-models/user.view-model';
import { AssertUserExistsService } from '../../services/read/assert-user-exists.service';
import { GetCurrentUserQuery } from './get-current-user.query';

@QueryHandler(GetCurrentUserQuery)
export class GetCurrentUserHandler implements IQueryHandler<
  GetCurrentUserQuery,
  UserViewModel
> {
  private readonly logger = new Logger(GetCurrentUserHandler.name);

  constructor(private readonly assertUserExists: AssertUserExistsService) {}

  async execute(query: GetCurrentUserQuery): Promise<UserViewModel> {
    this.logger.log(`Resolving current user: ${query.id.value}`);
    return this.assertUserExists.execute(query.id.value);
  }
}
