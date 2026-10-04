import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import axios from 'axios';

@Injectable()
export class TelegramService {
  private readonly logger = new Logger(TelegramService.name);

  constructor(private prisma: PrismaService) {}

  async getSettings() {
    let settings = await this.prisma.telegramSettings.findFirst();
    if (!settings) {
      settings = await this.prisma.telegramSettings.create({
        data: {},
      });
    }
    return settings;
  }

  async updateSettings(data: {
    botToken?: string;
    chatId?: string;
    enabled?: boolean;
    onSuccess?: boolean;
    onFailure?: boolean;
    onStart?: boolean;
  }) {
    let settings = await this.prisma.telegramSettings.findFirst();
    if (!settings) {
      settings = await this.prisma.telegramSettings.create({ data });
    } else {
      settings = await this.prisma.telegramSettings.update({
        where: { id: settings.id },
        data,
      });
    }
    return settings;
  }

  async sendMessage(message: string) {
    const settings = await this.getSettings();
    if (!settings.enabled || !settings.botToken || !settings.chatId) {
      return;
    }

    try {
      await axios.post(`https://api.telegram.org/bot${settings.botToken}/sendMessage`, {
        chat_id: settings.chatId,
        text: message,
        parse_mode: 'HTML',
      });
    } catch (error) {
      this.logger.error('Failed to send Telegram message:', error.message);
    }
  }

  async notifyPipelineSuccess(container: any, pipelineId: string) {
    const settings = await this.getSettings();
    if (!settings.onSuccess) return;

    const message = `
✅ <b>Deployment Successful</b>
📦 Container: ${container.dockerImageName}
🔗 Repo: ${container.githubRepo}
📝 Pipeline: ${pipelineId}
    `.trim();

    await this.sendMessage(message);
  }

  async notifyPipelineFailure(container: any, pipelineId: string, error: string) {
    const settings = await this.getSettings();
    if (!settings.onFailure) return;

    const message = `
❌ <b>Deployment Failed</b>
📦 Container: ${container.dockerImageName}
🔗 Repo: ${container.githubRepo}
📝 Pipeline: ${pipelineId}
⚠️ Error: ${error.substring(0, 200)}
    `.trim();

    await this.sendMessage(message);
  }

  async notifyPipelineStart(container: any, pipelineId: string) {
    const settings = await this.getSettings();
    if (!settings.onStart) return;

    const message = `
🚀 <b>Deployment Started</b>
📦 Container: ${container.dockerImageName}
🔗 Repo: ${container.githubRepo}
📝 Pipeline: ${pipelineId}
    `.trim();

    await this.sendMessage(message);
  }
}

