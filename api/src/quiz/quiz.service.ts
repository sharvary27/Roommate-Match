import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { SubmitQuizDto } from './dto/submit-quiz.dto';
import { QuizAnswer } from './quiz-answer.entity';
import { QUESTION_IDS, QUIZ_QUESTIONS } from './quiz-questions';
import { Answer, scoreCompatibility } from './scoring';

@Injectable()
export class QuizService {
  constructor(@InjectRepository(QuizAnswer) private readonly repo: Repository<QuizAnswer>) {}

  getQuestions() {
    return QUIZ_QUESTIONS;
  }

  async getMine(userId: string) {
    const rows = await this.repo.find({ where: { userId } });
    return rows.map(({ questionId, answer, importance }) => ({ questionId, answer, importance }));
  }

  async submit(userId: string, dto: SubmitQuizDto) {
    const ids = dto.answers.map((a) => a.questionId);

    if (new Set(ids).size !== ids.length) {
      throw new BadRequestException('Each question can only be answered once');
    }
    const missing = QUESTION_IDS.filter((id) => !ids.includes(id));
    if (missing.length) {
      throw new BadRequestException(`Missing answers for: ${missing.join(', ')}`);
    }

    // Composite key set → save() inserts new rows and updates existing ones
    await this.repo.save(dto.answers.map((a) => ({ userId, ...a })));
    return this.getMine(userId);
  }

  // TEMPORARY: lets you see a real score. The feed will reuse scoreCompatibility.
  async compare(userId: string, otherUserId: string) {
    const [mine, theirs] = await Promise.all([this.getMine(userId), this.getMine(otherUserId)]);
    if (!mine.length) throw new NotFoundException('Take the quiz first');
    if (!theirs.length) throw new NotFoundException('That user has not taken the quiz');
    return scoreCompatibility(mine, theirs);
  }

  async getForUsers(userIds: string[]): Promise<Map<string, Answer[]>> {
    const byUser = new Map<string, Answer[]>();
    if (!userIds.length) return byUser;

    const rows = await this.repo.find({ where: { userId: In(userIds) } });
    for (const { userId, questionId, answer, importance } of rows) {
      const list = byUser.get(userId) ?? [];
      list.push({ questionId, answer, importance });
      byUser.set(userId, list);
    }
    return byUser;
  }
}