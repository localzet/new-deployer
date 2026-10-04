import { Controller, Get, Post, Body } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { SetupService } from './setup.service';
import { CreateFirstAdminDto } from './dto/create-first-admin.dto';

@ApiTags('setup')
@Controller('setup')
export class SetupController {
  constructor(private readonly setupService: SetupService) {}

  @Get('status')
  @ApiOperation({ summary: 'Check if setup is required' })
  @ApiResponse({ status: 200, description: 'Returns setup status' })
  async getStatus() {
    const isRequired = await this.setupService.isSetupRequired();
    return {
      setupRequired: isRequired,
      message: isRequired
        ? 'System setup required. Please create the first admin user.'
        : 'System already initialized.',
    };
  }

  @Post('first-admin')
  @ApiOperation({ summary: 'Create first admin user (only if no users exist)' })
  @ApiResponse({ status: 201, description: 'First admin created successfully' })
  @ApiResponse({ status: 400, description: 'System already initialized' })
  async createFirstAdmin(@Body() createFirstAdminDto: CreateFirstAdminDto) {
    const admin = await this.setupService.createFirstAdmin(createFirstAdminDto);
    return {
      message: 'First admin user created successfully',
      user: admin,
    };
  }
}


