import { Injectable } from '@nestjs/common';
import { AuthType, ServiceConfig } from '../config/service.config';
import { BasicStrategy } from './strategies/basic.strategy';
import { JwtAuthStrategy } from './strategies/jwt-auth.strategy';

export interface AuthHeader {
    [headerName: string]: string;
}

export interface AuthStrategy {
    getToken(serviceConfig: ServiceConfig): Promise<string>;
    getAuthHeader(token: string, serviceConfig: ServiceConfig): AuthHeader;
}

@Injectable()
export class AuthStrategyFactory {
    constructor(
        private readonly jwtAuthStrategy: JwtAuthStrategy,
        private readonly basicStrategy: BasicStrategy,
    ) { }

    /**
     * Get the auth strategy for the given auth type
     * @param authType - The auth type
     * @returns The auth strategy
     */
    getStrategy(authType: AuthType): AuthStrategy {
        switch (authType) {
            case AuthType.JWT:
                return this.jwtAuthStrategy;
            case AuthType.BASIC:
                return this.basicStrategy;
            default:
                throw new Error(`Unsupported auth type: ${authType}`);
        }
    }
}

