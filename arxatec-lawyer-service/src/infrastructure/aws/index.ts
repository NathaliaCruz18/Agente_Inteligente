// @ts-ignore
import type { Express } from 'express';
import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
  ListObjectsV2Command,
  CopyObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl as awsGetSignedUrl } from '@aws-sdk/s3-request-presigner';
import type { Readable } from 'stream';
import {
  AWS_BUCKET_NAME,
  AWS_BUCKET_REGION,
  AWS_KEY_ACCESS,
  AWS_KEY_ACCESS_SECRET,
} from '../../config';
import fs from 'fs';
import { v4 as uuidv4 } from 'uuid';
import path from 'path';
import { AWS_MESSAGES } from '../../constants/messages/infrastructure/aws';
import { Buffer } from 'node:buffer';

const s3Client = new S3Client({
  region: AWS_BUCKET_REGION || 'us-east-1',
  credentials: {
    accessKeyId: AWS_KEY_ACCESS!,
    secretAccessKey: AWS_KEY_ACCESS_SECRET!,
  },
});

export const getUrl = (key: string) => {
  return 'https://' + AWS_BUCKET_NAME + '.s3.' + AWS_BUCKET_REGION + '.amazonaws.com/' + key;
};

export async function uploadFile(file: Express.Multer.File, pathPrefix: string) {
  let fileBody: Buffer | fs.ReadStream;
  let originalFileName: string;
  let mimeType: string;

  if (file.buffer) {
    fileBody = file.buffer;
    originalFileName = file.originalname;
    mimeType = file.mimetype;
  } else if (file.path) {
    fileBody = fs.createReadStream(file.path);
    originalFileName = file.originalname;
    mimeType = file.mimetype;
  } else {
    throw new Error(AWS_MESSAGES.MULTER_FILE_OBJECT_NOT_CONTAIN_BUFFER_OR_PATH_ERROR);
  }

  const uniqueId = uuidv4();
  const fileExtension = path.extname(originalFileName);
  const newFileName = `${uniqueId}${fileExtension}`;
  const createKey = `${pathPrefix}/${newFileName}`;

  const uploadParams = {
    Bucket: AWS_BUCKET_NAME,
    Body: fileBody,
    Key: createKey,
    ContentType: mimeType,
    ContentDisposition: 'inline',
  };
  const command = new PutObjectCommand(uploadParams);
  const response = await s3Client.send(command);
  return {
    response,
    key: createKey,
    url: getUrl(createKey),
  };
}

export function keyFromS3Url(url: string | null | undefined): string | null {
  if (!url || typeof url !== 'string') return null;
  const key = url.split('.amazonaws.com/')[1];
  return key && key.length > 0 ? key : null;
}

export async function getSignedUrl(key: string) {
  const command = new GetObjectCommand({
    Bucket: AWS_BUCKET_NAME,
    Key: key,
    ResponseContentDisposition: 'inline',
  });
  const url = await awsGetSignedUrl(s3Client, command, { expiresIn: 3600 });
  return url;
}

export async function deleteFile(key: string) {
  const command = new DeleteObjectCommand({
    Bucket: AWS_BUCKET_NAME,
    Key: key,
  });
  return await s3Client.send(command);
}

export async function listFilesInFolder(prefix: string) {
  const command = new ListObjectsV2Command({
    Bucket: AWS_BUCKET_NAME,
    Prefix: prefix,
  });
  const response = await s3Client.send(command);
  return response.Contents || [];
}

export async function getFileStream(key: string): Promise<Readable> {
  const command = new GetObjectCommand({
    Bucket: AWS_BUCKET_NAME,
    Key: key,
  });
  const response = await s3Client.send(command);
  return response.Body as Readable;
}

/**
 * Copia un objeto dentro del mismo bucket (p. ej. duplicar un archivo lógico).
 * `CopySource` debe codificar el key; ver https://docs.aws.amazon.com/AmazonS3/latest/API/API_CopyObject.html
 */
export async function copyObjectInBucket(sourceKey: string, destinationKey: string): Promise<void> {
  const encodedKey = sourceKey
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');
  const copySource = `${AWS_BUCKET_NAME}/${encodedKey}`;
  const command = new CopyObjectCommand({
    Bucket: AWS_BUCKET_NAME,
    CopySource: copySource,
    Key: destinationKey,
  });
  await s3Client.send(command);
}

export async function putObjectBuffer(
  body: Buffer,
  destinationKey: string,
  contentType: string,
): Promise<{ key: string }> {
  const command = new PutObjectCommand({
    Bucket: AWS_BUCKET_NAME,
    Body: body,
    Key: destinationKey,
    ContentType: contentType,
    ContentDisposition: 'inline',
  });
  await s3Client.send(command);
  return { key: destinationKey };
}
