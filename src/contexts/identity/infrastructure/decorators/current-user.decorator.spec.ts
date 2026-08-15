import { ExecutionContext } from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';

import { extractCurrentUser } from './current-user.decorator';

describe('extractCurrentUser', () => {
  it('reads req.user from switchToHttp() for REST', () => {
    const user = { sub: 'user-id', role: 'CUSTOMER' };
    const context = {
      getType: () => 'http',
      switchToHttp: () => ({ getRequest: () => ({ user }) }),
    } as unknown as ExecutionContext;

    expect(extractCurrentUser(undefined, context)).toBe(user);
  });

  it('reads req.user from the GraphQL context for GraphQL', () => {
    const user = { sub: 'user-id', role: 'CUSTOMER' };
    const context = {
      getType: () => 'graphql',
    } as unknown as ExecutionContext;
    jest.spyOn(GqlExecutionContext, 'create').mockReturnValue({
      getContext: () => ({ req: { user } }),
    } as unknown as GqlExecutionContext);

    expect(extractCurrentUser(undefined, context)).toBe(user);

    jest.restoreAllMocks();
  });
});
