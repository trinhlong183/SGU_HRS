import { ApiProperty } from '@nestjs/swagger';

export class LoginSwaggerDto {
  @ApiProperty({ example: 'admin', description: 'Tên đăng nhập' })
  username!: string;

  @ApiProperty({ example: 'Admin@123', description: 'Mật khẩu' })
  password!: string;
}
