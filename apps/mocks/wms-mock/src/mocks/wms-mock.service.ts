import { Injectable } from '@nestjs/common';

@Injectable()
export class Mocks/wmsMockService {
  getHello(): string {
    return 'Hello World!';
  }
}
