import { Injectable } from '@nestjs/common';

@Injectable()
export class CmsAdapterService {
  getHello(): string {
    return 'Hello World!';
  }
}
