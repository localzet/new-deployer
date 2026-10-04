import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateContainerDto } from './dto/create-container.dto';
import { UpdateContainerDto } from './dto/update-container.dto';

@Injectable()
export class ContainersService {
  constructor(private prisma: PrismaService) {}

  async canAccessContainer(containerId: string, userId: string, userRole: string): Promise<boolean> {
    if (userRole === 'ADMIN') return true;

    const container = await this.prisma.container.findUnique({
      where: { id: containerId },
      include: {
        project: {
          include: {
            team: {
              include: {
                members: true,
              },
            },
          },
        },
        team: {
          include: {
            members: true,
          },
        },
      },
    });

    if (!container) return false;
    if (container.ownerId === userId) return true;
    if (container.teamId && container.team?.members.some(m => m.userId === userId)) return true;
    if (container.project.teamId && container.project.team?.members.some(m => m.userId === userId)) return true;

    return false;
  }

  async create(userId: string, createContainerDto: CreateContainerDto) {
    return this.prisma.container.create({
      data: {
        ...createContainerDto,
        ownerId: userId,
      },
      include: {
        project: true,
        owner: {
          select: {
            id: true,
            email: true,
          },
        },
        team: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });
  }

  async findAll(userId: string, userRole: string) {
    if (userRole === 'ADMIN') {
      return this.prisma.container.findMany({
        include: {
          project: true,
          owner: {
            select: {
              id: true,
              email: true,
            },
          },
          team: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      });
    }

    return this.prisma.container.findMany({
      where: {
        OR: [
          { ownerId: userId },
          { teamId: { not: null }, team: { members: { some: { userId } } } },
          { project: { teamId: { not: null }, team: { members: { some: { userId } } } } },
        ],
      },
      include: {
        project: true,
        owner: {
          select: {
            id: true,
            email: true,
          },
        },
        team: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });
  }

  async findOne(id: string, userId: string, userRole: string) {
    const canAccess = await this.canAccessContainer(id, userId, userRole);
    if (!canAccess) {
      throw new ForbiddenException('Access denied');
    }

    const container = await this.prisma.container.findUnique({
      where: { id },
      include: {
        project: true,
        owner: {
          select: {
            id: true,
            email: true,
          },
        },
        team: {
          select: {
            id: true,
            name: true,
          },
        },
        pipelines: {
          orderBy: {
            createdAt: 'desc',
          },
          take: 10,
        },
      },
    });

    if (!container) {
      throw new NotFoundException('Container not found');
    }

    return container;
  }

  async findByUuid(uuid: string) {
    return this.prisma.container.findUnique({
      where: { uuid },
    });
  }

  async update(id: string, userId: string, userRole: string, updateContainerDto: UpdateContainerDto) {
    const canAccess = await this.canAccessContainer(id, userId, userRole);
    if (!canAccess) {
      throw new ForbiddenException('Access denied');
    }

    return this.prisma.container.update({
      where: { id },
      data: updateContainerDto,
    });
  }

  async remove(id: string, userId: string, userRole: string) {
    const canAccess = await this.canAccessContainer(id, userId, userRole);
    if (!canAccess) {
      throw new ForbiddenException('Access denied');
    }

    return this.prisma.container.delete({
      where: { id },
    });
  }
}

