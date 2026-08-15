import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';

import { ITokenPayload } from '../../domain/interfaces/token-payload.interface';

/**
 * Exported separately from the decorator so it can be unit-tested directly —
 * `createParamDecorator` factories aren't callable outside a request pipeline.
 */
export function extractCurrentUser(
  _data: unknown,
  context: ExecutionContext,
): ITokenPayload {
  const request =
    context.getType<'graphql'>() === 'graphql'
      ? GqlExecutionContext.create(context).getContext().req
      : context.switchToHttp().getRequest();
  return request.user as ITokenPayload;
}

export const CurrentUser = createParamDecorator(extractCurrentUser);
