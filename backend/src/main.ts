// ============================================================
// main.ts - The starting point of the backend application.
// When you run "npm run start:dev", NestJS starts from here.
// ============================================================
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Allow the frontend (running on a different port) to call this API.
  app.enableCors();

  // Automatically validate incoming request data using DTO classes
  // (for example: email must be a valid email, password not empty).
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

  const port = process.env.PORT || 3000;
  await app.listen(port);
  console.log(`Aru Care Hospital API is running on http://localhost:${port}`);
}

bootstrap();
