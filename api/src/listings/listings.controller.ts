import { Body, Controller, Delete, Get, Put, UseGuards } from '@nestjs/common';
import { AuthUser, CurrentUser } from '../auth/current-user.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { UpsertListingDto } from './dto/upsert-listing.dto';
import { ListingsService } from './listings.service';

@Controller('me/listing')
@UseGuards(JwtAuthGuard)
export class ListingsController {
  constructor(private readonly listings: ListingsService) {}

  @Get()
  get(@CurrentUser() user: AuthUser) {
    return this.listings.get(user.id);
  }

  @Put()
  upsert(@CurrentUser() user: AuthUser, @Body() dto: UpsertListingDto) {
    return this.listings.upsert(user.id, dto);
  }

  @Delete()
  remove(@CurrentUser() user: AuthUser) {
    return this.listings.remove(user.id);
  }
}