import { Controller, Get, Put, Body, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { TelegramService } from './telegram.service';
import { UpdateTelegramSettingsDto } from './dto/update-telegram-settings.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AdminGuard } from '../auth/guards/admin.guard';

@ApiTags('telegram')
@Controller('telegram')
@UseGuards(JwtAuthGuard, AdminGuard)
@ApiBearerAuth()
export class TelegramController {
  constructor(private readonly telegramService: TelegramService) {}

  @Get('settings')
  @ApiOperation({ summary: 'Get Telegram settings (Admin only)' })
  getSettings() {
    return this.telegramService.getSettings();
  }

  @Put('settings')
  @ApiOperation({ summary: 'Update Telegram settings (Admin only)' })
  updateSettings(@Body() updateDto: UpdateTelegramSettingsDto) {
    return this.telegramService.updateSettings(updateDto);
  }
}

