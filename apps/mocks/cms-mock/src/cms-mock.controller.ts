import { Controller, Post, Get, Req, Res } from '@nestjs/common';
import type { Request, Response } from 'express';
import { CmsMockService } from './cms-mock.service';

@Controller()
export class CmsMockController {
  constructor(private readonly cmsMockService: CmsMockService) {}

  // SOAP endpoint — accepts XML, returns XML
  @Post('soap/cms')
  async handleSoap(@Req() req: Request, @Res() res: Response) {
    const xmlBody = await this.getRawBody(req);
    const xmlResponse = await this.cmsMockService.handleSoapRequest(xmlBody);
    res.set('Content-Type', 'text/xml; charset=utf-8');
    res.send(xmlResponse);
  }

  // REST endpoint for easy testing
  @Get('api/clients')
  getClients() {
    return this.cmsMockService.getClients();
  }

  @Get('health')
  health() {
    return { status: 'ok', service: 'cms-mock', protocol: 'SOAP/XML' };
  }

  private getRawBody(req: Request): Promise<string> {
    return new Promise((resolve, reject) => {
      let data = '';
      req.on('data', (chunk: any) => (data += chunk));
      req.on('end', () => resolve(data));
      req.on('error', reject);
    });
  }
}
