import { Controller, Post, UseGuards, HttpCode, Body, Get, Delete, Param, ParseUUIDPipe } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { SwipesService } from './swipes.service';
import { AuthUser, CurrentUser } from '../auth/current-user.decorator';
import { SwipeDto } from './dto/swipe.dto';

@Controller()
@UseGuards(JwtAuthGuard)
export class SwipesController {
    constructor(private readonly swipes: SwipesService) {}

    @Post('swipes')
    @HttpCode(200)
    swipe(@CurrentUser() user: AuthUser, @Body() dto: SwipeDto) {
        return this.swipes.swipe(user.id, dto);
    }

    @Get('matches')
    matches(@CurrentUser() user: AuthUser) {
        return this.swipes.listMatches(user.id);
    }

    @Delete('matches/:id')
    unmatch(@CurrentUser() user: AuthUser, @Param('id', ParseUUIDPipe) id: string) {
        return this.swipes.unmatch(user.id, id);
    }
}