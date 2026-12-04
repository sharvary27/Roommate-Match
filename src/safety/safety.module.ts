import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersModule } from '../users/users.module';
import { Block } from './block.entity';
import { Report } from './report.entity';
import { SafetyController } from './safety.controller';
import { SafetyService } from './safety.service';

@Module({
  imports: [TypeOrmModule.forFeature([Block, Report]), UsersModule],
  controllers: [SafetyController],
  providers: [SafetyService],
  exports: [SafetyService], // swipes uses isBlockedBetween
})
export class SafetyModule {}