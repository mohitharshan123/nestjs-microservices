import { Injectable } from '@nestjs/common';
import { AuthType } from '../config/service.config';
import { BasicStrategyService } from './basic-strategy.service';
import { JwtStrategyService } from './jwt-strategy.service';

export interface StrategyService {
    callService(
        serviceConfig: any,
        authHeader: Record<string, string>,
        endpoint?: string,
    ): Promise<any>;
}

@Injectable()
export class StrategyFactory {
    constructor(
        private readonly jwtStrategyService: JwtStrategyService,
        private readonly basicStrategyService: BasicStrategyService,
    ) { }

    /**
     * Get the strategy service for the given auth type
     * @param authType - The auth type
     * @returns The strategy service
     */
    getStrategy(authType: AuthType): StrategyService {
        switch (authType) {
            case AuthType.JWT:
                return this.jwtStrategyService;
            case AuthType.BASIC:
                return this.basicStrategyService;
            default:
                throw new Error(`Unsupported auth type: ${authType}`);
        }
    }
}

