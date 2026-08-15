import { UserAlreadyExistsException } from '../../../domain/exceptions/user-already-exists.exception';
import { IUserWriteRepository } from '../../../domain/repositories/write/user-write.repository';
import { AssertUserNotExistsService } from './assert-user-not-exists.service';

describe('AssertUserNotExistsService', () => {
  let repository: jest.Mocked<IUserWriteRepository>;
  let service: AssertUserNotExistsService;

  beforeEach(() => {
    repository = {
      findById: jest.fn(),
      findByCriteria: jest.fn(),
      save: jest.fn(),
      delete: jest.fn(),
      findByEmail: jest.fn(),
    };
    service = new AssertUserNotExistsService(repository);
  });

  it('resolves without throwing when no user has that email', async () => {
    repository.findByEmail.mockResolvedValue(null);

    await expect(service.execute('jane@example.com')).resolves.toBeUndefined();
  });

  it('throws UserAlreadyExistsException when the email is taken', async () => {
    repository.findByEmail.mockResolvedValue({} as never);

    await expect(service.execute('jane@example.com')).rejects.toThrow(
      UserAlreadyExistsException,
    );
  });
});
