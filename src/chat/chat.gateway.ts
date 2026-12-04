import { Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Namespace, Socket } from 'socket.io';
import { ChatService } from './chat.service';
import { Message } from './message.entity';

@WebSocketGateway({ namespace: '/chat', cors: { origin: '*' } })
export class ChatGateway implements OnGatewayConnection {
  @WebSocketServer() server: Namespace | undefined;
  private readonly logger = new Logger(ChatGateway.name);

  constructor(
    private readonly jwt: JwtService,
    private readonly chat: ChatService,
  ) {}

  // Runs once when a socket connects: check the token, or kick them out
  async handleConnection(client: Socket) {
    try {
      const token =
        client.handshake.auth?.token ??
        client.handshake.headers.authorization?.split(' ')[1];
      const payload = await this.jwt.verifyAsync<{ sub: string }>(token);
      client.data.userId = payload.sub; // remembered for this whole connection
      this.logger.log(`Connected: ${payload.sub}`);
    } catch {
      client.disconnect();
    }
  }

  // Client opens a chat → join that match's room
  @SubscribeMessage('join')
  async join(@ConnectedSocket() client: Socket, @MessageBody() data: { matchId: string }) {
    try {
      await this.chat.assertMember(client.data.userId, data?.matchId);
      await client.join(`match:${data.matchId}`);
      return { ok: true, joined: data.matchId };
    } catch (e) {
      return { ok: false, error: (e as Error).message };
    }
  }

  // Client sends a message → save it → push it to everyone in the room
  @SubscribeMessage('message:send')
  async send(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { matchId: string; body: string },
  ) {
    try {
      const message = await this.chat.send(client.data.userId, data?.matchId, data?.body);
      this.emitMessage(message);
      return { ok: true, message };
    } catch (e) {
      return { ok: false, error: (e as Error).message };
    }
  }

  // Also used by the REST controller, so both paths deliver live
  emitMessage(message: Message) {
    this.server?.to(`match:${message.matchId}`).emit('message:new', message);
  }
}