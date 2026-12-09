import { Module } from '@nestjs/common';
import { PreferencesModule } from '../preferences/preferences.module';
import { QuizModule } from '../quiz/quiz.module';
import { UsersModule } from '../users/users.module';
import { FeedController } from './feed.controller';
import { FeedService } from './feed.service';

@Module({
  imports: [UsersModule, PreferencesModule, QuizModule],
  controllers: [FeedController],
  providers: [FeedService],
})
export class FeedModule {}