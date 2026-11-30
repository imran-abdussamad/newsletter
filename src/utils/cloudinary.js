const cloudinary = require("cloudinary").v2;

const config = {
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
};

const missingConfig = Object.entries(config)
  .filter(([, value]) => !value)
  .map(([key]) => key);

if (missingConfig.length > 0) {
  throw new Error(
    `Missing Cloudinary configuration: ${missingConfig.join(", ")}`
  );
}

cloudinary.config(config);

module.exports = cloudinary;
