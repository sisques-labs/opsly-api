import { EventBus } from '@nestjs/cqrs';

import { UserAggregate } from '../../../domain/aggregates/user.aggregate';
import { UserRole } from '../../../domain/enums/user-role.enum';
import { UserAlreadyExistsException } from '../../../domain/exceptions/user-already-exists.exception';
import { IPasswordHasher } from '../../../domain/interfaces/password-hasher.interface';
import { IUserWriteRepository } from '../../../domain/repositories/write/user-write.repository';
import { AssertUserNotExistsService } from '../../services/write/assert-user-not-exists.service';
import { RegisterUserCommand } from './register-user.command';
import { RegisterUserHandler } from './register-user.handler';

describe('RegisterUserHandler', () => {
  let eventBus: jest.Mocked<EventBus>;
  let assertUserNotExists: jest.Mocked<AssertUserNotExistsService>;
  let passwordHasher: jest.Mocked<IPasswordHasher>;
  let userWriteRepository: jest.Mocked<IUserWriteRepository>;
  let handler: RegisterUserHandler;

  beforeEach(() => {
    eventBus = { publishAll: jest.fn() } as unknown as jest.Mocked<EventBus>;
    assertUserNotExists = {
      execute: jest.fn(),
    } as unknown as jest.Mocked<AssertUserNotExistsService>;
    passwordHasher = {
      hash: jest.fn(),
      verify: jest.fn(),
    };
    userWriteRepository = {
      findById: jest.fn(),
      findByCriteria: jest.fn(),
      save: jest.fn(),
      delete: jest.fn(),
      findByEmail: jest.fn(),
    };
    handler = new RegisterUserHandler(
      eventBus,
      assertUserNotExists,
      passwordHasher,
      userWriteRepository,
    );
  });

  function buildCommand(): RegisterUserCommand {
    return new RegisterUserCommand({
      email: 'jane@example.com',
      password: 'Str0ng-Pass!',
      name: 'Jane Doe',
      role: UserRole.CUSTOMER,
    });
  }

  it('hashes the password, persists the user, and publishes UserRegisteredEvent', async () => {
    passwordHasher.hash.mockResolvedValue('hashed-value');
    userWriteRepository.save.mockImplementation(
      async (aggregate) => aggregate as UserAggregate,
    );

    const result = await handler.execute(buildCommand());

    expect(assertUserNotExists.execute).toHaveBeenCalledWith(
      'jane@example.com',
    );
    expect(passwordHasher.hash).toHaveBeenCalledWith('Str0ng-Pass!');
    expect(userWriteRepository.save).toHaveBeenCalledTimes(1);
    expect(eventBus.publishAll).toHaveBeenCalledTimes(1);
    expect(result.email).toBe('jane@example.com');
    expect(result.role).toBe(UserRole.CUSTOMER);
    expect(result.passwordHash).toBe('hashed-value');
  });

  it('propagates UserAlreadyExistsException without persisting anything', async () => {
    assertUserNotExists.execute.mockRejectedValue(
      new UserAlreadyExistsException('jane@example.com'),
    );

    await expect(handler.execute(buildCommand())).rejects.toThrow(
      UserAlreadyExistsException,
    );

    expect(passwordHasher.hash).not.toHaveBeenCalled();
    expect(userWriteRepository.save).not.toHaveBeenCalled();
  });
});
