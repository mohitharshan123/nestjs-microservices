import { Injectable } from '@nestjs/common';
import { getServiceConfig } from '../config/service.config';
import { TokenService } from '../token/token.service';
import { AuthStrategyFactory, AuthHeader } from './auth-strategy.factory';

@Injectable()
export class AuthService {
    constructor(
        private readonly authStrategyFactory: AuthStrategyFactory,
        private readonly tokenService: TokenService,
    ) { }
    /**
     * Get an auth token for a service
     * @param serviceName - The name of the service to get the auth token for
     * @returns The auth token
     */
    async getAuthToken(serviceName: string): Promise<string> {
        const serviceConfig = getServiceConfig(serviceName);
        if (!serviceConfig) {
            throw new Error(`Service not found: ${serviceName}`);
        }

        let token = await this.tokenService.getToken(serviceName);

        if (!token) {
            const strategy = this.authStrategyFactory.getStrategy(
                serviceConfig.authType,
            );
            try {
                token = await strategy.getToken(serviceConfig);
                await this.tokenService.setToken(serviceName, token);
            } catch (error: any) {
                throw error;
            }
        } else {
            console.log(`[Auth Service] Using cached token for ${serviceName}`);
        }

        return token;
    }

    /**
     * Refresh the auth token for a service
     * @param serviceName - The name of the service to refresh the auth token for
     * @returns The refreshed auth token
     */
    async refreshToken(serviceName: string): Promise<string> {
        const serviceConfig = getServiceConfig(serviceName);
        if (!serviceConfig) {
            throw new Error(`Service not found: ${serviceName}`);
        }

        const strategy = this.authStrategyFactory.getStrategy(
            serviceConfig.authType,
        );
        const token = await strategy.getToken(serviceConfig);

        await this.tokenService.setToken(serviceName, token);

        return token;
    }

    /**
     * Get the auth header for a service
     * @param serviceName - The name of the service to get the auth header for
     * @param token - The auth token
     * @returns The auth header object
     */
    getAuthHeader(serviceName: string, token: string): AuthHeader {
        const serviceConfig = getServiceConfig(serviceName);
        if (!serviceConfig) {
            throw new Error(`Service not found: ${serviceName}`);
        }

        const strategy = this.authStrategyFactory.getStrategy(
            serviceConfig.authType,
        );
        return strategy.getAuthHeader(token, serviceConfig);
    }
}

