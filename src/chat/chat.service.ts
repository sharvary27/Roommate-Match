import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { isUUID } from 'class-validator';
import { FindOptionsWhere, LessThan, Repository } from 'typeorm';
import { Match, MatchStatus } from '../swipes/match.entity';
import { Message } from './message.entity';

@Injectable()
export class ChatService {
  constructor(
    @InjectRepository(Message) private readonly messages: Repository<Message>,
    @InjectRepository(Match) private readonly matches: Repository<Match>,
  ) {}

  // Throws unless this user is in this active match
  async assertMember(userId: string, matchId: string) {
    if (!isUUID(matchId)) throw new NotFoundException('Match not found');
    const match = await this.matches.findOne({
      where: { id: matchId, status: MatchStatus.ACTIVE },
    });
    if (!match || (match.userA !== userId && match.userB !== userId)) {
      throw new NotFoundException('Match not found');
    }
    return match;
  }

  async send(userId: string, matchId: string, body: string) {
    await this.assertMember(userId, matchId);

    const text = body?.trim();
    if (!text) throw new BadRequestException('Message cannot be empty');
    if (text.length > 2000) throw new BadRequestException('Message is too long');

    return this.messages.save(this.messages.create({ matchId, senderId: userId, body: text }));
  }

  async history(userId: string, matchId: string, before?: string, limit = 30) {
    await this.assertMember(userId, matchId);

    const where: FindOptionsWhere<Message> = { matchId };
    if (before) {
      const date = new Date(before);
      if (isNaN(date.getTime())) throw new BadRequestException('before must be a date');
      where.createdAt = LessThan(date); // only messages older than this
    }

    const rows = await this.messages.find({
      where,
      order: { createdAt: 'DESC' }, // newest first, so we get the LATEST N
      take: Math.min(Math.max(limit, 1), 100),
    });
    return rows.reverse(); // then flip to oldest → newest, the order a chat shows them
  }
}