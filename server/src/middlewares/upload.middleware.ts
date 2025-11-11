import multer from 'multer';

// 配置：使用内存存储，不写入磁盘
const storage = multer.memoryStorage();

// 文件过滤：接收所有类型的文件（Blob 可能没有正确的 MIME 类型）
const fileFilter = (
  req: any,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback
) => {
  // 允许的 MIME 类型（包括 Blob 可能的类型）
  const allowedMimes = [
    'image/png', 
    'image/jpeg', 
    'image/jpg', 
    'image/gif',
    'application/octet-stream',  // Blob 默认类型
    'image/*',                    // 所有图片类型
  ];
  
  // 检查 MIME 类型是否在允许列表中
  const isAllowed = allowedMimes.some(mime => {
    if (mime === 'image/*') {
      return file.mimetype?.startsWith('image/');
    }
    return file.mimetype === mime;
  });

  if (isAllowed || !file.mimetype) {
    // 如果没有 MIME 类型，直接通过（Blob 可能没有）
    cb(null, true);
  } else {
    cb(new Error(`Invalid file type: ${file.mimetype}`));
  }
};

// 创建 multer 实例
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB 限制
  },
});

export default upload;
