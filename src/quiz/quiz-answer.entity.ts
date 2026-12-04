import { Column, Entity, JoinColumn, ManyToOne, PrimaryColumn, UpdateDateColumn } from 'typeorm';
import { User } from '../users/user.entity';

export enum Importance {
  NICE = 'nice',
  IMPORTANT = 'important',
  DEALBREAKER = 'dealbreaker',
}

@Entity("quiz_answers")
export class QuizAnswer {

    @PrimaryColumn('uuid')
    userId!: string;

    @PrimaryColumn('varchar')
    questionId!: string;

    @ManyToOne(() => User, {onDelete: 'CASCADE'})
    @JoinColumn({name: 'userId'})
    user!: User;

    @Column('smallint')
    answer!: number;

    @Column({type: 'enum', enum: Importance, default: Importance.NICE})
    importance!: Importance;

    @UpdateDateColumn({ type: 'timestamptz' })
    updatedAt!: Date;
}