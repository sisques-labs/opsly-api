import {
  BaseBuilder,
  FieldIsRequiredException,
} from '@sisques-labs/nestjs-kit';

import { UserAggregate } from '../aggregates/user.aggregate';
import { UserPrimitives } from '../primitives/user.primitives';
import { UserViewModel } from '../view-models/user.view-model';

export class UserBuilder extends BaseBuilder<UserAggregate, UserViewModel> {
  private _email?: string;
  private _name?: string;
  private _role?: string;
  private _passwordHash?: string;

  withEmail(email: string): this {
    this._email = email;
    return this;
  }

  withName(name: string): this {
    this._name = name;
    return this;
  }

  withRole(role: string): this {
    this._role = role;
    return this;
  }

  withPasswordHash(passwordHash: string): this {
    this._passwordHash = passwordHash;
    return this;
  }

  validate(): void {
    super.validate();
    if (!this._email) {
      throw new FieldIsRequiredException('email');
    }
    if (!this._name) {
      throw new FieldIsRequiredException('name');
    }
    if (!this._role) {
      throw new FieldIsRequiredException('role');
    }
    if (!this._passwordHash) {
      throw new FieldIsRequiredException('passwordHash');
    }
  }

  private toPrimitives(): UserPrimitives {
    return {
      id: this._id,
      email: this._email!,
      name: this._name!,
      role: this._role!,
      passwordHash: this._passwordHash!,
      createdAt: this._createdAt,
      updatedAt: this._updatedAt,
    };
  }

  build(): UserAggregate {
    this.validate();
    return new UserAggregate(this.toPrimitives());
  }

  buildViewModel(): UserViewModel {
    this.validate();
    return new UserViewModel(
      this._id,
      this._email!,
      this._name!,
      this._role!,
      this._createdAt,
      this._updatedAt,
    );
  }
}
