import { Column, Entity, JoinColumn, PrimaryColumn, UpdateDateColumn, OneToOne} from "typeorm";
import { User } from "../users/user.entity";

@Entity('profiles')
export class Profile{

    @PrimaryColumn('uuid')
    userId!: string;

    @OneToOne(() => User, {onDelete: 'CASCADE'})
    @JoinColumn({name: 'userId'})
    user! : User;

    @Column({nullable: false})
    name!: string;

    @Column('int')
    age!: number | null;

    @Column({type: 'varchar', nullable: true})
    gender!: string | null;

    @Column({type: 'varchar', nullable: true})
    occupation!: string | null;

    @Column({type: 'varchar', nullable: true})
    school!: string | null;

    @Column({ type : 'text'})
    bio!: string;

    @Column('text', { array: true, default: '{}' }) // filled in Step 4 (photos)
    photoUrls!: string[];

    @UpdateDateColumn({ type: 'timestamptz' })
    updatedAt!: Date;
}