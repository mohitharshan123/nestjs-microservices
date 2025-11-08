import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { firstValueFrom } from 'rxjs';
import { ServiceConfig } from '../config/service.config';

@Injectable()
export class BasicStrategyService {
    constructor(private readonly httpService: HttpService) { }

    /**
     * Call the service
     * @param serviceConfig - The service configuration
     * @param authHeader - The auth header object
     * @param endpoint - The endpoint to call
     * @returns The response from the service
     */
    async callService(
        serviceConfig: ServiceConfig,
        authHeader: Record<string, string>,
        endpoint: string = '/users',
    ): Promise<any> {
        try {
            const response = await firstValueFrom(
                this.httpService.get(`${serviceConfig.baseUrl}${endpoint}`, {
                    headers: authHeader,
                }),
            );
            return response.data;
        } catch (error) {
            if (error.response) {
                throw {
                    status: error.response.status,
                    statusCode: error.response.status,
                    message: error.response.data?.error || error.message,
                };
            }
            throw error;
        }
    }
}

