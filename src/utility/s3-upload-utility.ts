import { MultipartFile } from 'fastify-multipart';
import { ALLOWED_MIME_TYPES } from '../constants/mimeTypes';
import { FastifyRequest } from 'fastify';
 
interface UploadOptions {
  folder: string;
  maxSize?: number;
  allowedTypes?: string[];
}
 
export const handleFileUpload = async (
  req: FastifyRequest,
  options: UploadOptions
) => {
  const data = await req.file();
  if (!data) {
    return {
      status: 400,
      body: {
        success: false,
        message: 'No file uploaded',
      },
    };
  }
 
  const allowedTypes = options.allowedTypes || ALLOWED_MIME_TYPES;
  if (!allowedTypes.includes(data.mimetype)) {
    return {
      status: 400,
      body: {
        success: false,
        message: 'Invalid file type',
      },
    };
  }
 
  const buffer = await data.toBuffer();
  const maxSize = options.maxSize ?? 5 * 1024 * 1024;
  if (buffer.length > maxSize) {
    return {
      status: 400,
      body: {
        success: false,
        message: 'File size too large. Max allowed is 5MB.',
      },
    };
  }
 
  const result = await (req.server as any).s3Upload(
    {
      filename: data.filename,
      file: buffer,
      mimetype: data.mimetype,
      originalname: data.filename,
    },
    options.folder
  );
 
  const presignedUrl = await (req.server as any).s3Presign(result.key, 3600);
 
  return {
    status: 200,
    body: {
      success: true,
      message: 'File uploaded successfully',
      data: {
        url: presignedUrl,
        key: result.key,
        filename: data.filename,
        mimetype: data.mimetype
      },
    },
  };
};

export const handleFormDataFileUpload = async (
    file: MultipartFile,
    req: FastifyRequest,
    options: UploadOptions
) => {
    if (!file) {
        return {
            status: 400,
            body: {
                success: false,
                message: 'No file uploaded',
            },
        };
    }

    const allowedTypes = options.allowedTypes || ALLOWED_MIME_TYPES;
    if (!allowedTypes.includes(file.mimetype)) {
        return {
            status: 400,
            body: {
                success: false,
                message: 'Invalid file type',
            },
        };
    }

    const buffer = await file.toBuffer();
    const maxSize = options.maxSize ?? 5 * 1024 * 1024;
    if (buffer.length > maxSize) {
        return {
            status: 400,
            body: {
                success: false,
                message: 'File size too large. Max allowed is 5MB.',
            },
        };
    }

    const result = await (req.server as any).s3Upload(
        {
            filename: file.filename,
            file: buffer,
            mimetype: file.mimetype,
            originalname: file.filename,
        },
        options.folder
    );

    const presignedUrl = await (req.server as any).s3Presign(result.key, 3600);

    return {
        status: 200,
        body: {
            success: true,
            message: 'File uploaded successfully',
            data: {
                url: presignedUrl,
                key: result.key,
                filename: file.filename,
                mimetype: file.mimetype,
                file: buffer
            },
        },
    };
};

export const handleMultipleFileUpload = async (
  req: FastifyRequest,
  options: UploadOptions
) => {
  const parts = req.parts(); 
  const allowedTypes = options.allowedTypes || ALLOWED_MIME_TYPES;
  const maxSize = options.maxSize ?? 5 * 1024 * 1024;

  const uploadedFiles: any[] = [];
  let fileFound = false;

  for await (const part of parts) {
    if (part.file) {
      fileFound = true;

      if (!allowedTypes.includes(part.mimetype)) {
        return {
          status: 400,
          body: {
            success: false,
            message: `Invalid file type for ${part.filename}`,
          },
        };
      }

      const buffer = await part.toBuffer();
      if (buffer.length > maxSize) {
        return {
          status: 400,
          body: {
            success: false,
            message: `File size too large for ${part.filename}. Max allowed is 5MB.`,
          },
        };
      }

      const result = await (req.server as any).s3Upload(
        {
          filename: part.filename,
          file: buffer,
          mimetype: part.mimetype,
          originalname: part.filename,
        },
        options.folder
      );

      const presignedUrl = await (req.server as any).s3Presign(result.key, 3600);

      uploadedFiles.push({
        url: presignedUrl,
        key: result.key,
        filename: part.filename,
        mimetype: part.mimetype,
      });
    }
  }

  if (!fileFound) {
    return {
      status: 400,
      body: {
        success: false,
        message: 'No files uploaded',
      },
    };
  }

  return {
    status: 200,
    body: {
      success: true,
      message: 'Files uploaded successfully',
      data: uploadedFiles,
    },
  };
};
