import axios, { AxiosInstance } from 'axios';

interface TokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  scope: string;
}

/**
 * Client pour l'API PISTE (Légifrance)
 * Gère l'authentification OAuth2 et le refresh automatique du token
 */
export class PisteClient {
  private accessToken: string | null = null;
  private tokenExpiry: Date | null = null;
  private axiosInstance: AxiosInstance;

  private readonly clientId: string;
  private readonly clientSecret: string;
  private readonly apiKey: string;
  private readonly oauthUrl: string;
  private readonly apiUrl: string;

  constructor() {
    this.clientId = process.env.PISTE_CLIENT_ID || '';
    this.clientSecret = process.env.PISTE_CLIENT_SECRET || '';
    this.apiKey = process.env.PISTE_API_KEY || '';
    this.oauthUrl = process.env.PISTE_OAUTH_URL || 'https://oauth.piste.gouv.fr/api/oauth/token';
    this.apiUrl = process.env.PISTE_API_URL || 'https://api.piste.gouv.fr/dila/legifrance/lf-engine-app';

    if (!this.clientId || !this.clientSecret) {
      console.warn('PISTE credentials not configured. Set PISTE_CLIENT_ID and PISTE_CLIENT_SECRET.');
    }

    this.axiosInstance = axios.create({
      baseURL: this.apiUrl,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  /**
   * Obtient un token OAuth2
   */
  private async authenticate(): Promise<void> {
    try {
      const params = new URLSearchParams();
      params.append('grant_type', 'client_credentials');
      params.append('client_id', this.clientId);
      params.append('client_secret', this.clientSecret);
      params.append('scope', 'openid');

      const response = await axios.post<TokenResponse>(this.oauthUrl, params, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      });

      this.accessToken = response.data.access_token;
      // Expiration avec 5 minutes de marge
      this.tokenExpiry = new Date(Date.now() + (response.data.expires_in - 300) * 1000);

      console.log('PISTE authentication successful');
    } catch (error) {
      console.error('PISTE authentication failed:', error);
      throw new Error('Failed to authenticate with PISTE API');
    }
  }

  /**
   * Vérifie si le token est valide, sinon le renouvelle
   */
  private async ensureAuthenticated(): Promise<void> {
    if (!this.accessToken || !this.tokenExpiry || new Date() >= this.tokenExpiry) {
      await this.authenticate();
    }
  }

  /**
   * Test si l'authentification fonctionne
   */
  async testAuth(): Promise<{ success: boolean; token?: string; error?: string }> {
    try {
      await this.authenticate();
      return { success: true, token: this.accessToken?.substring(0, 20) + '...' };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }

  /**
   * Effectue une requête POST authentifiée vers l'API PISTE
   */
  async post<T>(endpoint: string, data: any): Promise<T> {
    await this.ensureAuthenticated();

    console.log(`[PISTE] POST ${endpoint}`, JSON.stringify(data));

    try {
      const response = await this.axiosInstance.post<T>(endpoint, data, {
        headers: {
          Authorization: `Bearer ${this.accessToken}`,
        },
      });
      console.log(`[PISTE] Response OK`);
      return response.data;
    } catch (error: any) {
      console.error(`[PISTE] Error:`, error.response?.status, error.response?.data);
      // Si erreur 401, renouveler le token et réessayer
      if (error.response?.status === 401) {
        await this.authenticate();
        const response = await this.axiosInstance.post<T>(endpoint, data, {
          headers: {
            Authorization: `Bearer ${this.accessToken}`,
          },
        });
        return response.data;
      }
      throw error;
    }
  }

  /**
   * Effectue une requête GET authentifiée vers l'API PISTE
   */
  async get<T>(endpoint: string, params?: any): Promise<T> {
    await this.ensureAuthenticated();

    try {
      const response = await this.axiosInstance.get<T>(endpoint, {
        headers: {
          Authorization: `Bearer ${this.accessToken}`,
        },
        params,
      });
      return response.data;
    } catch (error: any) {
      if (error.response?.status === 401) {
        await this.authenticate();
        const response = await this.axiosInstance.get<T>(endpoint, {
          headers: {
            Authorization: `Bearer ${this.accessToken}`,
          },
          params,
        });
        return response.data;
      }
      throw error;
    }
  }
}

// Singleton
export const pisteClient = new PisteClient();
