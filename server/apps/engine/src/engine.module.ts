import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { EngineController } from './engine.controller';
import { EngineService } from './engine.service';
import { BasicStrategyService } from './strategies/basic-strategy.service';
import { JwtStrategyService } from './strategies/jwt-strategy.service';
import { StrategyFactory } from './strategies/strategy.factory';

@Module({
  imports: [HttpModule],
  controllers: [EngineController],
  providers: [
    EngineService,
    JwtStrategyService,
    BasicStrategyService,
    StrategyFactory,
  ],
})
export class EngineModule { }
