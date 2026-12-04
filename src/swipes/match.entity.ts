import { Check, Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn, Unique } from "typeorm";
import { User } from "../users/user.entity";

export enum MatchStatus {
  ACTIVE = 'active',
  UNMATCHED = 'unmatched',
}

@Entity('matches')
@Unique(['userA', 'userB'])
@Check(`"userA" < "userB"`) // ensures that userA is always the smaller id, so we don't have duplicates
@Index(['userB'])
export class Match {

    @PrimaryGeneratedColumn('uuid')
    id! : string;

    @Column('uuid')
    userA! : string;

    @Column('uuid')
    userB! : string;

    @ManyToOne(() => User, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'userA' })
    a! : User;

    @ManyToOne(() => User, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'userB' })
    b! : User;

    @Column({ type: 'int', nullable: true })
    score!: number | null; // quiz score at the moment they matched

    @Column({ type: 'enum', enum: MatchStatus, default: MatchStatus.ACTIVE })
    status!: MatchStatus;

    @CreateDateColumn({ type: 'timestamptz' })
    createdAt!: Date;
}