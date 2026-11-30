import multer from 'multer';

const imageFields = ['image1', 'image2', 'image3', 'image4'].map((name) => ({
  name,
  maxCount: 1
}));

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    files: imageFields.length,
    fileSize: 5 * 1024 * 1024
  },
  fileFilter: (req, file, callback) => {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)) {
      return callback(new Error('Product images must be JPEG, PNG, or WebP'));
    }
    return callback(null, true);
  }
});

const uploadProductImages = (req, res, next) => {
  upload.fields(imageFields)(req, res, (error) => {
    if (error) {
      return res.status(400).json({ success: false, message: error.message });
    }
    return next();
  });
};

export default uploadProductImages;
