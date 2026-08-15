import { ITokenPayload } from './token-payload.interface';

export const TOKEN_ISSUER = Symbol('TOKEN_ISSUER');

export interface ITokenIssuer {
  sign(payload: ITokenPayload): string;
  verify(token: string): ITokenPayload;
}
