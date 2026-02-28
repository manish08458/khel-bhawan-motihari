/**
 * Photos API routes - Get all uploaded gallery photos
 */
const express = require('express');
const router = express.Router();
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

module.exports = router;
