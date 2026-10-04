import { Controller, Post, Param, Body, Headers, HttpCode, HttpException, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { PrismaService } from '../prisma/prisma.service';
import * as crypto from 'crypto';

@ApiTags('webhooks')
@Controller('webhook')
export class WebhooksController {
  constructor(
    private prisma: PrismaService,
    @InjectQueue('pipeline') private pipelineQueue: Queue,
  ) {}

  @Post(':uuid')
  @HttpCode(200)
  @ApiOperation({ summary: 'GitHub webhook endpoint' })
  async handleWebhook(
    @Param('uuid') uuid: string,
    @Body() body: any,
    @Headers('x-hub-signature-256') signature: string,
  ) {
    const container = await this.prisma.container.findUnique({
      where: { uuid },
    });

    if (!container) {
      throw new HttpException('Container not found', HttpStatus.NOT_FOUND);
    }

    // Verify HMAC signature
    if (signature) {
      const hmac = crypto.createHmac('sha256', container.secret);
      const digest = 'sha256=' + hmac.update(JSON.stringify(body)).digest('hex');
      if (signature !== digest) {
        throw new HttpException('Invalid signature', HttpStatus.UNAUTHORIZED);
      }
    }

    // Check if it's a push or PR event
    const event = body.ref || body.pull_request;
    if (!event) {
      return { message: 'Event ignored' };
    }

    // Check branch
    const branch = body.ref?.replace('refs/heads/', '') || body.pull_request?.head?.ref;
    if (branch !== container.githubBranch) {
      return { message: 'Branch mismatch, ignored' };
    }

    // Trigger pipeline
    const pipeline = await this.prisma.pipeline.create({
      data: {
        containerId: container.id,
        ownerId: container.ownerId,
        status: 'PENDING',
      },
    });

    // Queue pipeline job
    await this.pipelineQueue.add('deploy', {
      pipelineId: pipeline.id,
      containerId: container.id,
    });

    return { message: 'Pipeline triggered', pipelineId: pipeline.id };
  }
}

