import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import * as net from 'net';

@Injectable()
export class WmsAdapterService implements OnModuleDestroy {
  private readonly logger = new Logger(WmsAdapterService.name);
  private readonly WMS_HOST = process.env.WMS_MOCK_HOST || 'wms-mock';
  private readonly WMS_PORT = parseInt(process.env.WMS_MOCK_PORT || '4003', 10);
  private socket: net.Socket | null = null;

  onModuleDestroy() {
    this.socket?.destroy();
  }

  private sendTcpMessage(action: string, payload: any): Promise<any> {
    return new Promise((resolve, reject) => {
      const socket = new net.Socket();
      let buffer = '';
      let welcomeReceived = false;

      socket.connect(this.WMS_PORT, this.WMS_HOST, () => {
        this.logger.log(`TCP connected to WMS ${this.WMS_HOST}:${this.WMS_PORT}`);
      });

      socket.on('data', (data) => {
        buffer += data.toString();
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (!line.trim()) continue;
          const msg = JSON.parse(line);

          // Skip the welcome message, then send our request
          if (!welcomeReceived && msg.action === 'CONNECTED') {
            welcomeReceived = true;
            socket.write(JSON.stringify({ action, payload }) + '\n');
            continue;
          }

          // This is the response to our request
          socket.destroy();
          resolve(msg);
        }
      });

      socket.on('error', (err) => {
        this.logger.error(`TCP error: ${err.message}`);
        reject(err);
      });

      socket.setTimeout(5000, () => {
        socket.destroy();
        reject(new Error('TCP timeout'));
      });
    });
  }

  async addPackage(orderId: string) {
    this.logger.log(`Adding package for order ${orderId}`);
    return this.sendTcpMessage('ADD_PACKAGE', { orderId });
  }

  async getPackageStatus(packageId: string) {
    this.logger.log(`Getting status for package ${packageId}`);
    return this.sendTcpMessage('GET_STATUS', { packageId });
  }
}
