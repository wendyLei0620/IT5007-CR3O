import multer from 'multer';
import * as path from 'path';

const storage = multer.memoryStorage(); // Memory storage for uploaded files

// File verification based on extension
function isValidFile(buffer: Buffer, ext: string): boolean {
  if (buffer.length < 4) return false; // Minimum file size

  switch (ext) {
    case '.stl':
      // STL: ASCII starts with 'solid', Binary has specific structure
      const header = buffer.toString('utf8', 0, 5);
      if (header === 'solid') return true; // ASCII STL
      if (buffer.length >= 84) {
        const triangleCount = buffer.readUInt32LE(80);
        const expectedSize = 84 + triangleCount * 50;
        if (buffer.length === expectedSize) return true; // Binary STL
      }
      return false;

    case '.obj':
      // OBJ: Text format, check for common keywords
      const content = buffer.toString('utf8', 0, 100); // Check first 100 bytes
      return content.includes('#') || content.includes('v ') || content.includes('f '); // OBJ keywords

    case '.3mf':
      // 3MF: ZIP format, check ZIP signature
      return buffer[0] === 0x50 && buffer[1] === 0x4B && buffer[2] === 0x03 && buffer[3] === 0x04; // 'PK\x03\x04'

    default:
      return false;
  }
}

const fileFilter = (req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const allowedExtensions = ['.stl', '.obj', '.3mf'];
  const ext = path.extname(file.originalname).toLowerCase();

  if (!allowedExtensions.includes(ext)) { //if extension not allowed
    return cb(new Error('Only .stl, .obj, and .3mf files are allowed'));
  }

  if (!file.buffer) {//if file buffer is empty
    return cb(new Error('File buffer is empty'));
  }

  if (!isValidFile(file.buffer, ext)) { //if file is invalid format
    return cb(new Error(`File content does not match ${ext.toUpperCase()} format`));
  }

  cb(null, true);
};

export const upload3DFile = multer({
  storage,  // memoryStorage
  fileFilter, //function to validate file
  limits: { fileSize: 50 * 1024 * 1024 }, // 50 MB limit
}).single('3dFile'); // Change field name to '3dFile'