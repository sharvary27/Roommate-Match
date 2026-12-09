import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.enableCors();
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,            // strip fields not in the DTO
      forbidNonWhitelisted: true, // error if extra fields are sent
      transform: true,            // turn "5" into 5 based on DTO types
    }),
  );

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();