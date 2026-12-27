import { NestFactory } from '@nestjs/core';
import { ApiGatewayModule } from './api-gateway.module';
import { getSessionSecret } from './session';

async function bootstrap() {
  getSessionSecret();
  if (process.env.NODE_ENV === 'production' && !process.env.FRONTEND_ORIGIN)
    throw new Error('FRONTEND_ORIGIN must be configured in production.');
  const app = await NestFactory.create(ApiGatewayModule);
  const origins = (process.env.FRONTEND_ORIGIN ?? 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
  app.enableCors({
    origin: origins,
    credentials: true,
  });
  await app.listen(process.env.port ?? 3002);
  console.log('API Gateway is running...');
  console.log('Listening on port: ', process.env.port ?? 3002);
}
bootstrap();
