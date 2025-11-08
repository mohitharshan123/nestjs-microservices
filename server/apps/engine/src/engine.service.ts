import { Injectable } from '@nestjs/common';
import { StrategyFactory } from './strategies/strategy.factory';
import { getServiceConfig } from './config/service.config';

@Injectable()
export class EngineService {
  constructor(private readonly strategyFactory: StrategyFactory) { }

  /**
   * Get users from a service
   * @param serviceName - The name of the service to get users from
   * @param authHeader - The auth header object
   * @param serviceConfig - The service configuration
   * @returns The users from the service
   */
  async getUsers(
    serviceName: string,
    authHeader: Record<string, string>,
    serviceConfig: any,
  ): Promise<any> {
    const config = serviceConfig || getServiceConfig(serviceName);
    if (!config) {
      console.error(`[Engine Service] Service not found: ${serviceName}`);
      throw new Error(`Service not found: ${serviceName}`);
    }

    try {
      const strategy = this.strategyFactory.getStrategy(config.authType);
      const result = await strategy.callService(config, authHeader, '/users');
      return result;
    } catch (error: any) {
      throw error;
    }
  }
}
