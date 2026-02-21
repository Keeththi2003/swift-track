import { Injectable } from '@nestjs/common';

@Injectable()
export class RosMockService {
  getHello(): string {
    return 'Hello World!';
  }
}
