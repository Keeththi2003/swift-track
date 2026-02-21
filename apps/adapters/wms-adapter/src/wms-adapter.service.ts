import { Injectable } from '@nestjs/common';

@Injectable()
export class WmsAdapterService {
  getHello(): string {
    return 'Hello World!';
  }
}
