import { ApiProperty } from '@nestjs/swagger';
import { IsString, MinLength, IsOptional } from 'class-validator';

export class CreateContainerDto {
  @ApiProperty()
  @IsString()
  projectId: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  teamId?: string;

  @ApiProperty()
  @IsString()
  @MinLength(1)
  githubRepo: string;

  @ApiProperty({ required: false, default: 'main' })
  @IsString()
  @IsOptional()
  githubBranch?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  githubToken?: string;

  @ApiProperty()
  @IsString()
  @MinLength(1)
  dockerImageName: string;

  @ApiProperty()
  @IsString()
  @MinLength(1)
  portainerWebhook: string;
}

