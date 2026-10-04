import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsBoolean, IsOptional } from 'class-validator';

export class UpdateTelegramSettingsDto {
  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  botToken?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  chatId?: string;

  @ApiProperty({ required: false })
  @IsBoolean()
  @IsOptional()
  enabled?: boolean;

  @ApiProperty({ required: false })
  @IsBoolean()
  @IsOptional()
  onSuccess?: boolean;

  @ApiProperty({ required: false })
  @IsBoolean()
  @IsOptional()
  onFailure?: boolean;

  @ApiProperty({ required: false })
  @IsBoolean()
  @IsOptional()
  onStart?: boolean;
}

