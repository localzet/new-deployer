import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ContainersService } from './containers.service';
import { CreateContainerDto } from './dto/create-container.dto';
import { UpdateContainerDto } from './dto/update-container.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('containers')
@Controller('containers')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ContainersController {
  constructor(private readonly containersService: ContainersService) {}

  @Post()
  @ApiOperation({ summary: 'Create container' })
  create(@Request() req, @Body() createContainerDto: CreateContainerDto) {
    return this.containersService.create(req.user.id, createContainerDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all containers' })
  findAll(@Request() req) {
    return this.containersService.findAll(req.user.id, req.user.role);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get container by id' })
  findOne(@Request() req, @Param('id') id: string) {
    return this.containersService.findOne(id, req.user.id, req.user.role);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update container' })
  update(@Request() req, @Param('id') id: string, @Body() updateContainerDto: UpdateContainerDto) {
    return this.containersService.update(id, req.user.id, req.user.role, updateContainerDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete container' })
  remove(@Request() req, @Param('id') id: string) {
    return this.containersService.remove(id, req.user.id, req.user.role);
  }
}

