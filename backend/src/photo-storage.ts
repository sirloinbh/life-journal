// Where item photos are kept (#29): a private S3 bucket (sirloinbh/shared-aws-infrastructure#145). The API
// talks to it through this small interface, so tests use an in-memory copy and never reach AWS.
import type { Readable } from 'node:stream';

import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';

/** The picture as a stream, so it is never held whole in memory (#437), and its size when the storage tells it. */
type StoredPhoto = { body: Readable; size: number | undefined };

export type PhotoStorage = {
  put(key: string, body: Buffer, contentType: string): Promise<void>;
  /** Resolves with null when there is no object under the key. */
  get(key: string): Promise<StoredPhoto | null>;
  /** Deleting a key that is not there is not an error. */
  delete(key: string): Promise<void>;
};

const isMissing = (cause: unknown) => {
  const { name, $metadata } = (cause ?? {}) as {
    name?: unknown;
    $metadata?: { httpStatusCode?: number };
  };
  return name === 'NoSuchKey' || $metadata?.httpStatusCode === 404;
};

/** An S3 bucket. The access key comes from AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY (the SDK reads them). */
export function createS3PhotoStorage(
  bucket: string,
  region: string,
  client: Pick<S3Client, 'send'> = new S3Client({ region }),
): PhotoStorage {
  return {
    async put(key, body, contentType) {
      await client.send(
        new PutObjectCommand({ Bucket: bucket, Key: key, Body: body, ContentType: contentType }),
      );
    },
    async get(key) {
      try {
        const answer = await client.send(new GetObjectCommand({ Bucket: bucket, Key: key }));
        if (!answer.Body) return null;
        // In Node.js the SDK answers a Readable; its type also covers the browser's streams.
        return { body: answer.Body as Readable, size: answer.ContentLength };
      } catch (cause) {
        if (isMissing(cause)) return null;
        throw cause;
      }
    },
    async delete(key) {
      await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));
    },
  };
}

/** The bucket named by PHOTO_BUCKET, or null when photos are not set up (the photo routes then answer 503). */
export function photoStorageFromEnv(env: NodeJS.ProcessEnv = process.env): PhotoStorage | null {
  const bucket = env['PHOTO_BUCKET']?.trim();
  if (!bucket) return null;
  return createS3PhotoStorage(bucket, env['AWS_REGION']?.trim() || 'ap-northeast-2');
}
