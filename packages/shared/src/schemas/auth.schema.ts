import { z } from 'zod';
import { UserRole } from '../enums';

export const LoginSchema = z.object({
  username: z
    .string({ required_error: 'Vui lòng nhập tên đăng nhập' })
    .trim()
    .min(3, 'Tên đăng nhập tối thiểu 3 ký tự')
    .max(50, 'Tên đăng nhập tối đa 50 ký tự'),
  password: z
    .string({ required_error: 'Vui lòng nhập mật khẩu' })
    .min(6, 'Mật khẩu tối thiểu 6 ký tự')
    .max(100, 'Mật khẩu tối đa 100 ký tự'),
});

export type LoginDto = z.infer<typeof LoginSchema>;

export const AuthUserSchema = z.object({
  id: z.string().uuid(),
  username: z.string(),
  fullName: z.string(),
  role: z.nativeEnum(UserRole),
  orgUnitId: z.number().int().nullable(),
});

export type AuthUserDto = z.infer<typeof AuthUserSchema>;

export interface LoginResponseDto {
  accessToken: string;
  user: AuthUserDto;
}
