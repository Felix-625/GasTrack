/**
 * File upload middleware using Multer.
 * Configured for LPG product photo uploads (JPG or PNG, max 2MB).
 */
const multer = require('multer');
const ApiError = require('../utils/apiError');

// In-memory buffer storage for direct streaming to Cloudinary or disk
const storage = multer.memoryStorage();

// File type filter: only JPG, JPEG, and PNG
const fileFilter = (req, file, cb) => {
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(
      ApiError.badRequest(
        'Invalid file type. Only JPG, PNG, and WebP images are allowed.',
        [{ field: 'photo', message: 'Allowed formats: .jpg, .jpeg, .png, .webp' }]
      ),
      false
    );
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5 Megabytes
  },
});

module.exports = upload;
