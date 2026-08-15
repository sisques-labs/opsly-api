import { Inject, Logger } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';

import { InvalidCredentialsException } from '../../../domain/exceptions/invalid-credentials.exception';
import {
  IPasswordHasher,
  PASSWORD_HASHER,
} from '../../../domain/interfaces/password-hasher.interface';
import {
  ITokenIssuer,
  TOKEN_ISSUER,
} from '../../../domain/interfaces/token-issuer.interface';
import {
  IUserWriteRepository,
  USER_WRITE_REPOSITORY,
} from '../../../domain/repositories/write/user-write.repository';
import { LoginCommand } from './login.command';

/**
 * A valid-format bcrypt hash of a fixed dummy password. Verified against
 * when no user matches the email, so failure latency doesn't differ between
 * "wrong password" and "unknown email" (timing-safe login).
 */
const DUMMY_PASSWORD_HASH =
  '$2b$12$ufOHnhCkxUnoatDKJMXVI.fK9kgIop6RR.ftsIHq1t22OKzc8QxXm';

@CommandHandler(LoginCommand)
export class LoginHandler implements ICommandHandler<LoginCommand, string> {
  private readonly logger = new Logger(LoginHandler.name);

  constructor(
    @Inject(USER_WRITE_REPOSITORY)
    private readonly userWriteRepository: IUserWriteRepository,
    @Inject(PASSWORD_HASHER)
    private readonly passwordHasher: IPasswordHasher,
    @Inject(TOKEN_ISSUER)
    private readonly tokenIssuer: ITokenIssuer,
  ) {}

  async execute(command: LoginCommand): Promise<string> {
    const user = await this.userWriteRepository.findByEmail(
      command.email.value,
    );

    const isValid = await this.passwordHasher.verify(
      command.password.value,
      user?.passwordHash.value ?? DUMMY_PASSWORD_HASH,
    );

    if (!user || !isValid) {
      throw new InvalidCredentialsException();
    }

    const token = this.tokenIssuer.sign({
      sub: user.id.value,
      role: user.role.value,
    });

    this.logger.log(`User logged in: ${user.id.value}`);

    return token;
  }
}
