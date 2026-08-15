import { IBaseEventData } from '@sisques-labs/nestjs-kit';

export interface IUserRegisteredEventData extends IBaseEventData {
  id: string;
  email: string;
  name: string;
  role: string;
}
