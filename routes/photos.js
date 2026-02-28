/**
 * Photos API routes - Get / delete uploaded gallery photos
 */
const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const Photo = require('../models/Photo');

// GET /api/photos - Get all uploaded photos (newest first)
router.get('/', async (req, res) => {
  try {
    const photos = await Photo.find().sort({ createdAt: -1 });
    res.json({
      success: true,
      photos
    });
  } catch (err) {
    console.error('Photos fetch error:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch photos'
    });
  }
});

// DELETE /api/photos/:id - Delete a photo and its file
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const photo = await Photo.findById(id);

    if (!photo) {
      return res.status(404).json({
        success: false,
        message: 'Photo not found'
      });
    }

    // Compute absolute path to the image file if it lives under /uploads
    if (photo.imageUrl) {
      const relativePath = photo.imageUrl.replace(/^\//, ''); // remove leading slash
      const filePath = path.join(__dirname, '..', relativePath);

      fs.unlink(filePath, (err) => {
        if (err && err.code !== 'ENOENT') {
          console.error('Failed to remove photo file:', err);
        }
      });
    }

    await Photo.findByIdAndDelete(id);

    res.json({
      success: true,
      message: 'Photo deleted successfully'
    });
  } catch (err) {
    console.error('Photo delete error:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to delete photo'
    });
  }
});

module.exports = router;
