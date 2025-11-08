import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { EngineModule } from './engine.module';

async function bootstrap() {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    EngineModule,
    {
      transport: Transport.TCP,
      options: {
        host: '0.0.0.0',
        port: parseInt(process.env.ENGINE_PORT || '3002'),
      },
    },
  );

  await app.listen();
  console.log(`Engine TCP microservice listening on port ${process.env.ENGINE_PORT || 3002}`);
}
bootstrap();
