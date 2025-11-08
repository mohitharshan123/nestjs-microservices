import { Controller, Get, Param, HttpException, HttpStatus } from '@nestjs/common';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) { }

  /**
   * Get users from a service
   * @param serviceName - The name of the service to get users from
   * @returns The users from the service
   */
  @Get('users/:serviceName')
  async getUsers(@Param('serviceName') serviceName: string) {
    try {
      console.log(`[Client Controller] GET /users/${serviceName}`);
      const users = await this.appService.getUsers(serviceName);
      return {
        success: true,
        data: users,
      };
    } catch (error: any) {
      throw new HttpException(
        {
          success: false,
          message: error.message,
          error: error.message,
          details: process.env.NODE_ENV === 'development' ? error.stack : undefined,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * Check if a service is connected
   * @param serviceName - The name of the service to check the connection of
   * @returns True if the service is connected, false otherwise
   */
  @Get('connection/:serviceName')
  async checkConnection(@Param('serviceName') serviceName: string) {
    try {
      const status = await this.appService.checkConnection(serviceName);
      return {
        success: true,
        data: status,
        message: status.connected
          ? `Connected to ${serviceName}`
          : `Not connected to ${serviceName}`,
      };
    } catch (error: any) {
      throw new HttpException(
        {
          success: false,
          message: error.message,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * Health check
   * @returns The health of the service
   */
  @Get('health/:serviceName')
  async healthCheck(@Param('serviceName') serviceName: string) {
    try {
      const testResponse = await this.appService.checkConnection(serviceName);
      return {
        status: 'healthy',
        gateway: {
          connected: true,
          tcpPort: process.env.GATEWAY_TCP_PORT || '3001',
          host: process.env.GATEWAY_HOST || 'localhost',
        },
        testConnection: testResponse,
      };
    } catch (error: any) {
      return {
        status: 'unhealthy',
        gateway: {
          connected: false,
          error: error.message,
          tcpPort: process.env.GATEWAY_TCP_PORT || '3001',
          host: process.env.GATEWAY_HOST || 'localhost',
        },
      };
    }
  }

  /**
   * Get info about the service
   * @returns The info about the service
   */
  @Get()
  getInfo() {
    return {
      message: 'Client API for Gateway Microservice',
      endpoints: {
        'GET /': 'This info endpoint',
        'GET /users/:serviceName': 'Get users from specified service (jwt-service or basic-service)',
        'GET /connection/:serviceName': 'Check connection status for specified service (jwt-service or basic-service)',
        'GET /health/:serviceName': 'Health check for specified service (jwt-service or basic-service)',
      },
    };
  }
}
