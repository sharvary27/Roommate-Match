import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";

export enum UserType{
    HOST = 'host',
    SEEKER = 'seeker'
}

@Entity('users')
export class User {
    @PrimaryGeneratedColumn('uuid')
    id! : string;

    @Column({unique: true})
    email! : string;

    @Column({select: false})
    passwordHash! : string;

    @Column({type: 'enum', enum: UserType, nullable: true})
    type! : UserType;

    @Column({default: false})
    emailVerified! : boolean;

    @Column({type: 'varchar',nullable: true, select: false})
    otpHash! : string | null;

    @Column({ type : 'timestamptz', nullable: true, select: false })
    otpExpiresAt! : Date | null;

    @CreateDateColumn({ type: 'timestamptz' })
    createdAt!: Date;

    @UpdateDateColumn({ type: 'timestamptz' })
    updatedAt!: Date;

}