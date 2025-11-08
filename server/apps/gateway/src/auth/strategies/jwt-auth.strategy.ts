import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { ServiceConfig } from '../../config/service.config';

@Injectable()
export class JwtAuthStrategy {
    constructor(private readonly httpService: HttpService) { }

    /**
     * Get a JWT auth token from the service
     * @param serviceConfig - The service configuration
     * @returns The JWT auth token
     */
    async getToken(serviceConfig: ServiceConfig): Promise<string> {
        try {
            const response = await firstValueFrom(
                this.httpService.get<{ authToken: string }>(
                    `${serviceConfig.baseUrl}${serviceConfig.tokenEndpoint}`,
                ),
            );
            return response.data.authToken;
        } catch (error: any) {
            throw new Error(
                `Failed to get JWT auth token from ${serviceConfig.name}: ${error.message}`,
            );
        }
    }

    /**
     * Get the JWT auth header
     * @param token - The JWT auth token
     * @param serviceConfig - The service configuration
     * @returns The JWT auth header object
     */
    getAuthHeader(token: string, serviceConfig: ServiceConfig): Record<string, string> {
        const headerName = serviceConfig.authHeaderName || 'Authorization';
        return { [headerName]: token };
    }
}

