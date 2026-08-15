import { BaseTypeormEntity } from '@sisques-labs/nestjs-kit/typeorm';
import { Column, Entity, Index } from 'typeorm';

@Entity('users')
export class UserEntity extends BaseTypeormEntity {
  @Index({ unique: true })
  @Column()
  email!: string;

  @Column()
  passwordHash!: string;

  @Column()
  name!: string;

  @Column()
  role!: string;
}
