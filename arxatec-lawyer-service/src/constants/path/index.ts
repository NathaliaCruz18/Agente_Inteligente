import path from 'path';
import process from 'node:process';

export const PROJECT_ROOT = process.cwd();

export const PUBLIC_DIR = path.join(PROJECT_ROOT, 'public');
export const IMAGES_DIR = path.join(PUBLIC_DIR, 'images');

export { getDirname } from '../../utils/path';
