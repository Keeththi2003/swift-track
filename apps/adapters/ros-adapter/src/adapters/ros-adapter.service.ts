import { Injectable } from '@nestjs/common';

@Injectable()
export class Adapters/rosAdapterService {
  getHello(): string {
    return 'Hello World!';
  }
}
