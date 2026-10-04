import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength, IsOptional } from 'class-validator';

export class UpdateContainerDto {
  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  githubRepo?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  githubBranch?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  githubToken?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  dockerImageName?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  portainerWebhook?: string;
}

