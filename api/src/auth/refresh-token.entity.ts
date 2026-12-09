import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { User } from '../users/user.entity';

@Entity('refresh_tokens')
export class RefreshToken {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @Column('uuid')
  userId!: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' }) // delete user → their tokens go too
  @JoinColumn({ name: 'userId' })
  user!: User;

  @Column()
  tokenHash!: string; // never store the raw token

  @Column({ type: 'timestamptz' })
  expiresAt!: Date;

  @Column({ type: 'timestamptz', nullable: true })
  revokedAt!: Date | null; // set when used, logged out, or theft detected

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;
}