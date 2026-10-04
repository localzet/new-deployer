import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { CreateFirstAdminDto } from './dto/create-first-admin.dto';

@Injectable()
export class SetupService {
  constructor(private prisma: PrismaService) {}

  async isSetupRequired(): Promise<boolean> {
    const userCount = await this.prisma.user.count();
    return userCount === 0;
  }

  async createFirstAdmin(createFirstAdminDto: CreateFirstAdminDto) {
    const userCount = await this.prisma.user.count();
    
    if (userCount > 0) {
      throw new BadRequestException('System already initialized. Please use registration endpoint.');
    }

    const hashedPassword = await bcrypt.hash(createFirstAdminDto.password, 10);

    const admin = await this.prisma.user.create({
      data: {
        email: createFirstAdminDto.email,
        password: hashedPassword,
        role: 'ADMIN',
      },
    });

    const { password: _, ...result } = admin;
    return result;
  }
}


