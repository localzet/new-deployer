import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength } from 'class-validator';

export class CreateFirstAdminDto {
  @ApiProperty({ example: 'admin@localzet.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ minLength: 6, example: 'securePassword123' })
  @IsString()
  @MinLength(6)
  password: string;
}


