import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';
import { AppModule } from './app.module';
import { PrismaService } from './prisma/prisma.service';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  const configService = app.get(ConfigService);
  const port = configService.get('PORT') || 3000;
  const frontendUrl = configService.get('FRONTEND_URL') || 'http://localhost:5173';

  // CORS
  app.enableCors({
    origin: frontendUrl,
    credentials: true,
  });

  // Global prefix
  app.setGlobalPrefix('api');

  // Validation
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
    }),
  );

  // Serve static files (frontend) - only in production
  if (process.env.NODE_ENV === 'production') {
    app.useStaticAssets(join(__dirname, '..', '..', 'frontend', 'dist'), {
      index: false,
      prefix: '/',
    });

    // Serve index.html for all routes (SPA) - but not for API routes
    app.getHttpAdapter().get('*', (req, res, next) => {
      if (req.url.startsWith('/api')) {
        return next();
      }
      res.sendFile(join(__dirname, '..', '..', 'frontend', 'dist', 'index.html'));
    });
  }

  // Swagger
  const config = new DocumentBuilder()
    .setTitle('Deployer API')
    .setDescription('Multi-user CI/CD service by Localzet Group')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  // Check if setup is required
  const prismaService = app.get(PrismaService);
  const userCount = await prismaService.user.count();
  if (userCount === 0) {
    console.log('');
    console.log('⚠️  No users found in database!');
    console.log('📝 Setup required:');
    console.log('   1. Run seed: npm run prisma:seed');
    console.log('   2. Or use API: POST /api/setup/first-admin');
    console.log('   3. Or visit: http://localhost:' + port + '/setup');
    console.log('');
  }

  await app.listen(port);
  console.log(`🚀 Application is running on: http://localhost:${port}`);
  console.log(`📚 Swagger docs: http://localhost:${port}/api/docs`);
}

bootstrap();
