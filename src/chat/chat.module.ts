import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Match } from '../swipes/match.entity';
import { ChatController } from './chat.controller';
import { ChatGateway } from './chat.gateway';
import { ChatService } from './chat.service';
import { Message } from './message.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Message, Match])],
  controllers: [ChatController],
  providers: [ChatService, ChatGateway],
})
export class ChatModule {}