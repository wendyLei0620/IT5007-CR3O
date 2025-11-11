import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';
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

// 1. 上传预览图并返回 S3 URL
export async function uploadThumbnail(
  fileBuffer: Buffer,
  userId: string
): Promise<string> {
  const randomNum = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  const key = `screenshots/${userId}-${Date.now()}-${randomNum}.png`;

  const command = new PutObjectCommand({
    Bucket: BUCKET_NAME,
    Key: key,
    Body: fileBuffer,
    ContentType: 'image/png',
    Metadata: {
      'user-id': userId,
      'type': 'preview',
      'uploaded-at': new Date().toISOString(),
    },
  });

  await s3Client.send(command);

  // 返回完整的 S3 URL
  return `https://${BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;
}

// 2. 创建 G-code 元文件（包含截图 URL）
export async function createGcodeMetadata(
  productData: {
    productId: string;
    productName: string;
    material: string;
    color: string;
    imageUrl: string;  // ← 截图的 S3 URL
    price: number;
    quantity?: number;
  }
): Promise<string> {
  const metadata = {
    productId: productData.productId,
    productName: productData.productName,
    material: productData.material,
    color: productData.color,
    imageUrl: productData.imageUrl,  // ← 关联截图 URL
    price: productData.price,
    quantity: productData.quantity || 1,
    createdAt: new Date().toISOString(),
  };

  // 返回 JSON 字符串（稍后上传到 S3）
  return JSON.stringify(metadata, null, 2);
}

// 3. 上传 G-code 文件和元数据到 S3
export async function uploadGcodeWithMetadata(
  gcodeFilePath: string,
  gcodeMetadataJson: string,  // ← G-code 元文件内容（JSON 字符串）
  key: string
): Promise<string> {
  const fileContent = fs.readFileSync(gcodeFilePath);

  const command = new PutObjectCommand({
    Bucket: BUCKET_NAME,
    Key: key,
    Body: fileContent,
    ContentType: 'text/x.gcode',
    Metadata: {
      'gcode-metadata': gcodeMetadataJson,  // ← 元数据作为 metadata 存储
      'uploaded-at': new Date().toISOString(),
    },
  });

  await s3Client.send(command);

  // 删除本地 G-code 文件
  deleteLocalFile(gcodeFilePath);

  return `https://${BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;
}

// 删除本地文件
export function deleteLocalFile(filePath: string): void {
  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
  }
}

// 4. 从 S3 读取 thumbnail（通过 URL）
export async function downloadThumbnail(thumbnailUrl: string): Promise<Buffer> {
  try {
    // 从 URL 提取 key
    // 格式: https://bucket.s3.region.amazonaws.com/key
    const urlParts = new URL(thumbnailUrl);
    const key = urlParts.pathname.substring(1); // 移除开头的 /

    const command = new GetObjectCommand({
      Bucket: BUCKET_NAME,
      Key: key,
    });

    const response = await s3Client.send(command);
    
    // 将 stream 转换为 Buffer
    if (!response.Body) {
      throw new Error('No data returned from S3');
    }

    const chunks: Buffer[] = [];
    const body = response.Body as any;

    for await (const chunk of body) {
      chunks.push(chunk);
    }

    return Buffer.concat(chunks);
  } catch (err) {
    console.error('Error downloading thumbnail from S3:', err);
    throw err;
  }
}