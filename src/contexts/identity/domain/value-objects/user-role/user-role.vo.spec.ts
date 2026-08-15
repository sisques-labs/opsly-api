import { UserRole } from '../../enums/user-role.enum';
import { UserRoleValueObject } from './user-role.vo';

describe('UserRoleValueObject', () => {
  it('accepts each supported role', () => {
    for (const role of Object.values(UserRole)) {
      expect(new UserRoleValueObject(role).value).toBe(role);
    }
  });

  it('rejects a role outside the supported set', () => {
    expect(() => new UserRoleValueObject('NOT_A_ROLE')).toThrow();
  });

  it('rejects an empty role', () => {
    expect(() => new UserRoleValueObject('')).toThrow();
  });
});
