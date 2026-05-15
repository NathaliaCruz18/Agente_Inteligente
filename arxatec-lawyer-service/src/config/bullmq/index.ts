import { REDIS_URL } from '../env';

export interface BullMQConnectionOptions {
    host: string;
    port: number;
    password?: string;
    maxRetriesPerRequest: null;
}

export const getBullMQConnectionOptions = (): BullMQConnectionOptions => {
    const raw = REDIS_URL || 'redis://127.0.0.1:6379';
    const url = new URL(raw);

    const options: BullMQConnectionOptions = {
        host: url.hostname,
        port: Number.parseInt(url.port || '6379', 10),
        maxRetriesPerRequest: null,
    };

    if (url.password) {
        options.password = decodeURIComponent(url.password);
    }

    return options;
};