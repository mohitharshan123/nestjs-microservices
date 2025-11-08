import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { EngineService } from './engine.service';

@Controller()
export class EngineController {
  constructor(private readonly engineService: EngineService) { }

  /**
   * Get users from a service
   * @param data - The data containing the service name, auth header, and service configuration
   * @returns The users from the service
   */
  @MessagePattern('get_users')
  async getUsers(
    @Payload()
    data: {
      serviceName: string;
      authHeader: Record<string, string>;
      serviceConfig: any;
    },
  ) {
    try {
      if (!data || !data.serviceName) {
        throw new Error('Invalid request: serviceName is required');
      }

      const result = await this.engineService.getUsers(
        data.serviceName,
        data.authHeader,
        data.serviceConfig,
      );
      return result;
    } catch (error: any) {
      throw error;
    }
  }
}
