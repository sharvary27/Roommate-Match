import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Match } from '../swipes/match.entity';
import { User } from '../users/user.entity';

@Entity('messages')
@Index(['matchId', 'createdAt']) // "messages in this chat, newest first" is the main query
export class Message {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column('uuid')
  matchId!: string;

  @ManyToOne(() => Match, { onDelete: 'CASCADE' }) // delete a match → its messages go too
  @JoinColumn({ name: 'matchId' })
  match!: Match;

  @Column('uuid')
  senderId!: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'senderId' })
  sender!: User;

  @Column('text')
  body!: string;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;
}