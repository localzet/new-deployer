import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsEnum } from 'class-validator';
import { TeamUserRole } from '@prisma/client';

export class AddMemberDto {
  @ApiProperty()
  @IsString()
  userId: string;

  @ApiProperty({ enum: TeamUserRole })
  @IsEnum(TeamUserRole)
  role: TeamUserRole;
}

