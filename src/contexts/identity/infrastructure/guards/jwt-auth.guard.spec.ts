import { ExecutionContext } from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';

import { JwtAuthGuard } from './jwt-auth.guard';

describe('JwtAuthGuard', () => {
  const guard = new JwtAuthGuard();

  it('resolves the request from switchToHttp() for REST', () => {
    const httpRequest = { headers: {} };
    const context = {
      getType: () => 'http',
      switchToHttp: () => ({ getRequest: () => httpRequest }),
    } as unknown as ExecutionContext;

    expect(guard.getRequest(context)).toBe(httpRequest);
  });

  it('resolves the request from the GraphQL context for GraphQL', () => {
    const gqlRequest = { headers: {} };
    const context = {
      getType: () => 'graphql',
    } as unknown as ExecutionContext;
    jest.spyOn(GqlExecutionContext, 'create').mockReturnValue({
      getContext: () => ({ req: gqlRequest }),
    } as unknown as GqlExecutionContext);

    expect(guard.getRequest(context)).toBe(gqlRequest);

    jest.restoreAllMocks();
  });
});
