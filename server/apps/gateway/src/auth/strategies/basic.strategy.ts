import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { ServiceConfig } from '../../config/service.config';

@Injectable()
export class BasicStrategy {
    constructor(private readonly httpService: HttpService) { }
    /**
     * Get a Basic auth token from the service
     * @param serviceConfig - The service configuration
     * @returns The Basic auth token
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
                `Failed to get Basic auth token from ${serviceConfig.name}: ${error.message}`,
            );
        }
    }

    /**
     * Get the Basic auth header
     * @param token - The Basic auth token
     * @param serviceConfig - The service configuration
     * @returns The Basic auth header object
     */
    getAuthHeader(token: string, serviceConfig: ServiceConfig): Record<string, string> {
        const headerName = serviceConfig.authHeaderName || 'Authorization';
        return { [headerName]: token };
    }
}

