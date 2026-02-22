const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { protect } = require('../middleware/authMiddleware');

// Configure multer storage
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    // Save files directly into the backend/uploads directory
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    // Generate a unique filename: profile-123456789.jpg
    cb(null, 'profile-' + Date.now() + path.extname(file.originalname));
  }
});

// File filter to accept images only
const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Not an image! Please upload an image.'), false);
  }
};

const upload = multer({ storage: storage, fileFilter: fileFilter });

// Admin-only upload route
router.post('/', protect, upload.single('profileImage'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'No file uploaded' });
  }

  // Construct the URL to access the uploaded file
  // Using the request host to dynamically build the full URL (e.g. http://localhost:5001/uploads/image.jpg)
  const fileUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
  
  res.status(200).json({ 
    message: 'Image uploaded successfully',
    imageUrl: fileUrl 
  });
});

module.exports = router;
