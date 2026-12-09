import { CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';
import { User } from '../users/user.entity';

@Entity('blocks')
@Index(['blockedId'])
export class Block{
    @PrimaryColumn('uuid')
    blockerId!: string;

    @PrimaryColumn('uuid')
    blockedId!: string; 

    @ManyToOne(() => User, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'blockerId' })
    blocker!: User;

    @ManyToOne(() => User, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'blockedId' })
    blocked!: User;

    @CreateDateColumn({ type: 'timestamptz' })
    createdAt!: Date;
}