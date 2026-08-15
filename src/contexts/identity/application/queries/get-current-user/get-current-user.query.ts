import { UuidValueObject } from '@sisques-labs/nestjs-kit';

export interface GetCurrentUserQueryInput {
  id: string;
}

export class GetCurrentUserQuery {
  readonly id: UuidValueObject;

  constructor(input: GetCurrentUserQueryInput) {
    this.id = new UuidValueObject(input.id);
  }
}
