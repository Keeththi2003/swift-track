import { Module } from '@nestjs/common';
import { Mocks/cmsMockController } from './mocks/cms-mock.controller';
import { Mocks/cmsMockService } from './mocks/cms-mock.service';

@Module({
  imports: [],
  controllers: [Mocks/cmsMockController],
  providers: [Mocks/cmsMockService],
})
export class Mocks/cmsMockModule {}
