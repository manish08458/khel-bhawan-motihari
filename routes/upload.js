/**
 * Upload API routes - Handle gym photo uploads with Multer
 */
const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Photo = require('../models/Photo');

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Allowed image MIME types
const ALLOWED_MIMES = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname) || '.jpg';
    cb(null, 'gym-' + uniqueSuffix + ext);
  }
});

const fileFilter = (req, file, cb) => {
  if (ALLOWED_MIMES.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only JPEG, PNG, GIF, and WebP images are allowed.'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: MAX_FILE_SIZE }
});

// POST /api/upload - Upload single gym photo
router.post('/', (req, res, next) => {
  upload.single('photo')(req, res, async (err) => {
    // Handle Multer errors (file size, etc.)
    if (err) {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(400).json({
            success: false,
            message: 'File too large. Maximum size is 5MB.'
          });
        }
        return res.status(400).json({
          success: false,
          message: err.message || 'File upload error'
        });
      }
      // Handle fileFilter errors (invalid file type)
      if (err.message && err.message.includes('Invalid file type')) {
        return res.status(400).json({ success: false, message: err.message });
      }
      return res.status(400).json({
        success: false,
        message: err.message || 'Upload failed'
      });
    }

    // Process successful upload
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: 'No file uploaded. Please select an image.'
        });
      }

      // Store path relative to public serving (e.g. /uploads/filename.jpg)
      const imageUrl = '/uploads/' + req.file.filename;

      const photo = new Photo({ imageUrl });
      await photo.save();

      res.status(201).json({
        success: true,
        message: 'Photo uploaded successfully',
        photo: {
          id: photo._id,
          imageUrl: photo.imageUrl,
          createdAt: photo.createdAt
        }
      });
    } catch (err) {
      console.error('Upload error:', err);
      res.status(500).json({
        success: false,
        message: 'Failed to upload photo'
      });
    }
  });
});

module.exports = router;
