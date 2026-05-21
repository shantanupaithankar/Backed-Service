import fp from 'fastify-plugin';
import {
    S3Client,
    PutObjectCommand,
    DeleteObjectCommand,
    DeleteObjectsCommand,
    GetObjectCommand,
    CopyObjectCommand,
    ObjectCannedACL
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { randomUUID } from 'crypto';

/** Utility – derive extension, mime, etc. */
const mimeMap: Record<string, string> = {
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    png: 'image/png',
    gif: 'image/gif',
    pdf: 'application/pdf',
    doc: 'application/msword',
    docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
};

function ext(filename: string) {
    return (filename.split('.').pop() ?? '').toLowerCase();
}

function guessMime(filename: string, fallback = 'application/octet-stream') {
    return mimeMap[ext(filename)] || fallback;
}

export interface S3PluginOptions {
    bucketName: string;
    region?: string;
}

declare module 'fastify' {
    interface FastifyInstance {
        s3Upload: (file: any, folder: string) => Promise<{ key: string; url: string }>;
        s3UploadBuffer: (buffer:any, fileWithFolderPath: string, options?: any)=> Promise<{ key: string; url: string }>;
        s3Presign: (key: string, expiresIn?: number, is_download?: boolean) => Promise<string>;
        s3Delete: (key: string) => Promise<void>;
        s3DeleteMany: (keys: string[]) => Promise<void>;
        s3Url:(key: string)=> Promise<string>;
        s3CopyAndReplace: (oldKey: string, newKey: string) => Promise<{ key: string; url: string }>;
    }
}

export default fp<S3PluginOptions>(async (fastify, opts) => {
    const {
        bucketName,
        region = process.env.AWS_REGION ?? 'ap-south-1'
    } = opts;

    /** AWS SDK v3 client – credentials come from env vars or IAM role */
    const s3 = new S3Client({ region });

    /** upload(file, folder) -> { key, url } */
    fastify.decorate(
        's3Upload',
        async (file: any, folder: string): Promise<{ key: string; url: string }> => {
            if (!file) {
                throw new Error('No file provided');
            }

            const filename = file.filename
                ? file.filename
                : `${randomUUID()}.${ext(file.originalname)}`;

            const key = `${folder}/${filename}`;

            const cmd = new PutObjectCommand({
                Bucket: bucketName,
                Key: key,
                Body: file.file, // fastify-multipart gives a stream here
                ContentType: file.mimetype || guessMime(filename),
                ACL: 'private'
            });

            await s3.send(cmd);

            // standard virtual‑hosted‑style URL (still private)
            const url = `https://${bucketName}.s3.${region}.amazonaws.com/${key}`;

            return { key, url };
        }
    );

   fastify.decorate(
    's3UploadBuffer',
    async (
        buffer: Buffer, 
        fileWithFolderPath: string, 
        options: {
            contentType?: string;
            acl?: ObjectCannedACL;
            metadata?: Record<string, string>;
        } = {}
    ): Promise<{ key: string; url: string; }> => {
        
        if (!buffer) {
            throw new Error('No buffer provided');
        }
        
        if (!fileWithFolderPath) {
            throw new Error('No filename provided');
        }

        const {
            contentType = 'application/pdf',
            acl = ObjectCannedACL.private, // Use enum instead of string
            metadata = {}
        } = options;


        const cmd = new PutObjectCommand({
            Bucket: bucketName,
            Key: fileWithFolderPath,
            Body: buffer,
            ContentType: contentType,
            ACL: acl, // Now correctly typed
            Metadata: {
                'upload-timestamp': new Date().toISOString(),
                'buffer-size': buffer.length.toString(),
                ...metadata
            }
        });

        try {
            const result = await s3.send(cmd);
            
            const url = `https://${bucketName}.s3.${region}.amazonaws.com/${fileWithFolderPath}`;
            
            return { 
                key: fileWithFolderPath, 
                url
            };
        } catch (error: any) {
            throw new Error(`S3 upload failed: ${error.message}`);
        }
    }
);
    fastify.decorate(
        's3Url',
        async (key: string): Promise<string> => {
            return `https://${bucketName}.s3.${region}.amazonaws.com/${key}`;
        }
    );

    /** presign(key, secs) -> url */
    fastify.decorate(
        's3Presign',
        async (key: string, expiresIn = 3600, download = false): Promise<string> => {
            const cmd = new GetObjectCommand({
                Bucket: bucketName,
                Key: key,
                ResponseContentDisposition: download
                    ? `attachment; filename="${key.split('/').pop()}"`
                    : `inline; filename="${key.split('/').pop()}"`
            });
            return getSignedUrl(s3, cmd, { expiresIn });
        }
    );
    /** delete(key) */
    fastify.decorate(
        's3Delete',
        async (key: string): Promise<void> => {
            await s3.send(new DeleteObjectCommand({ Bucket: bucketName, Key: key }));
        }
    );

    /** deleteMany([keys]) */
    fastify.decorate(
        's3DeleteMany',
        async (keys: string[]): Promise<void> => {
            await s3.send(
                new DeleteObjectsCommand({
                    Bucket: bucketName,
                    Delete: { Objects: keys.map(Key => ({ Key })) }
                })
            );
        }
    );

    fastify.decorate(
    's3CopyAndReplace',
    async (oldKey: string, newKey: string): Promise<{ key: string; url: string }> => {
        if (!oldKey || !newKey) {
            throw new Error("Both oldKey and newKey are required");
        }

        try {
            await s3.send(new CopyObjectCommand({
                Bucket: bucketName,
                CopySource: `${bucketName}/${oldKey}`,
                Key: newKey,
                ACL: ObjectCannedACL.private
            }));

            await s3.send(new DeleteObjectCommand({
                Bucket: bucketName,
                Key: oldKey
            }));

            const url = `https://${bucketName}.s3.${region}.amazonaws.com/${newKey}`;

            return { key: newKey, url };

        } catch (error: any) {
            throw new Error(`${error.message}`);
        }
    }
);

});