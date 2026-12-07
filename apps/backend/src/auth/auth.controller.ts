import {
  BadRequestException,
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { LoginSchema } from '@sgu-hrs/shared';
import type { AuthUserDto } from '@sgu-hrs/shared';
import type { CookieOptions, Request, Response } from 'express';
import { AuthService, REFRESH_COOKIE_NAME } from './auth.service.js';
import { CurrentUser } from './decorators/current-user.decorator.js';
import { LoginSwaggerDto } from './dto/login-swagger.dto.js';
import { JwtAuthGuard } from './guards/jwt-auth.guard.js';

const REFRESH_COOKIE_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Đăng nhập bằng tài khoản nội bộ' })
  @ApiBody({ type: LoginSwaggerDto })
  @ApiResponse({ status: 200, description: 'Đăng nhập thành công' })
  @ApiResponse({ status: 400, description: 'Dữ liệu đầu vào không hợp lệ' })
  @ApiResponse({ status: 401, description: 'Sai tên đăng nhập hoặc mật khẩu' })
  async login(
    @Body() body: unknown,
    @Res({ passthrough: true }) res: Response,
  ) {
    const parsed = LoginSchema.safeParse(body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      throw new BadRequestException(
        firstIssue?.message ?? 'Dữ liệu đăng nhập không hợp lệ',
      );
    }

    const { response, refreshToken } = await this.authService.login(parsed.data);
    res.cookie(REFRESH_COOKIE_NAME, refreshToken, this.getRefreshCookieOptions());
    return response;
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Làm mới Access Token từ HttpOnly Refresh Cookie' })
  @ApiResponse({ status: 200, description: 'Cấp lại Access Token thành công' })
  @ApiResponse({ status: 401, description: 'Refresh token không hợp lệ' })
  async refresh(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const cookies = req.cookies as Record<string, string> | undefined;
    const token = cookies?.[REFRESH_COOKIE_NAME];
    const { response, refreshToken } = await this.authService.refresh(token);
    res.cookie(REFRESH_COOKIE_NAME, refreshToken, this.getRefreshCookieOptions());
    return response;
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Đăng xuất và xóa Refresh Token cookie' })
  @ApiResponse({ status: 200, description: 'Đăng xuất thành công' })
  logout(@Res({ passthrough: true }) res: Response) {
    const { maxAge: _maxAge, ...clearOptions } = this.getRefreshCookieOptions();
    res.clearCookie(REFRESH_COOKIE_NAME, clearOptions);
    return { message: 'Đăng xuất thành công' };
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Lấy thông tin người dùng hiện tại' })
  @ApiResponse({ status: 200, description: 'Thông tin người dùng đang đăng nhập' })
  @ApiResponse({ status: 401, description: 'Chưa xác thực' })
  me(@CurrentUser() user: AuthUserDto): AuthUserDto {
    return user;
  }

  private getRefreshCookieOptions(): CookieOptions {
    return {
      httpOnly: true,
      sameSite: 'strict',
      secure: process.env.NODE_ENV === 'production',
      path: '/auth',
      maxAge: REFRESH_COOKIE_MAX_AGE_MS,
    };
  }
}
