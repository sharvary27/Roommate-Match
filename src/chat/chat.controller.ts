import { ChatService } from './chat.service';
import { ChatGateway } from './chat.gateway';
import { Controller, UseGuards, Body, Param, ParseUUIDPipe, Post, Get, Query, DefaultValuePipe, ParseIntPipe } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { SendMessageDto } from './dto/send-message.dto';
import { AuthUser, CurrentUser } from '../auth/current-user.decorator';

@Controller('matches/:matchId/messages')
@UseGuards(JwtAuthGuard)
export class ChatController{
    constructor(private readonly chat: ChatService,
    private readonly gateway: ChatGateway) {}

    @Get()
    history(
        @CurrentUser() user: AuthUser,
        @Param('matchId', ParseUUIDPipe) matchId: string,
        @Query('before') before?: string,
        @Query('limit', new DefaultValuePipe(30), ParseIntPipe) limit = 30,
    ) {
        return this.chat.history(user.id, matchId, before, limit);
    }
    
    @Post()
    async send(
        @CurrentUser() user : AuthUser,
        @Param('matchId', ParseUUIDPipe) matchId: string,
        @Body() dto: SendMessageDto
    ) {
        const message = await this.chat.send(user.id, matchId, dto.body);
        this.gateway.emitMessage(message);
        return message;
    }
}