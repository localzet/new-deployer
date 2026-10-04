import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';

@Injectable()
export class ProjectsService {
  constructor(private prisma: PrismaService) {}

  private async canAccessProject(projectId: string, userId: string, userRole: string): Promise<boolean> {
    if (userRole === 'ADMIN') return true;

    const project = await this.prisma.project.findUnique({
      where: { id: projectId },
      include: {
        team: {
          include: {
            members: true,
          },
        },
      },
    });

    if (!project) return false;
    if (project.ownerId === userId) return true;
    if (project.teamId && project.team?.members.some(m => m.userId === userId)) return true;

    return false;
  }

  async create(userId: string, createProjectDto: CreateProjectDto) {
    return this.prisma.project.create({
      data: {
        ...createProjectDto,
        ownerId: userId,
      },
      include: {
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
      return this.prisma.project.findMany({
        include: {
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

    return this.prisma.project.findMany({
      where: {
        OR: [
          { ownerId: userId },
          { team: { members: { some: { userId } } } },
        ],
      },
      include: {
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
    const canAccess = await this.canAccessProject(id, userId, userRole);
    if (!canAccess) {
      throw new ForbiddenException('Access denied');
    }

    const project = await this.prisma.project.findUnique({
      where: { id },
      include: {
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
        containers: true,
      },
    });

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    return project;
  }

  async update(id: string, userId: string, userRole: string, updateProjectDto: UpdateProjectDto) {
    const canAccess = await this.canAccessProject(id, userId, userRole);
    if (!canAccess) {
      throw new ForbiddenException('Access denied');
    }

    return this.prisma.project.update({
      where: { id },
      data: updateProjectDto,
    });
  }

  async remove(id: string, userId: string, userRole: string) {
    const canAccess = await this.canAccessProject(id, userId, userRole);
    if (!canAccess) {
      throw new ForbiddenException('Access denied');
    }

    return this.prisma.project.delete({
      where: { id },
    });
  }
}

