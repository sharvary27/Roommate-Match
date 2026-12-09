import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { DataSource, EntityManager } from 'typeorm';
import { Match, MatchStatus } from '../swipes/match.entity';
import { UsersService } from '../users/users.service';
import { ReportDto } from './dto/report.dto';
import { Block } from './block.entity';
import { Report } from './report.entity';

@Injectable()
export class SafetyService {
  constructor(
    private readonly db: DataSource,
    private readonly users: UsersService,
  ) {}

  async block(blockerId: string, blockedId: string) {
    await this.assertOtherUser(blockerId, blockedId);
    await this.db.transaction((tx) => this.blockInTx(tx, blockerId, blockedId));
    return { message: 'Blocked' };
  }

  async unblock(blockerId: string, blockedId: string) {
    await this.db.getRepository(Block).delete({ blockerId, blockedId });
    return { message: 'Unblocked' };
  }

  async listBlocked(blockerId: string) {
    return this.db.query(
      `SELECT b."blockedId" AS "userId", p.name, b."createdAt"
       FROM blocks b
       LEFT JOIN profiles p ON p."userId" = b."blockedId"
       WHERE b."blockerId" = $1
       ORDER BY b."createdAt" DESC`,
      [blockerId],
    );
  }

  async report(reporterId: string, dto: ReportDto) {
    await this.assertOtherUser(reporterId, dto.userId);

    // Save the report AND block, together or not at all
    await this.db.transaction(async (tx) => {
      await tx.getRepository(Report).save({
        reporterId,
        reportedId: dto.userId,
        reason: dto.reason,
        details: dto.details ?? null,
      });
      await this.blockInTx(tx, reporterId, dto.userId);
    });
    return { message: 'Thanks. We will review this report.' };
  }

  // Used by the swipes module: is there a block in EITHER direction?
  async isBlockedBetween(a: string, b: string) {
    const [row] = await this.db.query(
      `SELECT 1 FROM blocks
       WHERE ("blockerId" = $1 AND "blockedId" = $2)
          OR ("blockerId" = $2 AND "blockedId" = $1)`,
      [a, b],
    );
    return !!row;
  }

  // ---- helpers ----

  private async assertOtherUser(me: string, other: string) {
    if (me === other) throw new BadRequestException("You can't do that to yourself");
    const user = await this.users.findById(other);
    if (!user) throw new NotFoundException('User not found');
  }

  // Runs inside someone else's transaction (tx), so it's all-or-nothing with them
  private async blockInTx(tx: EntityManager, blockerId: string, blockedId: string) {
    await tx.query(
      `INSERT INTO blocks ("blockerId", "blockedId") VALUES ($1, $2)
       ON CONFLICT ("blockerId", "blockedId") DO NOTHING`,
      [blockerId, blockedId],
    );
    const [userA, userB] = [blockerId, blockedId].sort();
    await tx.getRepository(Match).update({ userA, userB }, { status: MatchStatus.UNMATCHED });
  }
}