import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import Redis from 'ioredis';

@Injectable()
export class TokenService implements OnModuleInit, OnModuleDestroy {
    private redis: Redis;

    async onModuleInit() {
        this.redis = new Redis({
            host: process.env.REDIS_HOST || 'localhost',
            port: parseInt(process.env.REDIS_PORT || '6379'),
            retryStrategy: (times) => {
                const delay = Math.min(times * 50, 2000);
                return delay;
            },
        });

        this.redis.on('error', (err) => {
            console.error('Redis connection error:', err);
        });

        this.redis.on('connect', () => {
            console.log('Connected to Redis');
        });
    }

    async onModuleDestroy() {
        await this.redis.quit();
    }

    /**
     * Get the token for a service
     * @param serviceName - The name of the service to get the token for
     * @returns The token for the service
     */
    async getToken(serviceName: string): Promise<string | null> {
        try {
            const token = await this.redis.get(`token:${serviceName}`);
            return token;
        } catch (error) {
            console.error(`Error getting token for ${serviceName}:`, error);
            return null;
        }
    }
    /**
     * Set the token for a service
     * @param serviceName - The name of the service to set the token for
     * @param token - The token to set for the service
     * @param ttl - The time to live for the token
     */
    async setToken(serviceName: string, token: string, ttl: number = 3600): Promise<void> {
        try {
            await this.redis.setex(`token:${serviceName}`, ttl, token);
        } catch (error) {
            console.error(`Error setting token for ${serviceName}:`, error);
        }
    }
    /**
     * Delete the token for a service
     * @param serviceName - The name of the service to delete the token for
     */
    async deleteToken(serviceName: string): Promise<void> {
        try {
            await this.redis.del(`token:${serviceName}`);
        } catch (error) {
            console.error(`Error deleting token for ${serviceName}:`, error);
        }
    }

    /**
     * Check if a service has a token
     * @param serviceName - The name of the service to check the token for
     * @returns True if the service has a token, false otherwise
     */
    async hasToken(serviceName: string): Promise<boolean> {
        try {
            const token = await this.redis.get(`token:${serviceName}`);
            return token !== null;
        } catch (error) {
            console.error(`Error checking token for ${serviceName}:`, error);
            return false;
        }
    }
}

