import { BaseEvent } from '@sisques-labs/nestjs-kit';

import { IUserRegisteredEventData } from '../interfaces/user-registered.event-interface';

export class UserRegisteredEvent extends BaseEvent<IUserRegisteredEventData> {
  constructor(data: IUserRegisteredEventData) {
    super(
      {
        eventType: 'identity.user.registered',
        aggregateRootId: data.id,
        aggregateRootType: 'User',
        entityId: data.id,
        entityType: 'User',
      },
      data,
    );
  }
}
