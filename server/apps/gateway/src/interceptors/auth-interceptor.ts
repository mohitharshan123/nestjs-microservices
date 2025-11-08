import {
    CallHandler,
    ExecutionContext,
    HttpException,
    HttpStatus,
    Injectable,
    NestInterceptor,
} from '@nestjs/common';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { AuthService } from '../auth/auth.service';
import { getServiceConfig } from '../config/service.config';

@Injectable()
export class AuthInterceptor implements NestInterceptor {
    constructor(private readonly authService: AuthService) { }
    /**
     * Intercept the request and add the auth header to the request
     * @param context - The execution context
     * @param next - The call handler
     * @returns The observable
     */
    async intercept(
        context: ExecutionContext,
        next: CallHandler,
    ): Promise<Observable<any>> {
        const request = context.switchToRpc().getData();
        const serviceName = request?.serviceName || request?.service;

        if (!serviceName) {
            return throwError(
                () => new HttpException('Service name is required', HttpStatus.BAD_REQUEST),
            );
        }

        const serviceConfig = getServiceConfig(serviceName);
        if (!serviceConfig) {
            return throwError(
                () => new HttpException(`Service not found: ${serviceName}`, HttpStatus.NOT_FOUND),
            );
        }

        try {
            const token = await this.authService.getAuthToken(serviceName);
            const authHeader = this.authService.getAuthHeader(serviceName, token);
            request.authHeader = authHeader;
            request.serviceConfig = serviceConfig;
        } catch (error: any) {
            return throwError(
                () => new HttpException(
                    `Failed to get auth token: ${error.message}`,
                    HttpStatus.INTERNAL_SERVER_ERROR,
                ),
            );
        }

        return next.handle().pipe(
            catchError((error: any) => {
                if (error.status === 401 || error.statusCode === 401) {
                    return this.authService.refreshToken(serviceName).then(
                        (newToken) => {
                            const newAuthHeader = this.authService.getAuthHeader(serviceName, newToken);
                            request.authHeader = newAuthHeader;
                            return next.handle();
                        },
                    ).catch((refreshError: any) => {
                        return throwError(
                            () => new HttpException(
                                `Token refresh failed: ${refreshError.message}`,
                                HttpStatus.INTERNAL_SERVER_ERROR,
                            ),
                        );
                    });
                }
                return throwError(() => error);
            }),
        );
    }
}

