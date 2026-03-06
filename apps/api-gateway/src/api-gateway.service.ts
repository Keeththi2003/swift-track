import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';

@Injectable()
export class GatewayService {
  private readonly AUTH_URL = 'http://auth-service:3002';
  private readonly ORDER_URL = 'http://order-service:3001';
  private readonly TRACKING_URL = 'http://tracking-service:3003';
  private readonly DRIVER_URL = 'http://driver-service:3004';
  private readonly NOTIFICATION_URL = 'http://notification-service:3005';

  constructor(private http: HttpService) {}

  async postToAuth(path: string, body: any) {
    const res = await this.http.axiosRef.post(`${this.AUTH_URL}${path}`, body);
    return res.data;
  }

  async getFromAuth(path: string) {
    const res = await this.http.axiosRef.get(`${this.AUTH_URL}${path}`);
    return res.data;
  }

  async postToOrder(path: string, body: any, headers: any) {
    const res = await this.http.axiosRef.post(
      `${this.ORDER_URL}${path}`,
      body,
      { headers: { authorization: headers.authorization } },
    );
    return res.data;
  }

  async getFromOrder(path: string) {
    const res = await this.http.axiosRef.get(`${this.ORDER_URL}${path}`);
    return res.data;
  }

  async patchOrder(path: string, body: any) {
    const res = await this.http.axiosRef.patch(
      `${this.ORDER_URL}${path}`,
      body,
    );
    return res.data;
  }

  // ─── TRACKING SERVICE ───

  async getFromTracking(path: string) {
    const res = await this.http.axiosRef.get(`${this.TRACKING_URL}${path}`);
    return res.data;
  }

  async postToTracking(path: string, body: any) {
    const res = await this.http.axiosRef.post(
      `${this.TRACKING_URL}${path}`,
      body,
    );
    return res.data;
  }

  async patchTracking(path: string, body: any) {
    const res = await this.http.axiosRef.patch(
      `${this.TRACKING_URL}${path}`,
      body,
    );
    return res.data;
  }

  // ─── DRIVER SERVICE ───

  async getFromDriver(path: string) {
    const res = await this.http.axiosRef.get(`${this.DRIVER_URL}${path}`);
    return res.data;
  }

  async postToDriver(path: string, body: any) {
    const res = await this.http.axiosRef.post(
      `${this.DRIVER_URL}${path}`,
      body,
    );
    return res.data;
  }

  async patchDriver(path: string, body: any) {
    const res = await this.http.axiosRef.patch(
      `${this.DRIVER_URL}${path}`,
      body,
    );
    return res.data;
  }

  // ─── NOTIFICATION SERVICE ───

  async getFromNotification(path: string) {
    const res = await this.http.axiosRef.get(
      `${this.NOTIFICATION_URL}${path}`,
    );
    return res.data;
  }

  async postToNotification(path: string, body: any) {
    const res = await this.http.axiosRef.post(
      `${this.NOTIFICATION_URL}${path}`,
      body,
    );
    return res.data;
  }

  async patchNotification(path: string, body: any) {
    const res = await this.http.axiosRef.patch(
      `${this.NOTIFICATION_URL}${path}`,
      body,
    );
    return res.data;
  }
}