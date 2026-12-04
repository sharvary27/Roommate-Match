import { Entity, JoinColumn, OneToOne, PrimaryColumn, Column, UpdateDateColumn, Point, Index } from 'typeorm';
import { User } from '../users/user.entity';

@Entity('preferences')
export class Preferences {

    @PrimaryColumn('uuid')
    userId!: string;

    @OneToOne(() => User, {onDelete: 'CASCADE'})
    @JoinColumn({name: 'userId'})
    user! : User;

    @Column('int')
    budgetMin! : number | null;

    @Column('int')
    budgetMax! : number | null;

    @Column({ type: 'date' })
    moveInFrom!: string; // 'YYYY-MM-DD'

    @Column({ type: 'date' })
    moveInTo!: string;

    @Column({ type: 'int', nullable: true })
    leaseMonths!: number | null;

    @Index({ spatial: true }) // makes "who's near me" fast
    @Column({ type: 'geography', spatialFeatureType: 'Point', srid: 4326 })
    location!: Point;
    // location is a PostGIS Point, e.g. { type: 'Point', coordinates: [lon, lat] }
    // Mind the order: PostGIS uses (lon, lat) instead of (lat, lon)

    @Column('int')
    radiusKm!: number;

    @Column({ type: 'varchar', nullable: true })
    areaLabel!: string | null; // e.g. "Near campus", shown instead of exact coords

    @UpdateDateColumn({ type: 'timestamptz' })
    updatedAt!: Date;
}