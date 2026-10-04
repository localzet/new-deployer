import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { PrismaService } from '../prisma/prisma.service';
import { ContainersService } from '../containers/containers.service';

@Injectable()
export class PipelinesService {
  constructor(
    private prisma: PrismaService,
    private containersService: ContainersService,
    @InjectQueue('pipeline') private pipelineQueue: Queue,
  ) {}

  async findAll(containerId: string, userId: string, userRole: string) {
    const canAccess = await this.containersService.canAccessContainer(containerId, userId, userRole);
    if (!canAccess) {
      throw new ForbiddenException('Access denied');
    }

    return this.prisma.pipeline.findMany({
      where: { containerId },
      include: {
        steps: {
          orderBy: {
            createdAt: 'asc',
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(id: string, userId: string, userRole: string) {
    const pipeline = await this.prisma.pipeline.findUnique({
      where: { id },
      include: {
        container: true,
        steps: {
          orderBy: {
            createdAt: 'asc',
          },
        },
      },
    });

    if (!pipeline) {
      throw new NotFoundException('Pipeline not found');
    }

    const canAccess = await this.containersService['canAccessContainer'](
      pipeline.containerId,
      userId,
      userRole,
    );
    if (!canAccess) {
      throw new ForbiddenException('Access denied');
    }

    return pipeline;
  }

  async trigger(containerId: string, userId: string, userRole: string) {
    const canAccess = await this.containersService.canAccessContainer(containerId, userId, userRole);
    if (!canAccess) {
      throw new ForbiddenException('Access denied');
    }

    const container = await this.prisma.container.findUnique({
      where: { id: containerId },
    });

    if (!container) {
      throw new NotFoundException('Container not found');
    }

    const pipeline = await this.prisma.pipeline.create({
      data: {
        containerId,
        ownerId: userId,
        status: 'PENDING',
      },
    });

    await this.pipelineQueue.add('deploy', {
      pipelineId: pipeline.id,
      containerId,
    });

    return pipeline;
  }
}

