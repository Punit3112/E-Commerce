import { v2 as cloudinary } from 'cloudinary';

const configureCloudinary = () => {
  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_SECRET_KEY } = process.env;
  const missingVariables = [
    !CLOUDINARY_CLOUD_NAME && 'CLOUDINARY_CLOUD_NAME',
    !CLOUDINARY_API_KEY && 'CLOUDINARY_API_KEY',
    !CLOUDINARY_SECRET_KEY && 'CLOUDINARY_SECRET_KEY'
  ].filter(Boolean);

  if (missingVariables.length) {
    console.warn(
      `Cloudinary is disabled; missing environment variables: ${missingVariables.join(', ')}`
    );
    return false;
  }

  cloudinary.config({
    cloud_name: CLOUDINARY_CLOUD_NAME,
    api_key: CLOUDINARY_API_KEY,
    api_secret: CLOUDINARY_SECRET_KEY
  });

  return true;
};

export default configureCloudinary;
