// backend/controllers/uploadController.js
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { sendJson, sendError } = require('../utils/response');

const UPLOADS_DIR = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

async function uploadImage(req, res) {
  try {
    const { file_name, file_data } = req.body || {};

    if (!file_data) {
      return sendError(res, 400, 'Missing base64 image data');
    }

    // Validate size (max 5MB)
    const base64Data = file_data.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '');
    const buffer = Buffer.from(base64Data, 'base64');
    if (buffer.length > 5 * 1024 * 1024) {
      return sendError(res, 400, 'Image file exceeds maximum 5MB size limit');
    }

    // Validate extension / mime
    const ext = (file_name ? path.extname(file_name) : '.png') || '.png';
    const allowedExts = ['.png', '.jpg', '.jpeg', '.webp', '.gif', '.svg'];
    if (!allowedExts.includes(ext.toLowerCase())) {
      return sendError(res, 400, 'Invalid image format. Allowed: PNG, JPG, JPEG, WEBP, GIF, SVG');
    }

    const uniqueName = `tsc_${Date.now()}_${crypto.randomBytes(4).toString('hex')}${ext}`;
    const filePath = path.join(UPLOADS_DIR, uniqueName);
    fs.writeFileSync(filePath, buffer);

    // Return URL accessible via /uploads/<filename>
    const host = req.headers.host || 'localhost:5000';
    const protocol = String(req.headers['x-forwarded-proto'] || 'http')
      .split(',')[0]
      .trim();
    const fileUrl = `${protocol}://${host}/uploads/${uniqueName}`;

    return sendJson(res, 200, {
      success: true,
      image_url: fileUrl,
      storage: 'local'
    });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
}

async function deleteImage(req, res) {
  try {
    const { image_url } = req.body || {};
    if (!image_url || typeof image_url !== 'string') {
      return sendError(res, 400, 'image_url is required.');
    }

    const cleanUrl = image_url.trim();

    if (cleanUrl.includes('/uploads/')) {
      const fileName = path.basename(cleanUrl.split('?')[0]);
      const localPath = path.join(UPLOADS_DIR, fileName);
      if (fs.existsSync(localPath)) {
        fs.unlinkSync(localPath);
      }
      return sendJson(res, 200, { success: true, message: 'Local image deleted.' });
    }

    return sendJson(res, 200, { success: true, message: 'External image reference removed.' });
  } catch (err) {
    return sendError(res, 500, err.message);
  }
}

module.exports = {
  uploadImage,
  deleteImage
};
