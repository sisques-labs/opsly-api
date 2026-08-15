import {
  EmailValueObject,
  StringValueObject,
  UuidValueObject,
} from '@sisques-labs/nestjs-kit';

import { UserNameValueObject } from '../value-objects/user-name/user-name.vo';
import { UserRoleValueObject } from '../value-objects/user-role/user-role.vo';

export interface IUser {
  id: UuidValueObject;
  email: EmailValueObject;
  name: UserNameValueObject;
  role: UserRoleValueObject;
  passwordHash: StringValueObject;
}
