import { Injectable, HttpException, InternalServerErrorException } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';

@Injectable()
export class GatewayService {
  private readonly AUTH_URL = 'http://auth-service:3002';
  private readonly ORDER_URL = 'http://order-service:3001';
  private readonly TRACKING_URL = 'http://tracking-service:3003';
  private readonly DRIVER_URL = 'http://driver-service:3004';
  private readonly NOTIFICATION_URL = 'http://notification-service:3005';

  constructor(private http: HttpService) {}

  /** Re-throw downstream HTTP errors with original status code */
  private forward(err: any): never {
    if (err.response) {
      throw new HttpException(err.response.data, err.response.status);
    }
    throw new InternalServerErrorException();
  }

  async postToAuth(path: string, body: any) {
    try {
      const res = await this.http.axiosRef.post(`${this.AUTH_URL}${path}`, body);
      return res.data;
    } catch (e) { this.forward(e); }
  }

  async getFromAuth(path: string) {
    try {
      const res = await this.http.axiosRef.get(`${this.AUTH_URL}${path}`);
      return res.data;
    } catch (e) { this.forward(e); }
  }

  async postToOrder(path: string, body: any, headers: any) {
    try {
      const res = await this.http.axiosRef.post(
        `${this.ORDER_URL}${path}`,
        body,
        { headers: { authorization: headers.authorization } },
      );
      return res.data;
    } catch (e) { this.forward(e); }
  }

  async getFromOrder(path: string) {
    try {
      const res = await this.http.axiosRef.get(`${this.ORDER_URL}${path}`);
      return res.data;
    } catch (e) { this.forward(e); }
  }

  async patchOrder(path: string, body: any) {
    try {
      const res = await this.http.axiosRef.patch(
        `${this.ORDER_URL}${path}`,
        body,
      );
      return res.data;
    } catch (e) { this.forward(e); }
  }

  // ─── TRACKING SERVICE ───

  async getFromTracking(path: string) {
    try {
      const res = await this.http.axiosRef.get(`${this.TRACKING_URL}${path}`);
      return res.data;
    } catch (e) { this.forward(e); }
  }

  async postToTracking(path: string, body: any) {
    try {
      const res = await this.http.axiosRef.post(
        `${this.TRACKING_URL}${path}`,
        body,
      );
      return res.data;
    } catch (e) { this.forward(e); }
  }

  async patchTracking(path: string, body: any) {
    try {
      const res = await this.http.axiosRef.patch(
        `${this.TRACKING_URL}${path}`,
        body,
      );
      return res.data;
    } catch (e) { this.forward(e); }
  }

  // ─── DRIVER SERVICE ───

  async getFromDriver(path: string) {
    try {
      const res = await this.http.axiosRef.get(`${this.DRIVER_URL}${path}`);
      return res.data;
    } catch (e) { this.forward(e); }
  }

  async postToDriver(path: string, body: any) {
    try {
      const res = await this.http.axiosRef.post(
        `${this.DRIVER_URL}${path}`,
        body,
      );
      return res.data;
    } catch (e) { this.forward(e); }
  }

  async patchDriver(path: string, body: any) {
    try {
      const res = await this.http.axiosRef.patch(
        `${this.DRIVER_URL}${path}`,
        body,
      );
      return res.data;
    } catch (e) { this.forward(e); }
  }

  // ─── NOTIFICATION SERVICE ───

  async getFromNotification(path: string) {
    try {
      const res = await this.http.axiosRef.get(
        `${this.NOTIFICATION_URL}${path}`,
      );
      return res.data;
    } catch (e) { this.forward(e); }
  }

  async postToNotification(path: string, body: any) {
    try {
      const res = await this.http.axiosRef.post(
        `${this.NOTIFICATION_URL}${path}`,
        body,
      );
      return res.data;
    } catch (e) { this.forward(e); }
  }

  async patchNotification(path: string, body: any) {
    try {
      const res = await this.http.axiosRef.patch(
        `${this.NOTIFICATION_URL}${path}`,
        body,
      );
      return res.data;
    } catch (e) { this.forward(e); }
  }
}