import { Injectable, Logger } from '@nestjs/common';
import * as xml2js from 'xml2js';

@Injectable()
export class CmsMockService {
  private readonly logger = new Logger(CmsMockService.name);

  private wrapSoapResponse(bodyContent: any): string {
    const builder = new xml2js.Builder({
      rootName: 'soapenv:Envelope',
      headless: false,
      renderOpts: { pretty: true },
    });
    return builder.buildObject({
      '$': {
        'xmlns:soapenv': 'http://schemas.xmlsoap.org/soap/envelope/',
        'xmlns:cms': 'http://swiftlogistics.lk/cms',
      },
      'soapenv:Header': {},
      'soapenv:Body': bodyContent,
    });
  }

  async parseSoapRequest(xmlBody: string): Promise<any> {
    const parser = new xml2js.Parser({ explicitArray: false, ignoreAttrs: true });
    try {
      const parsed = await parser.parseStringPromise(xmlBody);
      const envelope = parsed['soapenv:Envelope'] || parsed['soap:Envelope'] || parsed;
      return envelope['soapenv:Body'] || envelope['soap:Body'] || envelope;
    } catch {
      return null;
    }
  }

  async handleSoapRequest(xmlBody: string): Promise<string> {
    const body = await this.parseSoapRequest(xmlBody);

    if (!body) {
      return this.wrapSoapResponse({
        'soapenv:Fault': { faultcode: 'Client', faultstring: 'Invalid XML' },
      });
    }

    if (body['cms:GetClient'] || body['GetClient']) {
      this.logger.log('SOAP GetClient');
      return this.wrapSoapResponse({
        'cms:GetClientResponse': {
          client: {
            clientId: 'CLT-001',
            name: 'TechMart Online',
            email: 'orders@techmart.lk',
            contractType: 'PREMIUM',
            billingAddress: '123 Galle Road, Colombo 03',
            status: 'ACTIVE',
          },
        },
      });
    }

    if (body['cms:GetAllClients'] || body['GetAllClients']) {
      this.logger.log('SOAP GetAllClients');
      return this.wrapSoapResponse({
        'cms:GetAllClientsResponse': {
          clients: {
            client: [
              { clientId: 'CLT-001', name: 'TechMart Online', email: 'orders@techmart.lk', contractType: 'PREMIUM', status: 'ACTIVE' },
              { clientId: 'CLT-002', name: 'FashionHub LK', email: 'logistics@fashionhub.lk', contractType: 'STANDARD', status: 'ACTIVE' },
              { clientId: 'CLT-003', name: 'GreenGrocer Express', email: 'dispatch@greengrocer.lk', contractType: 'BASIC', status: 'ACTIVE' },
            ],
          },
        },
      });
    }

    return this.wrapSoapResponse({
      'soapenv:Fault': { faultcode: 'Client', faultstring: 'Unknown SOAP operation' },
    });
  }

  getClients() {
    return [
      { clientId: 'CLT-001', name: 'TechMart Online', email: 'orders@techmart.lk', contractType: 'PREMIUM', status: 'ACTIVE' },
      { clientId: 'CLT-002', name: 'FashionHub LK', email: 'logistics@fashionhub.lk', contractType: 'STANDARD', status: 'ACTIVE' },
      { clientId: 'CLT-003', name: 'GreenGrocer Express', email: 'dispatch@greengrocer.lk', contractType: 'BASIC', status: 'ACTIVE' },
    ];
  }
}
