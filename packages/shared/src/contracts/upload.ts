export type UploadInitInput = {
  filename: string;
  contentType: string;
  sizeBytes: number;
};

export type UploadInitResponse = {
  objectKey: string;
  uploadUrl: string;
  expiresInSeconds: number;
};

export type UploadCompleteInput = {
  objectKey: string;
  originalFilename?: string;
  sizeBytes: number;
};
