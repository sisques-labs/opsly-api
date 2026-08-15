import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

import { ITokenIssuer } from '../../domain/interfaces/token-issuer.interface';
import { ITokenPayload } from '../../domain/interfaces/token-payload.interface';

@Injectable()
export class JwtTokenIssuerService implements ITokenIssuer {
  constructor(private readonly jwtService: JwtService) {}

  sign(payload: ITokenPayload): string {
    return this.jwtService.sign(payload);
  }

  verify(token: string): ITokenPayload {
    return this.jwtService.verify<ITokenPayload>(token);
  }
}
