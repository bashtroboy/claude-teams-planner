import { DeviceCodeCredential, ClientSecretCredential } from '@azure/identity';
import * as dotenv from 'dotenv';

dotenv.config();

export class AuthProvider {
  private credential: DeviceCodeCredential | ClientSecretCredential;

  constructor() {
    const tenantId = process.env.TENANT_ID || 'common';
    const clientId = process.env.CLIENT_ID;
    const clientSecret = process.env.CLIENT_SECRET;

    if (!clientId) {
      throw new Error(
        'CLIENT_ID is required. Please set it in your .env file.'
      );
    }

    // Use Client Credentials flow if secret is provided, otherwise use Device Code flow
    if (clientSecret && tenantId !== 'common') {
      this.credential = new ClientSecretCredential(
        tenantId,
        clientId,
        clientSecret
      );
    } else {
      this.credential = new DeviceCodeCredential({
        tenantId,
        clientId,
        userPromptCallback: (info) => {
          console.log('\n' + '='.repeat(60));
          console.log('AUTHENTICATION REQUIRED');
          console.log('='.repeat(60));
          console.log(info.message);
          console.log('='.repeat(60) + '\n');
        },
      });
    }
  }

  async getAccessToken(): Promise<string> {
    const scopes = ['https://graph.microsoft.com/.default'];

    try {
      const tokenResponse = await this.credential.getToken(scopes);
      return tokenResponse.token;
    } catch (error) {
      throw new Error(`Authentication failed: ${error}`);
    }
  }

  getCredential() {
    return this.credential;
  }
}
