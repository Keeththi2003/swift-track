import { Injectable } from '@nestjs/common';

@Injectable()
export class Mocks/rosMockService {
  getHello(): string {
    return 'Hello World!';
  }
}
