import {
  EmailValueObject,
  PasswordValueObject,
} from '@sisques-labs/nestjs-kit';

import { UserNameValueObject } from '../../../domain/value-objects/user-name/user-name.vo';
import { UserRoleValueObject } from '../../../domain/value-objects/user-role/user-role.vo';

export interface RegisterUserCommandInput {
  email: string;
  password: string;
  name: string;
  role: string;
}

export class RegisterUserCommand {
  readonly email: EmailValueObject;
  readonly password: PasswordValueObject;
  readonly name: UserNameValueObject;
  readonly role: UserRoleValueObject;

  constructor(input: RegisterUserCommandInput) {
    this.email = new EmailValueObject(input.email);
    this.password = new PasswordValueObject(input.password);
    this.name = new UserNameValueObject(input.name);
    this.role = new UserRoleValueObject(input.role);
  }
}
