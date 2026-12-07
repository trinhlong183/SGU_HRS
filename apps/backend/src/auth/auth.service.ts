import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import {
  AuthUserDto,
  LoginDto,
  LoginResponseDto,
  UserRole,
} from '@sgu-hrs/shared';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service.js';
import type { JwtPayload } from './strategies/jwt.strategy.js';

export const REFRESH_COOKIE_NAME = 'refresh_token';
const ACCESS_TOKEN_EXPIRES_IN = '30m';
const REFRESH_TOKEN_EXPIRES_IN = '7d';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async login(dto: LoginDto): Promise<{
    response: LoginResponseDto;
    refreshToken: string;
  }> {
    const user = await this.prisma.user.findUnique({
      where: { username: dto.username },
    });

    if (!user || !user.isActive) {
      throw new UnauthorizedException(
        'Tên đăng nhập hoặc mật khẩu không chính xác',
      );
    }

    const passwordValid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!passwordValid) {
      throw new UnauthorizedException(
        'Tên đăng nhập hoặc mật khẩu không chính xác',
      );
    }

    const authUser = this.toAuthUserDto(user);
    const tokens = await this.issueTokens(authUser);

    return {
      response: {
        accessToken: tokens.accessToken,
        user: authUser,
      },
      refreshToken: tokens.refreshToken,
    };
  }

  async refresh(refreshToken?: string): Promise<{
    response: LoginResponseDto;
    refreshToken: string;
  }> {
    if (!refreshToken) {
      throw new UnauthorizedException('Không tìm thấy refresh token');
    }

    const payload = await this.verifyRefreshToken(refreshToken);
    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
    });

    if (!user || !user.isActive) {
      throw new UnauthorizedException('Tài khoản không hợp lệ hoặc đã bị khóa');
    }

    const authUser = this.toAuthUserDto(user);
    const tokens = await this.issueTokens(authUser);

    return {
      response: {
        accessToken: tokens.accessToken,
        user: authUser,
      },
      refreshToken: tokens.refreshToken,
    };
  }

  private async issueTokens(user: AuthUserDto): Promise<{
    accessToken: string;
    refreshToken: string;
  }> {
    const payload: JwtPayload = {
      sub: user.id,
      username: user.username,
      role: user.role,
    };

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret: this.getAccessSecret(),
        expiresIn: ACCESS_TOKEN_EXPIRES_IN,
      }),
      this.jwtService.signAsync(payload, {
        secret: this.getRefreshSecret(),
        expiresIn: REFRESH_TOKEN_EXPIRES_IN,
      }),
    ]);

    return { accessToken, refreshToken };
  }

  private async verifyRefreshToken(token: string): Promise<JwtPayload> {
    try {
      return await this.jwtService.verifyAsync<JwtPayload>(token, {
        secret: this.getRefreshSecret(),
      });
    } catch {
      throw new UnauthorizedException('Refresh token không hợp lệ hoặc đã hết hạn');
    }
  }

  private toAuthUserDto(user: {
    id: string;
    username: string;
    fullName: string;
    role: string;
    orgUnitId: number | null;
  }): AuthUserDto {
    return {
      id: user.id,
      username: user.username,
      fullName: user.fullName,
      role: user.role as UserRole,
      orgUnitId: user.orgUnitId,
    };
  }

  private getAccessSecret(): string {
    return (
      process.env.JWT_ACCESS_SECRET ?? 'sgu-hrs-dev-access-secret-fallback'
    );
  }

  private getRefreshSecret(): string {
    return (
      process.env.JWT_REFRESH_SECRET ?? 'sgu-hrs-dev-refresh-secret-fallback'
    );
  }
}
