import { Injectable, Logger, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import * as net from 'net';

@Injectable()
export class WmsMockService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(WmsMockService.name);
  private tcpServer: net.Server;
  private readonly TCP_PORT = 4003;

  onModuleInit() {
    this.startTcpServer();
  }

  onModuleDestroy() {
    this.tcpServer?.close();
  }

  private startTcpServer() {
    this.tcpServer = net.createServer((socket) => {
      this.logger.log('TCP client connected');

      socket.write(JSON.stringify({
        success: true,
        action: 'CONNECTED',
        data: { message: 'Connected to WMS', protocol: 'WMS-PROTO/1.0' },
      }) + '\n');

      let buffer = '';
      socket.on('data', (data) => {
        buffer += data.toString();
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';
        for (const line of lines) {
          if (line.trim()) this.handleTcpMessage(socket, line.trim());
        }
      });

      socket.on('close', () => this.logger.log('TCP client disconnected'));
      socket.on('error', (err) => this.logger.error(`TCP error: ${err.message}`));
    });

    this.tcpServer.listen(this.TCP_PORT, () => {
      this.logger.log(`WMS TCP Server listening on port ${this.TCP_PORT}`);
    });
  }

  private handleTcpMessage(socket: net.Socket, raw: string) {
    let msg: any;
    try {
      msg = JSON.parse(raw);
    } catch {
      socket.write(JSON.stringify({ success: false, action: 'ERROR', data: { error: 'Invalid JSON' } }) + '\n');
      return;
    }

    this.logger.log(`TCP message: ${msg.action}`);

    switch (msg.action) {
      case 'ADD_PACKAGE':
        socket.write(JSON.stringify({
          success: true,
          action: 'PACKAGE_ADDED',
          data: {
            packageId: 'WMS-PKG-00001',
            orderId: msg.payload?.orderId || 'ORD-001',
            status: 'RECEIVED',
          },
        }) + '\n');
        break;

      case 'GET_STATUS':
        socket.write(JSON.stringify({
          success: true,
          action: 'PACKAGE_STATUS',
          data: {
            packageId: msg.payload?.packageId || 'WMS-PKG-00001',
            orderId: 'ORD-001',
            status: 'READY_FOR_DISPATCH',
          },
        }) + '\n');
        break;

      default:
        socket.write(JSON.stringify({
          success: false,
          action: 'UNKNOWN',
          data: { error: `Unknown action: ${msg.action}` },
        }) + '\n');
    }
  }
}
