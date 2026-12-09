import { Column, Entity, JoinColumn, OneToOne, PrimaryColumn, UpdateDateColumn } from 'typeorm';
import { User } from '../users/user.entity';

export enum RoomType {
  PRIVATE_ROOM = 'private_room',
  SHARED_ROOM = 'shared_room',
  ENTIRE_PLACE = 'entire_place',
}

@Entity('listings')
export class Listing {
  @PrimaryColumn('uuid') // one listing per host
  hostId!: string;

  @OneToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'hostId' })
  host!: User;

  @Column()
  title!: string; // "Sunny room in a 3BR near campus"

  @Column('int')
  rent!: number; // USD per month

  @Column({ default: false })
  utilitiesIncluded!: boolean;

  @Column({ type: 'enum', enum: RoomType })
  roomType!: RoomType;

  @Column({ default: false })
  privateBathroom!: boolean;

  @Column({ default: false })
  furnished!: boolean;

  @Column({ type: 'date' })
  availableFrom!: string;

  @Column({ type: 'int', nullable: true })
  leaseMonths!: number | null;

  @Column({ type: 'text', default: '' })
  description!: string;

  @Column('text', { array: true, default: '{}' }) // room photos, filled in 4b
  photoUrls!: string[];

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt!: Date;
}