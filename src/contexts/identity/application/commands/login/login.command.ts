import { EmailValueObject, StringValueObject } from '@sisques-labs/nestjs-kit';

export interface LoginCommandInput {
  email: string;
  password: string;
}

export class LoginCommand {
  readonly email: EmailValueObject;
  readonly password: StringValueObject;

  constructor(input: LoginCommandInput) {
    this.email = new EmailValueObject(input.email);
    this.password = new StringValueObject(input.password, {
      allowEmpty: false,
    });
  }
}
