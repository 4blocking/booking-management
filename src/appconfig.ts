import { INestApplication, LogLevel, StandardSchemaValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

// Nest's levels, from most to least severe. Nest calls "info" "log".
const LOG_LEVELS: LogLevel[] = ['fatal', 'error', 'warn', 'log', 'debug', 'verbose'];

export function resolveLogLevels(level: string = 'info'): LogLevel[] {
  const nestLevel = level === 'info' ? 'log' : level;
  const index = LOG_LEVELS.indexOf(nestLevel as LogLevel);
  const cutoff = index === -1 ? LOG_LEVELS.indexOf('log') : index;
  return LOG_LEVELS.slice(0, cutoff + 1);
}

export const appConfiguration = (app: INestApplication): void => {
  const config = app.get(ConfigService);
  app.useLogger(resolveLogLevels(config.get<string>('LOG_LEVEL')));
  app.enableCors();
  app.useGlobalPipes(
    new StandardSchemaValidationPipe({
      validateOptions: { libraryOptions: { abortEarly: false } },
    }),
  );
};
