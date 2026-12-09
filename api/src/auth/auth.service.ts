import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { isUUID } from 'class-validator';
import { createHash, randomBytes, randomInt } from 'crypto';
import { IsNull, Repository } from 'typeorm';
import { UsersService } from '../users/users.service';
import { LoginDto } from './dto/login.dto';
import { SignupDto } from './dto/signup.dto';
import { VerifyDto } from './dto/verify.dto';
import { hashSecret, verifySecret } from './password.util';
import { RefreshToken } from './refresh-token.entity';

const OTP_TTL_MS = 10 * 60 * 1000; // 10 minutes
const REFRESH_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days  // NEW

// Refresh tokens are long and random, so a fast hash is enough   // NEW
const sha256 = (value: string) => createHash('sha256').update(value).digest('hex');

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly users: UsersService,
    private readonly jwt: JwtService,
    @InjectRepository(RefreshToken)                            // NEW
    private readonly refreshTokens: Repository<RefreshToken>,  // NEW
  ) {}

  async signup(dto: SignupDto) {
    const email = dto.email.toLowerCase();
    if (await this.users.findByEmail(email)) {
      throw new ConflictException('Email already registered');
    }
    const user = await this.users.create({
      email,
      passwordHash: await hashSecret(dto.password),
    });
    await this.sendOtp(user.id, email);
    return { message: 'Verification code sent' };
  }

  async resendOtp(email: string) {
    const user = await this.users.findByEmail(email.toLowerCase());
    if (user && !user.emailVerified) await this.sendOtp(user.id, user.email);
    return { message: 'If that account exists, a new code was sent' };
  }

  async verify(dto: VerifyDto) {
    const user = await this.users.findByEmailWithSecrets(dto.email.toLowerCase());
    const invalid = new BadRequestException('Invalid or expired code');

    if (!user?.otpHash || !user.otpExpiresAt) throw invalid;
    if (user.otpExpiresAt < new Date()) throw invalid;
    if (!(await verifySecret(dto.code, user.otpHash))) throw invalid;

    await this.users.update(user.id, {
      emailVerified: true,
      otpHash: null,
      otpExpiresAt: null,
    });
    return this.issueTokens(user.id); // CHANGED: was issueToken
  }

  async login(dto: LoginDto) {
    const user = await this.users.findByEmailWithSecrets(dto.email.toLowerCase());
    if (!user || !(await verifySecret(dto.password, user.passwordHash))) {
      throw new UnauthorizedException('Invalid email or password');
    }
    if (!user.emailVerified) {
      throw new ForbiddenException('Verify your email first');
    }
    return this.issueTokens(user.id); // CHANGED
  }

  // NEW: swap a refresh token for a fresh pair
  async refresh(refreshToken: string) {
    const invalid = new UnauthorizedException('Invalid refresh token');
    const row = await this.findRefreshToken(refreshToken);
    if (!row) throw invalid;

    // An already-used token is being used again → likely stolen.
    // Kill every session for this user.
    if (row.revokedAt) {
      await this.refreshTokens.update(
        { userId: row.userId, revokedAt: IsNull() },
        { revokedAt: new Date() },
      );
      this.logger.warn(`Refresh token reuse detected for user ${row.userId}`);
      throw invalid;
    }

    if (row.expiresAt < new Date()) throw invalid;

    // Revoke it only if still unrevoked. If two requests race with the
    // same token, only one gets affected = 1 (same idea as the swipe race).
    const result = await this.refreshTokens.update(
      { id: row.id, revokedAt: IsNull() },
      { revokedAt: new Date() },
    );
    if (result.affected !== 1) throw invalid;

    return this.issueTokens(row.userId);
  }

  // NEW: end this session
  async logout(refreshToken: string) {
    const row = await this.findRefreshToken(refreshToken);
    if (row && !row.revokedAt) {
      await this.refreshTokens.update(row.id, { revokedAt: new Date() });
    }
    return { message: 'Logged out' }; // same reply either way
  }

  private async sendOtp(userId: string, email: string) {
    const code = randomInt(0, 1_000_000).toString().padStart(6, '0');
    await this.users.update(userId, {
      otpHash: await hashSecret(code),
      otpExpiresAt: new Date(Date.now() + OTP_TTL_MS),
    });
    this.logger.log(`Verification code for ${email}: ${code}`);
  }

  // NEW (replaces issueToken): returns both tokens
  private async issueTokens(userId: string) {
    const accessToken = await this.jwt.signAsync({ sub: userId });

    const secret = randomBytes(32).toString('hex');
    const row = await this.refreshTokens.save(
      this.refreshTokens.create({
        userId,
        tokenHash: sha256(secret),
        expiresAt: new Date(Date.now() + REFRESH_TTL_MS),
      }),
    );

    // "<row id>.<secret>": the id finds the row, the secret proves it's yours
    return { accessToken, refreshToken: `${row.id}.${secret}` };
  }

  // NEW: parse "<id>.<secret>" and check it against the DB
  private async findRefreshToken(token: string) {
    const [id, secret] = token.split('.');
    if (!id || !secret || !isUUID(id)) return null;

    const row = await this.refreshTokens.findOne({ where: { id } });
    if (!row || row.tokenHash !== sha256(secret)) return null;
    return row;
  }
}