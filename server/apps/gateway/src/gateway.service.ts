import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { getServiceConfig } from './config/service.config';
import { TokenService } from './token/token.service';

@Injectable()
export class GatewayService implements OnModuleInit {
  constructor(
    @Inject('ENGINE_SERVICE') private readonly engineClient: ClientProxy,
    private readonly tokenService: TokenService,
  ) { }

  async onModuleInit() {
    try {
      console.log('[Gateway Service] Connecting to Engine TCP service...');
      await this.engineClient.connect();
      console.log('[Gateway Service] Successfully connected to Engine TCP service');
    } catch (error: any) {
      console.error('[Gateway Service] Failed to connect to Engine TCP service:', {
        message: error.message,
        code: error.code,
      });
      // Don't throw - allow service to start but log the error
      // Connection will be retried on first request
    }
  }

  /**
   * Get users from a service
   * @param serviceName - The name of the service to get users from
   * @param authHeader - The auth header object (required, set by interceptor)
   * @param serviceConfig - The service configuration (required, set by interceptor)
   * @returns The users from the service
   */
  async getUsers(
    serviceName: string,
    authHeader: Record<string, string>,
    serviceConfig: any,
  ): Promise<any> {
    if (!serviceConfig) {
      throw new Error(`Service config is required - interceptor must be enabled`);
    }

    if (!authHeader || typeof authHeader !== 'object' || Object.keys(authHeader).length === 0) {
      throw new Error(`Auth header is required - interceptor must be enabled`);
    }

    try {
      try {
        if (!this.engineClient) {
          throw new Error('Engine client is not initialized');
        }
        await this.engineClient.connect();
      } catch (connectError: any) {
        console.error(connectError);
      }

      const response = await firstValueFrom(
        this.engineClient.send('get_users', {
          serviceName,
          authHeader,
          serviceConfig,
        }),
      );
      return response;
    } catch (error: any) {
      const isConnectionError = error.code === 'ECONNREFUSED' ||
        error.code === 'ETIMEDOUT' ||
        error.message?.includes('ECONNREFUSED') ||
        error.message?.includes('connect');

      if (isConnectionError) {
        throw new Error(`Cannot connect to engine service: ${error.message}`);
      }

      // 401 errors are handled by the interceptor, so we just rethrow here
      throw error;
    }
  }

  /**
   * Check if a service is connected
   * @param serviceName - The name of the service to check the connection of
   * @returns True if the service is connected, false otherwise
   */
  async checkConnection(serviceName: string): Promise<{ connected: boolean; serviceName: string }> {
    const serviceConfig = getServiceConfig(serviceName);
    if (!serviceConfig) {
      throw new Error(`Service not found: ${serviceName}`);
    }

    const hasToken = await this.tokenService.hasToken(serviceName);
    return {
      connected: hasToken,
      serviceName,
    };
  }
}
