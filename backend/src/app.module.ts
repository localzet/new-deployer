import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { TeamsModule } from './teams/teams.module';
import { ProjectsModule } from './projects/projects.module';
import { ContainersModule } from './containers/containers.module';
import { PipelinesModule } from './pipelines/pipelines.module';
import { WebhooksModule } from './webhooks/webhooks.module';
import { TelegramModule } from './telegram/telegram.module';
import { SetupModule } from './setup/setup.module';
import { BullModule } from '@nestjs/bullmq';
import { Redis } from 'ioredis';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    BullModule.forRootAsync({
      useFactory: () => {
        const redis = new Redis({
          host: process.env.REDIS_HOST || 'localhost',
          port: parseInt(process.env.REDIS_PORT || '6379'),
        });
        return {
          connection: redis,
        };
      },
    }),
    PrismaModule,
    AuthModule,
    UsersModule,
    TeamsModule,
    ProjectsModule,
    ContainersModule,
    PipelinesModule,
    WebhooksModule,
    TelegramModule,
    SetupModule,
  ],
})
export class AppModule {}

