import { BaseViewModel } from '@sisques-labs/nestjs-kit';

export class UserViewModel extends BaseViewModel {
  private readonly _email: string;
  private readonly _name: string;
  private readonly _role: string;

  constructor(
    id: string,
    email: string,
    name: string,
    role: string,
    createdAt: Date,
    updatedAt: Date,
  ) {
    super(id, createdAt, updatedAt);
    this._email = email;
    this._name = name;
    this._role = role;
  }

  get email(): string {
    return this._email;
  }

  get name(): string {
    return this._name;
  }

  get role(): string {
    return this._role;
  }
}
