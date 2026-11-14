import { v2 as cloudinary } from "cloudinary";

const cloudName = process.env.CLOUDINARY_CLOUD_NAME || process.env.CLOUD_NAME || "";
const apiKey = process.env.CLOUDINARY_API_KEY || process.env.API_KEY || process.env.CLOUDINARY_KEY || "";
const apiSecret = process.env.CLOUDINARY_API_SECRET || process.env.API_SECRET || process.env.CLOUDINARY_SECRET || "";

/**
 * Configure Cloudinary with environment variables
 */
cloudinary.config({
  cloud_name: cloudName,
  api_key: apiKey,
  api_secret: apiSecret,
  secure: true,
});

/**
 * Check if Cloudinary credentials are fully configured
 */
export const isCloudinaryConfigured = () => {
  return Boolean(
    (process.env.CLOUDINARY_CLOUD_NAME || process.env.CLOUD_NAME) &&
      (process.env.CLOUDINARY_API_KEY || process.env.API_KEY || process.env.CLOUDINARY_KEY) &&
      (process.env.CLOUDINARY_API_SECRET || process.env.API_SECRET || process.env.CLOUDINARY_SECRET)
  );
};

/**
 * Default Cloudinary avatar transformation settings:
 * - Square 400x400
 * - Face-aware smart crop (gravity: face)
 * - Auto format (WebP/AVIF where supported)
 * - Auto quality optimization
 */
const DEFAULT_AVATAR_TRANSFORMATION = [
  { width: 400, height: 400, crop: "fill", gravity: "face" },
  { quality: "auto", fetch_format: "auto" },
];

/**
 * Upload an image buffer to Cloudinary
 * @param {Buffer} buffer - In-memory image buffer
 * @param {Object} options - Custom upload options
 * @returns {Promise<{ secure_url: string, public_id: string }>}
 */
export const uploadImageBuffer = (buffer, options = {}) => {
  return new Promise((resolve, reject) => {
    if (!isCloudinaryConfigured()) {
      return reject(
        new Error(
          "Cloudinary credentials not configured. Please set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET."
        )
      );
    }

    const uploadOptions = {
      folder: "cookverse/avatars",
      resource_type: "image",
      transformation: DEFAULT_AVATAR_TRANSFORMATION,
      allowed_formats: ["jpg", "jpeg", "png", "webp"],
      ...options,
    };

    const uploadStream = cloudinary.uploader.upload_stream(
      uploadOptions,
      (error, result) => {
        if (error) return reject(error);
        resolve({
          secure_url: result.secure_url,
          public_id: result.public_id,
          format: result.format,
          width: result.width,
          height: result.height,
        });
      }
    );

    uploadStream.end(buffer);
  });
};

/**
 * Upload an image from a remote URL to Cloudinary (used for Google profile photo import)
 * @param {string} imageUrl - Verified remote image URL
 * @param {Object} options - Custom upload options
 * @returns {Promise<{ secure_url: string, public_id: string }>}
 */
export const uploadImageFromUrl = async (imageUrl, options = {}) => {
  if (!isCloudinaryConfigured()) {
    throw new Error(
      "Cloudinary credentials not configured. Please set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET."
    );
  }

  const uploadOptions = {
    folder: "cookverse/avatars/google",
    resource_type: "image",
    transformation: DEFAULT_AVATAR_TRANSFORMATION,
    ...options,
  };

  const result = await cloudinary.uploader.upload(imageUrl, uploadOptions);
  return {
    secure_url: result.secure_url,
    public_id: result.public_id,
    format: result.format,
    width: result.width,
    height: result.height,
  };
};

/**
 * Delete an image asset from Cloudinary
 * @param {string} publicId - Cloudinary asset public_id
 * @returns {Promise<any>}
 */
export const deleteImage = async (publicId) => {
  if (!publicId || !isCloudinaryConfigured()) {
    return null;
  }

  try {
    const result = await cloudinary.uploader.destroy(publicId, {
      resource_type: "image",
      invalidate: true,
    });
    return result;
  } catch (err) {
    console.warn("Cloudinary asset deletion error:", err.message);
    return null;
  }
};

export default {
  cloudinary,
  isCloudinaryConfigured,
  uploadImageBuffer,
  uploadImageFromUrl,
  deleteImage,
};
