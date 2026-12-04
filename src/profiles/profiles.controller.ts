import { Body, Controller, Get, Patch, Put, UseGuards } from '@nestjs/common';
import { AuthUser, CurrentUser } from '../auth/current-user.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { SetRoleDto } from './dto/set-role.dto';
import { UpsertProfileDto } from './dto/upsert-profile.dto';
import { ProfilesService } from './profiles.service';

@Controller('me')
@UseGuards(JwtAuthGuard) // on the class → protects every route below
export class ProfilesController {
  constructor(private readonly profiles: ProfilesService) {}

  @Patch('role')
  setRole(@CurrentUser() user: AuthUser, @Body() dto: SetRoleDto) {
    return this.profiles.setRole(user.id, dto.type);
  }

  @Get('profile')
  get(@CurrentUser() user: AuthUser) {
    return this.profiles.get(user.id);
  }

  @Put('profile')
  upsert(@CurrentUser() user: AuthUser, @Body() dto: UpsertProfileDto) {
    return this.profiles.upsert(user.id, dto);
  }
}