import { MICROSOFT_TENANT } from '../../../../../../config';

export const MICROSOFT_AUTHORIZE_URL = `https://login.microsoftonline.com/${MICROSOFT_TENANT}/oauth2/v2.0/authorize`;
export const MICROSOFT_TOKEN_URL = `https://login.microsoftonline.com/${MICROSOFT_TENANT}/oauth2/v2.0/token`;
export const MICROSOFT_GRAPH_ME_URL = 'https://graph.microsoft.com/v1.0/me';
export const MICROSOFT_GRAPH_BASE_URL = 'https://graph.microsoft.com/v1.0';

export const OAUTH_SCOPES = 'Files.Read.All User.Read offline_access';
export const PURPOSE = 'one_drive_oauth';
export const STATE_TTL = '10m';

export const ONEDRIVE_FOLDER_MIME = 'application/vnd.ms-appfolder';
export const ONEDRIVE_FOLDER_FACET_KEY = 'folder';
