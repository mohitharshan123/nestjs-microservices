import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { GatewayModule } from './gateway.module';

async function bootstrap() {
  const app = await NestFactory.create(GatewayModule);

  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.TCP,
    options: {
      host: '0.0.0.0',
      port: parseInt(process.env.GATEWAY_TCP_PORT || '3001'),
    },
  });

  await app.startAllMicroservices();

  await app.listen(process.env.GATEWAY_HTTP_PORT || 3000);
  console.log(`Gateway HTTP server listening on port ${process.env.GATEWAY_HTTP_PORT || 3000}`);
  console.log(`Gateway TCP microservice listening on port ${process.env.GATEWAY_TCP_PORT || 3001}`);
}
bootstrap();
