import { Injectable } from '@nestjs/common';

@Injectable()
export class CmsMockService {
  getHello(): string {
    return 'Hello World!';
  }
}
