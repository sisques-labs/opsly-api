import { EnumValueObject } from '@sisques-labs/nestjs-kit';

import { UserRole } from '../../enums/user-role.enum';

export class UserRoleValueObject extends EnumValueObject<typeof UserRole> {
  protected get enumObject(): typeof UserRole {
    return UserRole;
  }
}
