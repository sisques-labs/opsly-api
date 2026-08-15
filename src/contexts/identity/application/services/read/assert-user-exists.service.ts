import { Inject, Injectable } from '@nestjs/common';

import { UserNotFoundException } from '../../../domain/exceptions/user-not-found.exception';
import {
  IUserReadRepository,
  USER_READ_REPOSITORY,
} from '../../../domain/repositories/read/user-read.repository';
import { UserViewModel } from '../../../domain/view-models/user.view-model';

@Injectable()
export class AssertUserExistsService {
  constructor(
    @Inject(USER_READ_REPOSITORY)
    private readonly userReadRepository: IUserReadRepository,
  ) {}

  async execute(id: string): Promise<UserViewModel> {
    const user = await this.userReadRepository.findById(id);
    if (!user) {
      throw new UserNotFoundException(id);
    }
    return user;
  }
}
