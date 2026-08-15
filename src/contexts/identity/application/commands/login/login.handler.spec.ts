import { UserAggregate } from '../../../domain/aggregates/user.aggregate';
import { UserRole } from '../../../domain/enums/user-role.enum';
import { InvalidCredentialsException } from '../../../domain/exceptions/invalid-credentials.exception';
import { IPasswordHasher } from '../../../domain/interfaces/password-hasher.interface';
import { ITokenIssuer } from '../../../domain/interfaces/token-issuer.interface';
import { IUserWriteRepository } from '../../../domain/repositories/write/user-write.repository';
import { LoginCommand } from './login.command';
import { LoginHandler } from './login.handler';

function buildUser(): UserAggregate {
  const now = new Date();
  return new UserAggregate({
    id: '3fa85f64-5717-4562-b3fc-2c963f66afa6',
    email: 'jane@example.com',
    name: 'Jane Doe',
    role: UserRole.CUSTOMER,
    passwordHash: 'stored-hash',
    createdAt: now,
    updatedAt: now,
  });
}

describe('LoginHandler', () => {
  let userWriteRepository: jest.Mocked<IUserWriteRepository>;
  let passwordHasher: jest.Mocked<IPasswordHasher>;
  let tokenIssuer: jest.Mocked<ITokenIssuer>;
  let handler: LoginHandler;

  beforeEach(() => {
    userWriteRepository = {
      findById: jest.fn(),
      findByCriteria: jest.fn(),
      save: jest.fn(),
      delete: jest.fn(),
      findByEmail: jest.fn(),
    };
    passwordHasher = { hash: jest.fn(), verify: jest.fn() };
    tokenIssuer = { sign: jest.fn(), verify: jest.fn() };
    handler = new LoginHandler(
      userWriteRepository,
      passwordHasher,
      tokenIssuer,
    );
  });

  function buildCommand(password = 'correct-password'): LoginCommand {
    return new LoginCommand({ email: 'jane@example.com', password });
  }

  it('returns a signed token on matching credentials', async () => {
    const user = buildUser();
    userWriteRepository.findByEmail.mockResolvedValue(user);
    passwordHasher.verify.mockResolvedValue(true);
    tokenIssuer.sign.mockReturnValue('signed.jwt.token');

    const token = await handler.execute(buildCommand());

    expect(passwordHasher.verify).toHaveBeenCalledWith(
      'correct-password',
      'stored-hash',
    );
    expect(tokenIssuer.sign).toHaveBeenCalledWith({
      sub: user.id.value,
      role: user.role.value,
    });
    expect(token).toBe('signed.jwt.token');
  });

  it('rejects with InvalidCredentialsException on wrong password', async () => {
    userWriteRepository.findByEmail.mockResolvedValue(buildUser());
    passwordHasher.verify.mockResolvedValue(false);

    await expect(
      handler.execute(buildCommand('wrong-password')),
    ).rejects.toThrow(InvalidCredentialsException);
    expect(tokenIssuer.sign).not.toHaveBeenCalled();
  });

  it('rejects with InvalidCredentialsException on unknown email, still calling verify (timing-safe)', async () => {
    userWriteRepository.findByEmail.mockResolvedValue(null);
    passwordHasher.verify.mockResolvedValue(false);

    await expect(handler.execute(buildCommand())).rejects.toThrow(
      InvalidCredentialsException,
    );
    expect(passwordHasher.verify).toHaveBeenCalledTimes(1);
    expect(tokenIssuer.sign).not.toHaveBeenCalled();
  });
});
