import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './user.entity';
import { UsersService } from './users.service';

@Module({
  imports: [TypeOrmModule.forFeature([User])], // registers the entity → table gets created
  providers: [UsersService],
  exports: [UsersService], // lets AuthModule use it
})
export class UsersModule {}