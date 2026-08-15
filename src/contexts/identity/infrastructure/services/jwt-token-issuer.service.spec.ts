import { JwtService } from '@nestjs/jwt';

import { JwtTokenIssuerService } from './jwt-token-issuer.service';

describe('JwtTokenIssuerService', () => {
  let jwtService: jest.Mocked<JwtService>;
  let service: JwtTokenIssuerService;

  beforeEach(() => {
    jwtService = {
      sign: jest.fn(),
      verify: jest.fn(),
    } as unknown as jest.Mocked<JwtService>;
    service = new JwtTokenIssuerService(jwtService);
  });

  it('sign() delegates to JwtService.sign with the payload', () => {
    jwtService.sign.mockReturnValue('signed.jwt.token');

    const token = service.sign({ sub: 'user-id', role: 'CUSTOMER' });

    expect(jwtService.sign).toHaveBeenCalledWith({
      sub: 'user-id',
      role: 'CUSTOMER',
    });
    expect(token).toBe('signed.jwt.token');
  });

  it('verify() delegates to JwtService.verify and returns the payload', () => {
    jwtService.verify.mockReturnValue({ sub: 'user-id', role: 'CUSTOMER' });

    const payload = service.verify('signed.jwt.token');

    expect(jwtService.verify).toHaveBeenCalledWith('signed.jwt.token');
    expect(payload).toEqual({ sub: 'user-id', role: 'CUSTOMER' });
  });
});
