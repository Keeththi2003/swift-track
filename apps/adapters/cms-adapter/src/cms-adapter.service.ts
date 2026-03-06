import { Injectable, Logger } from '@nestjs/common';
import * as xml2js from 'xml2js';

@Injectable()
export class CmsAdapterService {
  private readonly logger = new Logger(CmsAdapterService.name);
  private readonly CMS_URL = process.env.CMS_MOCK_URL || 'http://cms-mock:4001';

  private buildSoapRequest(operation: string, params: Record<string, any> = {}): string {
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
      'soapenv:Body': {
        [`cms:${operation}`]: params,
      },
    });
  }

  private async parseSoapResponse(xml: string): Promise<any> {
    const parser = new xml2js.Parser({ explicitArray: false, ignoreAttrs: true });
    const parsed = await parser.parseStringPromise(xml);
    const envelope = parsed['soapenv:Envelope'] || parsed;
    return envelope['soapenv:Body'] || envelope;
  }

  async getClient(clientId: string) {
    this.logger.log(`Getting client ${clientId} from CMS`);
    const soapXml = this.buildSoapRequest('GetClient', { clientId });

    const response = await fetch(`${this.CMS_URL}/soap/cms`, {
      method: 'POST',
      headers: { 'Content-Type': 'text/xml' },
      body: soapXml,
    });

    const responseXml = await response.text();
    const body = await this.parseSoapResponse(responseXml);
    return body['cms:GetClientResponse']?.client || null;
  }

  async getAllClients() {
    this.logger.log('Getting all clients from CMS');
    const soapXml = this.buildSoapRequest('GetAllClients');

    const response = await fetch(`${this.CMS_URL}/soap/cms`, {
      method: 'POST',
      headers: { 'Content-Type': 'text/xml' },
      body: soapXml,
    });

    const responseXml = await response.text();
    const body = await this.parseSoapResponse(responseXml);
    return body['cms:GetAllClientsResponse']?.clients?.client || [];
  }
}
