import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';

@Injectable()
export class GatewayService {
  constructor(private http: HttpService) {}

  async forwardToAuth(path: string, body: any) {
    return this.http.axiosRef.post(
      `http://auth-service:3002${path}`,
      body,
    );
  }

  async forwardToOrder(path: string, body: any, headers: any) {
    return this.http.axiosRef.post(
      `http://order-service:3001${path}`,
      body,
      { headers },
    );
  }
}