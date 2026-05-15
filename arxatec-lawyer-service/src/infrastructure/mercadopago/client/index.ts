import { MercadoPagoConfig } from 'mercadopago';
import { MP_ACCESS_TOKEN } from '../../../config';
import { MP_MESSAGES } from '../../../constants';

let mpClient: MercadoPagoConfig | null = null;

export function getMPClient(): MercadoPagoConfig {
  if (!MP_ACCESS_TOKEN) {
    throw new Error(MP_MESSAGES.ACCESS_TOKEN_NOT_CONFIGURED_ERROR);
  }

  if (!mpClient) {
    mpClient = new MercadoPagoConfig({ accessToken: MP_ACCESS_TOKEN });
  }

  return mpClient;
}
