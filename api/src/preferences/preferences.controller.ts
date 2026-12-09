import { Body, Controller, Get, Put, UseGuards } from '@nestjs/common';
import { AuthUser, CurrentUser } from '../auth/current-user.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { UpsertPreferencesDto } from './dto/upsert-preferences.dto';
import { PreferencesService } from './preferences.service';

@Controller('me/preferences')
@UseGuards(JwtAuthGuard)
export class PreferencesController {
  constructor(private readonly preferences: PreferencesService) {}

  @Get()
  get(@CurrentUser() user: AuthUser) {
    return this.preferences.get(user.id);
  }

  @Put()
  upsert(@CurrentUser() user: AuthUser, @Body() dto: UpsertPreferencesDto) {
    return this.preferences.upsert(user.id, dto);
  }

  @Get('nearby')
  nearby(@CurrentUser() user: AuthUser) {
    return this.preferences.nearby(user.id);
  }
}