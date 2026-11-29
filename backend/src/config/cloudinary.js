const cloudinary = require('cloudinary').v2;
const env = require('./env');

const cloudName = env.cloudinary.cloudName;
const apiKey = env.cloudinary.apiKey;
const apiSecret = env.cloudinary.apiSecret;

cloudinary.config({
  cloud_name: cloudName,
  api_key: apiKey,
  api_secret: apiSecret,
  secure: true,
});

/**
 * Check if Cloudinary credentials are set up.
 */
const isCloudinaryConfigured = () => Boolean(cloudName && apiKey && apiSecret);

/**
 * Upload a file buffer directly to Cloudinary.
 * @param {Buffer} buffer - File buffer from multer memoryStorage
 * @param {string} [folder='gastrack/products'] - Cloudinary folder
 * @returns {Promise<import('cloudinary').UploadApiResponse>}
 */
const uploadToCloudinary = (buffer, folder = 'gastrack/products') => {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );
    uploadStream.end(buffer);
  });
};

module.exports = {
  cloudinary,
  isCloudinaryConfigured,
  uploadToCloudinary,
};
