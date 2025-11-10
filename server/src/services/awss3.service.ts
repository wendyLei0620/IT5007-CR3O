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

const BUCKET_NAME = process.env.AWS_S3_BUCKET || 'cr3o-gcode-storage';

// 上传 G-code 文件并添加元数据
export async function uploadGcodeWithMetadata(
  filePath: string, 
  key: string,
  metadata?: {
    productId?: string;
    productName?: string;
    material?: string;
    color?: string;
    screenshotKey?: string; // 预览图在 S3 中的路径
  }
): Promise<string> {
  const fileContent = fs.readFileSync(filePath);

  const command = new PutObjectCommand({
    Bucket: BUCKET_NAME,
    Key: key,
    Body: fileContent,
    ContentType: 'text/x.gcode',
    Metadata: {
      'product-id': metadata?.productId || '',
      'product-name': metadata?.productName || '',
      'material': metadata?.material || '',
      'color': metadata?.color || '',
      'screenshot-key': metadata?.screenshotKey || '',
      'uploaded-at': new Date().toISOString(),
    },
  });

  await s3Client.send(command);

  // 删除本地 G-code 文件
  deleteLocalFile(filePath);

  return `https://${BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;
  // return the S3 URL of the uploaded G-code file
}

// 上传预览图并返回 S3 key
export async function uploadScreenshot(
  fileBuffer: Buffer,
  productId: string
): Promise<string> {
  const key = `screenshots/${productId}-${Date.now()}.png`;

  const command = new PutObjectCommand({
    Bucket: BUCKET_NAME,
    Key: key,
    Body: fileBuffer,
    ContentType: 'image/png',
    Metadata: {
      'product-id': productId,
      'type': 'preview',
      'uploaded-at': new Date().toISOString(),
    },
  });

  await s3Client.send(command);

  return key; // 返回 key，稍后在 G-code 元数据中引用
}

// delete local file
export function deleteLocalFile(filePath: string): void {
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
}