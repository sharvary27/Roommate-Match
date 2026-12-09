import { Controller, UseGuards, Query, Get, ParseIntPipe, DefaultValuePipe} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { FeedService } from './feed.service';
import { AuthUser, CurrentUser } from '../auth/current-user.decorator';


@Controller('feed')
@UseGuards(JwtAuthGuard)
export class FeedController {
    constructor(private readonly feed: FeedService) {}
    
    @Get()
    getFeed(
        @CurrentUser() user: AuthUser,
        @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    ) {
        return this.feed.getFeed(user.id, limit);
    }
}