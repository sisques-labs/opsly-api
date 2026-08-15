import { UserViewModel } from '../../../domain/view-models/user.view-model';
import { UserNotFoundException } from '../../../domain/exceptions/user-not-found.exception';
import { AssertUserExistsService } from '../../services/read/assert-user-exists.service';
import { GetCurrentUserQuery } from './get-current-user.query';
import { GetCurrentUserHandler } from './get-current-user.handler';

describe('GetCurrentUserHandler', () => {
  let assertUserExists: jest.Mocked<AssertUserExistsService>;
  let handler: GetCurrentUserHandler;

  beforeEach(() => {
    assertUserExists = {
      execute: jest.fn(),
    } as unknown as jest.Mocked<AssertUserExistsService>;
    handler = new GetCurrentUserHandler(assertUserExists);
  });

  it('returns the view model resolved by AssertUserExistsService', async () => {
    const now = new Date();
    const viewModel = new UserViewModel(
      '3fa85f64-5717-4562-b3fc-2c963f66afa6',
      'jane@example.com',
      'Jane Doe',
      'CUSTOMER',
      now,
      now,
    );
    assertUserExists.execute.mockResolvedValue(viewModel);

    const result = await handler.execute(
      new GetCurrentUserQuery({ id: '3fa85f64-5717-4562-b3fc-2c963f66afa6' }),
    );

    expect(assertUserExists.execute).toHaveBeenCalledWith(
      '3fa85f64-5717-4562-b3fc-2c963f66afa6',
    );
    expect(result).toBe(viewModel);
  });

  it('propagates UserNotFoundException', async () => {
    assertUserExists.execute.mockRejectedValue(
      new UserNotFoundException('missing-id'),
    );

    await expect(
      handler.execute(
        new GetCurrentUserQuery({ id: '3fa85f64-5717-4562-b3fc-2c963f66afa6' }),
      ),
    ).rejects.toThrow(UserNotFoundException);
  });
});
