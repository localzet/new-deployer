import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTeamDto } from './dto/create-team.dto';
import { UpdateTeamDto } from './dto/update-team.dto';
import { AddMemberDto } from './dto/add-member.dto';

@Injectable()
export class TeamsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, createTeamDto: CreateTeamDto) {
    return this.prisma.team.create({
      data: {
        ...createTeamDto,
        ownerId: userId,
      },
      include: {
        owner: {
          select: {
            id: true,
            email: true,
          },
        },
        members: {
          include: {
            user: {
              select: {
                id: true,
                email: true,
              },
            },
          },
        },
      },
    });
  }

  async findAll(userId: string, userRole: string) {
    if (userRole === 'ADMIN') {
      return this.prisma.team.findMany({
        include: {
          owner: {
            select: {
              id: true,
              email: true,
            },
          },
          members: {
            include: {
              user: {
                select: {
                  id: true,
                  email: true,
                },
              },
            },
          },
        },
      });
    }

    return this.prisma.team.findMany({
      where: {
        OR: [
          { ownerId: userId },
          { members: { some: { userId } } },
        ],
      },
      include: {
        owner: {
          select: {
            id: true,
            email: true,
          },
        },
        members: {
          include: {
            user: {
              select: {
                id: true,
                email: true,
              },
            },
          },
        },
      },
    });
  }

  async findOne(id: string, userId: string, userRole: string) {
    const team = await this.prisma.team.findUnique({
      where: { id },
      include: {
        owner: {
          select: {
            id: true,
            email: true,
          },
        },
        members: {
          include: {
            user: {
              select: {
                id: true,
                email: true,
              },
            },
          },
        },
      },
    });

    if (!team) {
      throw new NotFoundException('Team not found');
    }

    if (userRole !== 'ADMIN' && team.ownerId !== userId && !team.members.some(m => m.userId === userId)) {
      throw new ForbiddenException('Access denied');
    }

    return team;
  }

  async update(id: string, userId: string, userRole: string, updateTeamDto: UpdateTeamDto) {
    const team = await this.findOne(id, userId, userRole);
    if (userRole !== 'ADMIN' && team.ownerId !== userId) {
      throw new ForbiddenException('Only owner can update team');
    }

    return this.prisma.team.update({
      where: { id },
      data: updateTeamDto,
    });
  }

  async addMember(id: string, userId: string, userRole: string, addMemberDto: AddMemberDto) {
    const team = await this.findOne(id, userId, userRole);
    if (userRole !== 'ADMIN' && team.ownerId !== userId) {
      throw new ForbiddenException('Only owner can add members');
    }

    return this.prisma.teamUser.create({
      data: {
        teamId: id,
        userId: addMemberDto.userId,
        role: addMemberDto.role,
      },
    });
  }

  async removeMember(teamId: string, memberId: string, userId: string, userRole: string) {
    const team = await this.findOne(teamId, userId, userRole);
    if (userRole !== 'ADMIN' && team.ownerId !== userId) {
      throw new ForbiddenException('Only owner can remove members');
    }

    return this.prisma.teamUser.delete({
      where: {
        teamId_userId: {
          teamId,
          userId: memberId,
        },
      },
    });
  }
}

