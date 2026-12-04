import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { QuizService } from '../quiz/quiz.service';
import { scoreCompatibility } from '../quiz/scoring';
import { UsersService } from '../users/users.service';
import { SwipeDto } from './dto/swipe.dto';
import { Match, MatchStatus } from './match.entity';
import { SwipeDirection } from './swipe.entity';
import { SafetyService } from '../safety/safety.service';

@Injectable()
export class SwipesService {
  constructor(
    private readonly db: DataSource,
    private readonly users: UsersService,
    private readonly quiz: QuizService,
    private readonly safety: SafetyService, 
    @InjectRepository(Match) private readonly matches: Repository<Match>,
  ) {}

  async swipe(swiperId: string, dto: SwipeDto) {
    const { targetId, direction } = dto;

    if (targetId === swiperId) {
      throw new BadRequestException("You can't swipe on yourself");
    }
    const target = await this.users.findById(targetId);
    if (!target?.emailVerified) throw new NotFoundException('User not found');
    if (await this.safety.isBlockedBetween(swiperId, targetId)) {   // ← add
      throw new NotFoundException('User not found');
    }

    // Same pair → same sorted order, whoever is swiping
    const [userA, userB] = [swiperId, targetId].sort();

    // Everything inside runs as ONE transaction: all of it saves, or none of it
    return this.db.transaction(async (tx) => {
      // 1. Lock this pair. A second swipe on the same pair waits here.
      //    The lock is released automatically when the transaction ends.
      await tx.query('SELECT pg_advisory_xact_lock(hashtext($1))', [`${userA}:${userB}`]);

      // 2. Save the swipe (only once per pair)
      const inserted = await tx.query(
        `INSERT INTO swipes ("swiperId", "targetId", direction)
         VALUES ($1, $2, $3)
         ON CONFLICT ("swiperId", "targetId") DO NOTHING
         RETURNING "swiperId"`,
        [swiperId, targetId, direction],
      );
      if (!inserted.length) throw new ConflictException('Already swiped on this user');

      if (direction === SwipeDirection.PASS) return { matched: false };

      // 3. Did they already like me?
      const [theyLikedMe] = await tx.query(
        `SELECT 1 FROM swipes
         WHERE "swiperId" = $1 AND "targetId" = $2 AND direction = 'like'`,
        [targetId, swiperId],
      );
      if (!theyLikedMe) return { matched: false };

      // 4. Mutual like → create the match
      const score = await this.matchScore(swiperId, targetId);
      const [match] = await tx.query(
        `INSERT INTO matches ("userA", "userB", score)
         VALUES ($1, $2, $3)
         ON CONFLICT ("userA", "userB") DO UPDATE SET score = EXCLUDED.score
         RETURNING id`,
        [userA, userB, score],
      );

      // TODO Step 7: notify the other person (push + socket event)
      return { matched: true, matchId: match.id };
    });
  }

  async listMatches(userId: string) {
    return this.db.query(
      `SELECT m.id AS "matchId", m.score, m."createdAt",
              p."userId", p.name, p.age, p."photoUrls"
       FROM matches m
       JOIN profiles p
         ON p."userId" = CASE WHEN m."userA" = $1 THEN m."userB" ELSE m."userA" END
       WHERE $1 IN (m."userA", m."userB")
         AND m.status = 'active'
       ORDER BY m."createdAt" DESC`,
      [userId],
    );
  }

  async unmatch(userId: string, matchId: string) {
    const match = await this.matches.findOne({ where: { id: matchId } });
    // Same 404 whether it doesn't exist or isn't yours: don't leak other people's matches
    if (!match || (match.userA !== userId && match.userB !== userId)) {
      throw new NotFoundException('Match not found');
    }
    await this.matches.update(matchId, { status: MatchStatus.UNMATCHED });
    return { message: 'Unmatched' };
  }

  private async matchScore(a: string, b: string) {
    const answers = await this.quiz.getForUsers([a, b]); // reuse the batch loader
    return scoreCompatibility(answers.get(a) ?? [], answers.get(b) ?? []).score;
  }
}