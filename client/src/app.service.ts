import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { catchError, firstValueFrom, timeout } from 'rxjs';

@Injectable()
export class AppService implements OnModuleInit {
  constructor(
    @Inject('GATEWAY_SERVICE') private readonly gatewayClient: ClientProxy,
  ) { }

  async onModuleInit() {
    try {
      console.log('[Client] Connecting to Gateway TCP service...');
      await this.gatewayClient.connect();
      console.log('[Client] Successfully connected to Gateway TCP service');
    } catch (error: any) {
      console.error('[Client] Failed to connect to Gateway TCP service:', error);
    }
  }
  /**
   * Get users from a service
   * @param serviceName - The name of the service to get users from
   * @returns The users from the service
   */
  async getUsers(serviceName: string): Promise<any> {
    try {
      const response = await firstValueFrom(
        this.gatewayClient.send('get_users', { serviceName }).pipe(
          timeout(10000),
          catchError((error) => {
            console.error(`[Client] TCP send error:`, {
              message: error.message,
              code: error.code,
              name: error.name,
            });
            throw error;
          })
        ),
      );
      console.log(`[Client] Successfully received response from ${serviceName}`);
      return response;
    } catch (error: any) {
      console.error(`[Client] Error getting users from ${serviceName}:`, {
        message: error.message,
        code: error.code,
        status: error.status,
        statusCode: error.statusCode,
        name: error.name,
        stack: error.stack,
      });
      throw new Error(
        `Failed to get users from ${serviceName}: ${error.message}`,
      );
    }
  }
 
  /**
   * Check if a service is connected
   * @param serviceName - The name of the service to check the connection of
   * @returns True if the service is connected, false otherwise
   */
  async checkConnection(serviceName: string): Promise<{ connected: boolean; serviceName: string }> {
    try {
      const response = await firstValueFrom(
        this.gatewayClient.send('check_connection', { serviceName }),
      );
      return response;
    } catch (error: any) {
      throw new Error(
        `Failed to check connection for ${serviceName}: ${error.message}`,
      );
    }
  }
}
