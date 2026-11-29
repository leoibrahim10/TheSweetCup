// backend/controllers/uploadController.js
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { supabase, isSupabaseConfigured } = require('../config/supabase');
const { sendJson, sendError } = require('../utils/response');

const UPLOADS_DIR = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

async function uploadImage(req, res) {
  try {
    const { file_name, file_data, content_type } = req.body || {};

    if (!file_data) {
      return sendError(res, 400, 'Missing base64 image data');
    }

    // Validate size (max 5MB)
    const base64Data = file_data.replace(/^data:image\/\w+;base64,/, '');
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

    // 1. Try Supabase Storage if configured
    if (isSupabaseConfigured() && supabase) {
      try {
        const { data, error } = await supabase.storage
          .from('product-images')
          .upload(uniqueName, buffer, {
            contentType: content_type || 'image/png',
            upsert: false
          });

        if (!error && data) {
          const { data: publicUrlData } = supabase.storage
            .from('product-images')
            .getPublicUrl(uniqueName);

          return sendJson(res, 200, {
            success: true,
            image_url: publicUrlData.publicUrl,
            storage: 'supabase'
          });
        }
      } catch (uploadErr) {
        console.warn('Supabase storage upload failed, falling back to local static storage:', uploadErr.message);
      }
    }

    // 2. Save locally and serve via API
    const filePath = path.join(UPLOADS_DIR, uniqueName);
    fs.writeFileSync(filePath, buffer);

    // Return URL accessible via /uploads/<filename>
    const host = req.headers.host || 'localhost:5000';
    const protocol = req.headers['x-forwarded-proto'] || 'http';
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

    // 1. Delete from Supabase Storage if URL belongs to product-images bucket
    if (isSupabaseConfigured() && supabase && cleanUrl.includes('/product-images/')) {
      const fileName = cleanUrl.split('/product-images/').pop().split('?')[0];
      if (fileName) {
        const { error } = await supabase.storage.from('product-images').remove([fileName]);
        if (error) {
          return sendError(res, 400, `Failed to delete image from storage: ${error.message}`);
        }
        return sendJson(res, 200, { success: true, message: 'Image deleted from Supabase Storage.' });
      }
    }

    // 2. Delete from local uploads if URL points to /uploads/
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
