/**
 * Contact API routes - Handle contact form submissions
 */
const express = require('express');
const router = express.Router();
const Contact = require('../models/Contact');

// POST /api/contact - Save contact form data
router.post('/', async (req, res) => {
  try {
    const { name, phone, message } = req.body;

    // Basic validation
    if (!name || !phone || !message) {
      return res.status(400).json({
        success: false,
        message: 'Please provide name, phone, and message'
      });
    }

    const contact = new Contact({
      name: name.trim(),
      phone: phone.trim(),
      message: message.trim()
    });

    await contact.save();

    res.status(201).json({
      success: true,
      message: 'Thank you! Your message has been sent successfully.'
    });
  } catch (err) {
    console.error('Contact save error:', err);
    if (err.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        message: Object.values(err.errors).map(e => e.message).join(', ')
      });
    }
    res.status(500).json({
      success: false,
      message: 'Server error. Please try again later.'
    });
  }
});

module.exports = router;
