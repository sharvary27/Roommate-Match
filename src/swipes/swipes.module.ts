import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { QuizModule } from '../quiz/quiz.module';
import { UsersModule } from '../users/users.module';
import { Match } from './match.entity';
import { Swipe } from './swipe.entity';
import { SwipesController } from './swipes.controller';
import { SwipesService } from './swipes.service';
import { SafetyModule } from '../safety/safety.module';

@Module({
  imports: [TypeOrmModule.forFeature([Swipe, Match]), UsersModule, QuizModule, SafetyModule],
  controllers: [SwipesController],
  providers: [SwipesService],
  exports: [SwipesService], // chat will need to check matches
})
export class SwipesModule {}