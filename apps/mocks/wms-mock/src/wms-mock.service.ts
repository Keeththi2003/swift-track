import { Injectable } from '@nestjs/common';

@Injectable()
export class WmsMockService {
  getHello(): string {
    return 'Hello World!';
  }
}
