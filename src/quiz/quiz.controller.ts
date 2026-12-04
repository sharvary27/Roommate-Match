import { Body, Controller, Get, Param, ParseUUIDPipe, Put, UseGuards } from '@nestjs/common';
import { AuthUser, CurrentUser } from '../auth/current-user.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { SubmitQuizDto } from './dto/submit-quiz.dto';
import { QuizService } from './quiz.service';

@Controller()
@UseGuards(JwtAuthGuard)
export class QuizController {
  constructor(private readonly quiz: QuizService) {}

  @Get('quiz/questions')
  questions() {
    return this.quiz.getQuestions();
  }

  @Get('me/quiz')
  mine(@CurrentUser() user: AuthUser) {
    return this.quiz.getMine(user.id);
  }

  @Put('me/quiz')
  submit(@CurrentUser() user: AuthUser, @Body() dto: SubmitQuizDto) {
    return this.quiz.submit(user.id, dto);
  }

  @Get('me/quiz/compare/:userId')
  compare(
    @CurrentUser() user: AuthUser,
    @Param('userId', ParseUUIDPipe) otherUserId: string,
  ) {
    return this.quiz.compare(user.id, otherUserId);
  }
}