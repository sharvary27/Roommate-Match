import { Controller } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { AuthService } from './auth.service';
import { AuthUser, CurrentUser } from './current-user.decorator';
import { LoginDto } from './dto/login.dto';
import { JwtAuthGuard } from './jwt-auth.guard';
import { VerifyDto } from './dto/verify.dto';
import { SignupDto } from './dto/signup.dto';
import { Body, Get, HttpCode, Post, UseGuards } from '@nestjs/common';
import { IsEmail} from 'class-validator';
import { RefreshDto } from './dto/refresh.dto';

class ResendDto {
  @IsEmail()
  email!: string;
}

@Controller('auth')
export class AuthController {
    constructor(
    private readonly auth: AuthService,
    private readonly users: UsersService,
  ) {}

  @Post('signup')
  signup(@Body() dto: SignupDto) {
    return this.auth.signup(dto);
  }

  @Post('verify')
  @HttpCode(200)
  verify(@Body() dto: VerifyDto) {
    return this.auth.verify(dto);
  }

  @Post('resend')
  @HttpCode(200)
  resend(@Body() dto: ResendDto) {
    return this.auth.resendOtp(dto.email);
  }

  @Post('login')
  @HttpCode(200)
  login(@Body() dto: LoginDto) {
    return this.auth.login(dto);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  me(@CurrentUser() user: AuthUser) {
    return this.users.findById(user.id);
  }

  @Post('refresh')
  @HttpCode(200)
  refresh(@Body() dto: RefreshDto) {
    return this.auth.refresh(dto.refreshToken);
  }

  @Post('logout')
  @HttpCode(200)
  logout(@Body() dto: RefreshDto) {
    return this.auth.logout(dto.refreshToken);
  }
}