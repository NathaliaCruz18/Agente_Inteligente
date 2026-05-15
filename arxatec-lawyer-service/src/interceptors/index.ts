import axios from 'axios';
import { ASSISTANT_API_URL, ASSISTANT_SYNC_TOKEN, CLIENT_API_URL } from '../config';

export const axiosAssistantInstance = axios.create({
  baseURL: ASSISTANT_API_URL,
  ...(ASSISTANT_SYNC_TOKEN
    ? { headers: { 'x-assistant-token': ASSISTANT_SYNC_TOKEN } }
    : {}),
});

export const axiosClientInstance = axios.create({
  baseURL: CLIENT_API_URL,
});
