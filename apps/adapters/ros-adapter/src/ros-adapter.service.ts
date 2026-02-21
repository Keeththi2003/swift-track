import { Injectable } from '@nestjs/common';

@Injectable()
export class RosAdapterService {
  getHello(): string {
    return 'Hello World!';
  }
}
