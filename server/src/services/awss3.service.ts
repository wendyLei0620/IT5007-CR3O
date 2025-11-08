import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import * as fs from 'fs';
import * as path from 'path';

const s3Client = new S3Client({
  region: process.env.AWS_REGION || 'ap-southeast-1',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
});

const BUCKET_NAME = process.env.AWS_S3_BUCKET || 'your_bucket_name';

/**
 * Upload a .gcode file to S3.
 * @param filePath - Local path to the .gcode file
 * @param key - S3 key (path) for the uploaded file, e.g., 'gcodes/product-123.gcode'
 * @returns S3 URL of the uploaded file
 */
export async function uploadFileToS3(filePath: string, key: string): Promise<string> {
  const fileContent = fs.readFileSync(filePath);
  const ext = path.extname(filePath).toLowerCase();
  
  // Only .gcode files are supported for upload
  if (ext !== '.gcode') {
    throw new Error(`Unsupported file type: ${ext}. Only .gcode files are allowed.`);
  }

  const command = new PutObjectCommand({
    Bucket: BUCKET_NAME,
    Key: key,
    Body: fileContent,
    ContentType: 'text/x.gcode',
  });

  await s3Client.send(command);

  // 返回 S3 文件 URL
  return `https://${BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;
}

// 删除本地临时文件
export function deleteLocalFile(filePath: string): void {
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
}

/**
 * Upload a sliced G-code file to S3 and delete the local cached file.
 * 
 * Workflow:
 * 1. Validate that filePath is a .gcode file
 * 2. Upload to S3
 * 3. Delete local cached file after successful upload
 * 4. Return S3 URL
 * 
 * @param filePath - Local path to the sliced .gcode file (from slicer output)
 * @param key - S3 key (optional). If not provided, defaults to 'gcodes/<filename>'
 * @returns S3 URL of the uploaded .gcode file
 * @throws Error if file is not .gcode or upload fails
 * 
 * Usage example (in order.service.processPayment):
 * ```
 * const s3Url = await uploadGcodeAndRemove(product.tempFilePath, `gcodes/product-${product._id}.gcode`);
 * product.fileUrl = s3Url;
 * await product.save();
 * ```
 */
export async function uploadGcodeAndRemove(filePath: string, key?: string): Promise<string> {
  const ext = path.extname(filePath).toLowerCase();
  if (ext !== '.gcode') {
    throw new Error(`Invalid file type: ${ext}. Only .gcode files can be uploaded.`);
  }

  // default key if not provided: gcodes/<basename>
  const uploadKey = key || `gcodes/${path.basename(filePath)}`;

  const url = await uploadFileToS3(filePath, uploadKey);

  // remove local cache after successful upload
  try {
    deleteLocalFile(filePath);
  } catch (err) {
    // log but do not fail the upload
    console.error('Failed to delete local gcode file:', filePath, err);
  }

  return url;
}