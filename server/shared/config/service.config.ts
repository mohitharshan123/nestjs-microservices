export enum AuthType {
    JWT = 'jwt',
    BASIC = 'basic',
}

export enum ServiceName {
    JWT_SERVICE = 'jwt-service',
    BASIC_SERVICE = 'basic-service',
}

export interface ServiceConfig {
    name: ServiceName;
    baseUrl: string;
    authType: AuthType;
    tokenEndpoint: string;
    authHeaderName?: string;
}

const JWT_SERVICE_HOST = process.env.JWT_SERVICE_HOST || 'localhost';
const BASIC_SERVICE_HOST = process.env.BASIC_SERVICE_HOST || 'localhost';

export const SERVICE_CONFIGS: Record<ServiceName, ServiceConfig> = {
    [ServiceName.JWT_SERVICE]: {
        name: ServiceName.JWT_SERVICE,
        baseUrl: `http://${JWT_SERVICE_HOST}:4001`,
        authType: AuthType.JWT,
        tokenEndpoint: '/get-token',
        authHeaderName: 'Authorization',
    },
    [ServiceName.BASIC_SERVICE]: {
        name: ServiceName.BASIC_SERVICE,
        baseUrl: `http://${BASIC_SERVICE_HOST}:4002`,
        authType: AuthType.BASIC,
        tokenEndpoint: '/get-token',
        authHeaderName: 'Authorization',
    },
};

export const getServiceConfig = (serviceName: string): ServiceConfig | null => {
    const service = Object.values(ServiceName).find(
        (name) => name === serviceName,
    );
    return service ? SERVICE_CONFIGS[service] : null;
};

