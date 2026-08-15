import { BcryptPasswordHasherService } from './bcrypt-password-hasher.service';

describe('BcryptPasswordHasherService', () => {
  const service = new BcryptPasswordHasherService();

  it('hashes a password into a different, non-empty string', async () => {
    const hash = await service.hash('Str0ng-Pass!');

    expect(hash).not.toBe('Str0ng-Pass!');
    expect(hash.length).toBeGreaterThan(0);
  });

  it('produces a hash that verifies against the original password', async () => {
    const hash = await service.hash('Str0ng-Pass!');

    await expect(service.verify('Str0ng-Pass!', hash)).resolves.toBe(true);
  });

  it('rejects verification against the wrong password', async () => {
    const hash = await service.hash('Str0ng-Pass!');

    await expect(service.verify('wrong-password', hash)).resolves.toBe(false);
  });

  it('produces different hashes for the same password (random salt)', async () => {
    const [first, second] = await Promise.all([
      service.hash('Str0ng-Pass!'),
      service.hash('Str0ng-Pass!'),
    ]);

    expect(first).not.toBe(second);
  });
});
