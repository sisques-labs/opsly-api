import {
  BaseAggregate,
  DateValueObject,
  EmailValueObject,
  StringValueObject,
  UuidValueObject,
} from '@sisques-labs/nestjs-kit';

import { UserRegisteredEvent } from '../events/user-registered/user-registered.event';
import { UserPrimitives } from '../primitives/user.primitives';
import { UserNameValueObject } from '../value-objects/user-name/user-name.vo';
import { UserRoleValueObject } from '../value-objects/user-role/user-role.vo';

export class UserAggregate extends BaseAggregate {
  private readonly _id: UuidValueObject;
  private readonly _email: EmailValueObject;
  private readonly _name: UserNameValueObject;
  private readonly _role: UserRoleValueObject;
  private readonly _passwordHash: StringValueObject;

  // Constructor = pure hydration. No this.apply() here.
  constructor(primitives: UserPrimitives) {
    super(
      new DateValueObject(primitives.createdAt),
      new DateValueObject(primitives.updatedAt),
    );
    this._id = new UuidValueObject(primitives.id);
    this._email = new EmailValueObject(primitives.email);
    this._name = new UserNameValueObject(primitives.name);
    this._role = new UserRoleValueObject(primitives.role);
    this._passwordHash = new StringValueObject(primitives.passwordHash, {
      minLength: 1,
      allowEmpty: false,
    });
  }

  get id(): UuidValueObject {
    return this._id;
  }

  get email(): EmailValueObject {
    return this._email;
  }

  get name(): UserNameValueObject {
    return this._name;
  }

  get role(): UserRoleValueObject {
    return this._role;
  }

  get passwordHash(): StringValueObject {
    return this._passwordHash;
  }

  // Factory method — the ONLY place that emits the registered event.
  register(): void {
    this.apply(
      new UserRegisteredEvent({
        id: this._id.value,
        email: this._email.value,
        name: this._name.value,
        role: this._role.value,
        createdAt: this.createdAt.value,
        updatedAt: this.updatedAt.value,
      }),
    );
  }

  toPrimitives(): UserPrimitives {
    return {
      id: this._id.value,
      email: this._email.value,
      name: this._name.value,
      role: this._role.value,
      passwordHash: this._passwordHash.value,
      createdAt: this.createdAt.value,
      updatedAt: this.updatedAt.value,
    };
  }
}
