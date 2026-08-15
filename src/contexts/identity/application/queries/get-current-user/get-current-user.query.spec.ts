import { GetCurrentUserQuery } from './get-current-user.query';

describe('GetCurrentUserQuery', () => {
  it('wraps a valid id into a UuidValueObject', () => {
    const query = new GetCurrentUserQuery({
      id: '3fa85f64-5717-4562-b3fc-2c963f66afa6',
    });

    expect(query.id.value).toBe('3fa85f64-5717-4562-b3fc-2c963f66afa6');
  });

  it('rejects a malformed id', () => {
    expect(() => new GetCurrentUserQuery({ id: 'not-a-uuid' })).toThrow();
  });
});
