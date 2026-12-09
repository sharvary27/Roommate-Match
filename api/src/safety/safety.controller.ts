import { Controller, Delete, Post, UseGuards, Body, Param, ParseUUIDPipe, Get } from '@nestjs/common';
import { SafetyService } from './safety.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AuthUser, CurrentUser } from '../auth/current-user.decorator';
import { BlockDto } from './dto/block.dto';
import { ReportDto } from './dto/report.dto';


@Controller()
@UseGuards(JwtAuthGuard)
export class SafetyController {
    constructor(private readonly safety: SafetyService) {}

    @Post('blocks')
    block(@CurrentUser() user: AuthUser, @Body() dto: BlockDto) {
        return this.safety.block(user.id, dto.userId);
    }

    @Delete('blocks/:userId')
    unblock(@CurrentUser() user: AuthUser, @Param('userId', ParseUUIDPipe) userId: string) {
        return this.safety.unblock(user.id, userId);
    }

    @Get('blocks')
    list(@CurrentUser() user: AuthUser) {
        return this.safety.listBlocked(user.id);
    }

    @Post('reports')
    report(@CurrentUser() user: AuthUser, @Body() dto: ReportDto) {
        return this.safety.report(user.id, dto);
    }
}