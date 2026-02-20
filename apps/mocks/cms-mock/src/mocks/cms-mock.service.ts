import { Injectable } from '@nestjs/common';

@Injectable()
export class Mocks/cmsMockService {
  getHello(): string {
    return 'Hello World!';
  }
}
