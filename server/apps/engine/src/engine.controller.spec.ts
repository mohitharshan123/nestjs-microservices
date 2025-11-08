import { Test, TestingModule } from '@nestjs/testing';
import { EngineController } from './engine.controller';
import { EngineService } from './engine.service';

describe('EngineController', () => {
  let engineController: EngineController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [EngineController],
      providers: [EngineService],
    }).compile();

    engineController = app.get<EngineController>(EngineController);
  });

  describe('root', () => {
    it('should return "Hello World!"', () => {
      expect(engineController.getHello()).toBe('Hello World!');
    });
  });
});
