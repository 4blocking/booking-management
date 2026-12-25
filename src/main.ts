import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { appConfiguration } from './appconfig';
import { AppModule } from './modules/application.module';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  appConfiguration(app);
  app.disable('x-powered-by');
  app.enableShutdownHooks();

  const port = app.get(ConfigService).get<string>('PORT', '3000');
  await app.listen(port);

  const server = app.getHttpServer();
  server.keepAliveTimeout = 65_000;
  server.headersTimeout = 66_000;
}

void bootstrap();
