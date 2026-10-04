import { Module } from '@nestjs/common';
import { PipelinesService } from './pipelines.service';
import { PipelinesController } from './pipelines.controller';
import { PrismaModule } from '../prisma/prisma.module';
import { PipelineProcessor } from './pipeline.processor';
import { BullModule } from '@nestjs/bullmq';

@Module({
  imports: [
    PrismaModule,
    BullModule.registerQueue({
      name: 'pipeline',
    }),
  ],
  controllers: [PipelinesController],
  providers: [PipelinesService, PipelineProcessor],
  exports: [PipelinesService],
})
export class PipelinesModule {}

