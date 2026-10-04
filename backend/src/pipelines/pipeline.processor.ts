import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { TelegramService } from '../telegram/telegram.service';
import { exec } from 'child_process';
import { promisify } from 'util';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import axios from 'axios';

const execAsync = promisify(exec);

@Processor('pipeline')
@Injectable()
export class PipelineProcessor extends WorkerHost {
  private readonly logger = new Logger(PipelineProcessor.name);
  private readonly logDir = join(process.cwd(), 'pipeline-logs');

  constructor(
    private prisma: PrismaService,
    private telegramService: TelegramService,
  ) {
    super();
    this.ensureLogDir();
  }

  private async ensureLogDir() {
    try {
      await mkdir(this.logDir, { recursive: true });
    } catch (error) {
      // Directory might already exist
    }
  }

  async process(job: Job) {
    const { pipelineId, containerId } = job.data;
    const logFile = join(this.logDir, `${pipelineId}.log`);

    try {
      // Update pipeline status
      await this.prisma.pipeline.update({
        where: { id: pipelineId },
        data: {
          status: 'RUNNING',
          startedAt: new Date(),
        },
      });

      const container = await this.prisma.container.findUnique({
        where: { id: containerId },
        include: {
          project: true,
        },
      });

      if (!container) {
        throw new Error('Container not found');
      }

      // Notify start
      await this.telegramService.notifyPipelineStart(container, pipelineId);

      // Determine GitHub token (container -> project -> none)
      const githubToken = container.githubToken || container.project.githubToken;
      const cloneDir = join(process.cwd(), 'tmp', pipelineId);

      // Step 1: Clone repository
      await this.executeStep(pipelineId, 'clone', async () => {
        const repoUrl = this.buildRepoUrl(container.githubRepo, githubToken);
        await execAsync(`rm -rf ${cloneDir}`);
        await execAsync(`git clone -b ${container.githubBranch} ${repoUrl} ${cloneDir}`);
        return { cloneDir };
      }, logFile);

      // Step 2: Build Docker image
      await this.executeStep(pipelineId, 'build', async () => {
        await execAsync(`docker build -t ${container.dockerImageName} ${cloneDir}`);
        return {};
      }, logFile);

      // Step 3: Call Portainer webhook
      await this.executeStep(pipelineId, 'deploy', async () => {
        const webhookUrl = `${container.portainerWebhook}?pullimage=false`;
        await axios.post(webhookUrl);
        return {};
      }, logFile);

      // Success
      await this.prisma.pipeline.update({
        where: { id: pipelineId },
        data: {
          status: 'SUCCESS',
          finishedAt: new Date(),
          logFile,
        },
      });

      await this.telegramService.notifyPipelineSuccess(container, pipelineId);

      // Cleanup
      try {
        await execAsync(`rm -rf ${cloneDir}`);
      } catch (error) {
        this.logger.warn(`Failed to cleanup ${cloneDir}`);
      }
    } catch (error) {
      this.logger.error(`Pipeline ${pipelineId} failed:`, error);

      await this.prisma.pipeline.update({
        where: { id: pipelineId },
        data: {
          status: 'FAILED',
          finishedAt: new Date(),
          logFile,
        },
      });

      const container = await this.prisma.container.findUnique({
        where: { id: containerId },
      });

      if (container) {
        await this.telegramService.notifyPipelineFailure(container, pipelineId, error.message);
      }
    }
  }

  private async executeStep(
    pipelineId: string,
    stepName: string,
    action: () => Promise<any>,
    logFile: string,
  ) {
    const step = await this.prisma.pipelineStep.create({
      data: {
        pipelineId,
        name: stepName,
        status: 'RUNNING',
        startedAt: new Date(),
      },
    });

    const log = (message: string) => {
      const timestamp = new Date().toISOString();
      const logMessage = `[${timestamp}] [${stepName}] ${message}\n`;
      writeFile(logFile, logMessage, { flag: 'a' }).catch(() => {});
    };

    try {
      log(`Starting ${stepName}...`);
      const result = await action();
      log(`${stepName} completed successfully`);

      await this.prisma.pipelineStep.update({
        where: { id: step.id },
        data: {
          status: 'SUCCESS',
          finishedAt: new Date(),
          output: JSON.stringify(result),
        },
      });
    } catch (error) {
      log(`Error in ${stepName}: ${error.message}`);
      await this.prisma.pipelineStep.update({
        where: { id: step.id },
        data: {
          status: 'FAILED',
          finishedAt: new Date(),
          output: error.message,
        },
      });
      throw error;
    }
  }

  private buildRepoUrl(repo: string, token?: string): string {
    if (token) {
      // Extract owner/repo from various formats
      const match = repo.match(/(?:https?:\/\/)?(?:github\.com\/)?([^\/]+)\/([^\/]+?)(?:\.git)?$/);
      if (match) {
        const [, owner, repoName] = match;
        return `https://${token}@github.com/${owner}/${repoName}.git`;
      }
    }
    return repo.startsWith('http') ? repo : `https://github.com/${repo}.git`;
  }
}

