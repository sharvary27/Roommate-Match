import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryColumn } from "typeorm";
import { User } from "../users/user.entity";

export enum SwipeDirection {
    LIKE = 'like',
    PASS = 'pass',
}

@Entity('swipes')
@Index(['targetId'])
export class Swipe {
    @PrimaryColumn('uuid')
    swiperId!: string;

    @PrimaryColumn('uuid')
    targetId!: string;

    @ManyToOne(() => User, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'swiperId' })
    swiper!: string;

    @ManyToOne(() => User, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'targetId' })
    target!: string;

    @Column({ type: 'enum', enum: SwipeDirection })
    direction!: SwipeDirection;

    @CreateDateColumn({ type: 'timestamptz' })
    createdAt!: Date;
}