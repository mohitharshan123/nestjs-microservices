import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { AuthModule } from './auth/auth.module';
import { GatewayController } from './gateway.controller';
import { GatewayService } from './gateway.service';
import { AuthInterceptor } from './interceptors/auth-interceptor';
import { TokenModule } from './token/token.module';

@Module({
  imports: [
    AuthModule,
    TokenModule,
    ClientsModule.register([
      {
        name: 'ENGINE_SERVICE',
        transport: Transport.TCP,
        options: {
          host: process.env.ENGINE_HOST || 'localhost',
          port: parseInt(process.env.ENGINE_PORT || '3002'),
        },
      },
    ]),
  ],
  controllers: [GatewayController],
  providers: [GatewayService, AuthInterceptor],
})
export class GatewayModule { }
