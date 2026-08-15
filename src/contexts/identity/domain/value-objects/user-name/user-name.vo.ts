import { StringValueObject } from '@sisques-labs/nestjs-kit';

export class UserNameValueObject extends StringValueObject {
  constructor(value: string) {
    super(value, {
      minLength: 1,
      maxLength: 120,
      trim: true,
      allowEmpty: false,
    });
  }
}
