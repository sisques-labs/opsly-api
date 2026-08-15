import { ConfigService } from '@nestjs/config';

import { JwtStrategy } from './jwt.strategy';

describe('JwtStrategy', () => {
  it('reads the JWT secret from config on construction', () => {
    const configService = {
      getOrThrow: jest
        .fn()
        .mockReturnValue('a-secret-at-least-32-chars-long-x'),
    } as unknown as ConfigService;

    expect(() => new JwtStrategy(configService)).not.toThrow();
    expect(configService.getOrThrow).toHaveBeenCalledWith('jwt.secret');
  });

  describe('validate()', () => {
    it('returns the sub and role from the verified payload', () => {
      const configService = {
        getOrThrow: jest
          .fn()
          .mockReturnValue('a-secret-at-least-32-chars-long-x'),
      } as unknown as ConfigService;
      const strategy = new JwtStrategy(configService);

      const result = strategy.validate({ sub: 'user-id', role: 'CUSTOMER' });

      expect(result).toEqual({ sub: 'user-id', role: 'CUSTOMER' });
    });
  });
});
