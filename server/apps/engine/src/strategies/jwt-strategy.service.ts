import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { RpcException } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { ServiceConfig } from '../config/service.config';

@Injectable()
export class JwtStrategyService {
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
        } catch (error: any) {
            if (error.response) {
                throw new RpcException({
                    status: error.response.status,
                    statusCode: error.response.status,
                    message: error.response.data?.error || error.response.data?.message || error.message,
                });
            }
            throw new RpcException({
                status: 500,
                statusCode: 500,
                message: error.message || 'Internal server error',
            });
        }
    }
}

