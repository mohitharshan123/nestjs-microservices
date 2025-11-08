import { Controller, UseInterceptors } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { GatewayService } from './gateway.service';
import { AuthInterceptor } from './interceptors/auth-interceptor';

@Controller()
export class GatewayController {
  constructor(private readonly gatewayService: GatewayService) { }

  @MessagePattern('get_users')
  @UseInterceptors(AuthInterceptor)
  async getUsers(
    @Payload() data: {
      serviceName: string;
      authHeader?: Record<string, string>;
      serviceConfig?: any;
    },
  ) {
    if (!data.authHeader || !data.serviceConfig) {
      throw new Error('Auth interceptor must be enabled - authHeader and serviceConfig are required');
    }

    try {
      const result = await this.gatewayService.getUsers(
        data.serviceName,
        data.authHeader,
        data.serviceConfig,
      );
      return result;
    } catch (error: any) {
      throw error;
    }
  }

  @MessagePattern('check_connection')
  async checkConnection(@Payload() data: { serviceName: string }) {
    return this.gatewayService.checkConnection(data.serviceName);
  }
}
