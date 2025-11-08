import type { Request, Response } from 'express';
import * as fs from 'fs';
import * as path from 'path';

// confirm the temporary upload directory exists
const tempDir = 'tmp/uploads/';
if (!fs.existsSync(tempDir)) {
  fs.mkdirSync(tempDir, { recursive: true });
}

export async function upload3DFileController(req: Request, res: Response) {
  if (!req.file) {
    return res.status(400).json({ ok: false, error: 'No file uploaded' });
  }

  const userId = req.user?.id || 'anonymous'; // 
  const fileBuffer = req.file.buffer;
  const ext = path.extname(req.file.originalname);
  const fileName = `${userId}-${Date.now()}${ext}`; // 
  const filePath = path.join(tempDir, fileName);

  try {
    // save the file to the temporary directory
    fs.writeFileSync(filePath, fileBuffer);

    res.json({
      ok: true,
      data: {
        tempFilePath: filePath,
        originalName: req.file.originalname,
        fileSize: req.file.size,
        message: '3D file uploaded and saved successfully',
      },
    });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'Failed to save file' });
  }
}