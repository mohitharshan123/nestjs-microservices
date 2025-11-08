import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { TokenModule } from '../token/token.module';
import { AuthStrategyFactory } from './auth-strategy.factory';
import { AuthService } from './auth.service';
import { BasicStrategy } from './strategies/basic.strategy';
import { JwtAuthStrategy } from './strategies/jwt-auth.strategy';
import { JwtStrategy } from './strategies/jwt.strategy';

@Module({
    imports: [
        PassportModule,
        JwtModule.register({
            secret: process.env.JWT_SECRET || 'your-secret-key',
            signOptions: { expiresIn: '1h' },
        }),
        HttpModule,
        TokenModule,
    ],
    providers: [
        JwtStrategy,
        JwtAuthStrategy,
        BasicStrategy,
        AuthStrategyFactory,
        AuthService,
    ],
    exports: [AuthService, JwtStrategy, PassportModule],
})
export class AuthModule { }

