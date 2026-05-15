export const API_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:3001/api/v1';

export const SOCKET_URL =
  import.meta.env.VITE_SOCKET_URL || 'http://localhost:3001';

export const API_URL_CLIENT =
  import.meta.env.VITE_API_URL_CLIENT || 'http://localhost:3100/api/v1';

export const MIXPANEL_TOKEN: string =
  import.meta.env.VITE_MIXPANEL_TOKEN || '';