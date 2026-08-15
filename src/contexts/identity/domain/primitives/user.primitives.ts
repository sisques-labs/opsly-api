import { BasePrimitives } from '@sisques-labs/nestjs-kit';

export type UserPrimitives = BasePrimitives & {
  email: string;
  name: string;
  role: string;
  passwordHash: string;
};
