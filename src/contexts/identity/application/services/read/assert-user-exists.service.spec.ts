import { UserNotFoundException } from '../../../domain/exceptions/user-not-found.exception';
import { IUserReadRepository } from '../../../domain/repositories/read/user-read.repository';
import { UserViewModel } from '../../../domain/view-models/user.view-model';
import { AssertUserExistsService } from './assert-user-exists.service';

describe('AssertUserExistsService', () => {
  let repository: jest.Mocked<IUserReadRepository>;
  let service: AssertUserExistsService;

  beforeEach(() => {
    repository = {
      findById: jest.fn(),
      findByCriteria: jest.fn(),
      save: jest.fn(),
      delete: jest.fn(),
    };
    service = new AssertUserExistsService(repository);
  });

  it('returns the view model when the user exists', async () => {
    const now = new Date();
    const viewModel = new UserViewModel(
      '3fa85f64-5717-4562-b3fc-2c963f66afa6',
      'jane@example.com',
      'Jane Doe',
      'CUSTOMER',
      now,
      now,
    );
    repository.findById.mockResolvedValue(viewModel);

    await expect(
      service.execute('3fa85f64-5717-4562-b3fc-2c963f66afa6'),
    ).resolves.toBe(viewModel);
  });

  it('throws UserNotFoundException when the user does not exist', async () => {
    repository.findById.mockResolvedValue(null);

    await expect(service.execute('missing-id')).rejects.toThrow(
      UserNotFoundException,
    );
  });
});
