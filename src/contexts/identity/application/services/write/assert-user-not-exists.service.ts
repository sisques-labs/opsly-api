import { Inject, Injectable } from '@nestjs/common';

import { UserAlreadyExistsException } from '../../../domain/exceptions/user-already-exists.exception';
import {
  IUserWriteRepository,
  USER_WRITE_REPOSITORY,
} from '../../../domain/repositories/write/user-write.repository';

@Injectable()
export class AssertUserNotExistsService {
  constructor(
    @Inject(USER_WRITE_REPOSITORY)
    private readonly userWriteRepository: IUserWriteRepository,
  ) {}

  async execute(email: string): Promise<void> {
    const existing = await this.userWriteRepository.findByEmail(email);
    if (existing) {
      throw new UserAlreadyExistsException(email);
    }
  }
}
