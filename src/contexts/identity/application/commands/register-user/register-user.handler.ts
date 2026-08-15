import { Inject, Logger } from '@nestjs/common';
import { CommandHandler, EventBus, ICommandHandler } from '@nestjs/cqrs';
import { BaseCommandHandler, UuidValueObject } from '@sisques-labs/nestjs-kit';

import { UserAggregate } from '../../../domain/aggregates/user.aggregate';
import { UserBuilder } from '../../../domain/builders/user.builder';
import {
  IPasswordHasher,
  PASSWORD_HASHER,
} from '../../../domain/interfaces/password-hasher.interface';
import { UserPrimitives } from '../../../domain/primitives/user.primitives';
import {
  IUserWriteRepository,
  USER_WRITE_REPOSITORY,
} from '../../../domain/repositories/write/user-write.repository';
import { AssertUserNotExistsService } from '../../services/write/assert-user-not-exists.service';
import { RegisterUserCommand } from './register-user.command';

@CommandHandler(RegisterUserCommand)
export class RegisterUserHandler
  extends BaseCommandHandler<RegisterUserCommand, UserAggregate>
  implements ICommandHandler<RegisterUserCommand, UserPrimitives>
{
  private readonly logger = new Logger(RegisterUserHandler.name);

  constructor(
    eventBus: EventBus,
    private readonly assertUserNotExists: AssertUserNotExistsService,
    @Inject(PASSWORD_HASHER)
    private readonly passwordHasher: IPasswordHasher,
    @Inject(USER_WRITE_REPOSITORY)
    private readonly userWriteRepository: IUserWriteRepository,
  ) {
    super(eventBus);
  }

  async execute(command: RegisterUserCommand): Promise<UserPrimitives> {
    await this.assertUserNotExists.execute(command.email.value);

    const passwordHash = await this.passwordHasher.hash(command.password.value);
    const now = new Date();

    const aggregate = new UserBuilder()
      .withId(UuidValueObject.generate().value)
      .withCreatedAt(now)
      .withUpdatedAt(now)
      .withEmail(command.email.value)
      .withName(command.name.value)
      .withRole(command.role.value)
      .withPasswordHash(passwordHash)
      .build();

    aggregate.register();

    const saved = await this.userWriteRepository.save(aggregate);
    await this.publishEvents(saved);

    this.logger.log(`User registered: ${saved.id.value}`);

    return saved.toPrimitives();
  }
}
