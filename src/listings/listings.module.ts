import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersModule } from '../users/users.module';
import { Listing } from './listing.entity';
import { ListingsController } from './listings.controller';
import { ListingsService } from './listings.service';

@Module({
  imports: [TypeOrmModule.forFeature([Listing]), UsersModule],
  controllers: [ListingsController],
  providers: [ListingsService],
  exports: [ListingsService], // photos (4b) will add room photos to it
})
export class ListingsModule {}