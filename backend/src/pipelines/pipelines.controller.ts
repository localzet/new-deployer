import { Controller, Get, Post, Param, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { PipelinesService } from './pipelines.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('pipelines')
@Controller('pipelines')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class PipelinesController {
  constructor(private readonly pipelinesService: PipelinesService) {}

  @Get('container/:containerId')
  @ApiOperation({ summary: 'Get all pipelines for container' })
  findAll(@Request() req, @Param('containerId') containerId: string) {
    return this.pipelinesService.findAll(containerId, req.user.id, req.user.role);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get pipeline by id' })
  findOne(@Request() req, @Param('id') id: string) {
    return this.pipelinesService.findOne(id, req.user.id, req.user.role);
  }

  @Post('container/:containerId/trigger')
  @ApiOperation({ summary: 'Trigger pipeline manually' })
  trigger(@Request() req, @Param('containerId') containerId: string) {
    return this.pipelinesService.trigger(containerId, req.user.id, req.user.role);
  }
}

