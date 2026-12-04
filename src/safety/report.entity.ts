import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { User } from '../users/user.entity';

export enum ReportReason {
  FAKE_PROFILE = 'fake_profile',
  HARASSMENT = 'harassment',
  INAPPROPRIATE = 'inappropriate',
  SCAM = 'scam',
  OTHER = 'other',
}

export enum ReportStatus {
  OPEN = 'open',
  REVIEWED = 'reviewed',
}

@Entity('reports')
export class Report {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column('uuid')
  reporterId!: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'reporterId' })
  reporter!: User;

  @Column('uuid')
  reportedId!: string;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'reportedId' })
  reported!: User;

  @Column({ type: 'enum', enum: ReportReason })
  reason!: ReportReason;

  @Column({ type: 'text', nullable: true })
  details!: string | null;

  @Column({ type: 'enum', enum: ReportStatus, default: ReportStatus.OPEN })
  status!: ReportStatus; // for a future admin review screen

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt!: Date;
}