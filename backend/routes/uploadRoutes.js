const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const { protect } = require('../middleware/authMiddleware');

// Cloudinary Configuration
const useCloudinary = process.env.CLOUDINARY_CLOUD_NAME && 
                     process.env.CLOUDINARY_API_KEY && 
                     process.env.CLOUDINARY_API_SECRET;

let upload;

if (useCloudinary) {
  console.log('Using Cloudinary for uploads');
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
  });

  const storage = new CloudinaryStorage({
    cloudinary: cloudinary,
    params: {
      folder: 'devops-chronicle',
      allowed_formats: ['jpg', 'png', 'jpeg', 'webp'],
      transformation: [{ width: 1000, height: 1000, crop: 'limit' }]
    },
  });
  upload = multer({ storage: storage });
} else {
  console.log('Cloudinary credentials missing, falling back to local storage');
  const storage = multer.diskStorage({
    destination: function (req, file, cb) {
      cb(null, 'uploads/');
    },
    filename: function (req, file, cb) {
      cb(null, 'profile-' + Date.now() + path.extname(file.originalname));
    }
  });
  
  const fileFilter = (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Not an image! Please upload an image.'), false);
    }
  };
  upload = multer({ storage: storage, fileFilter: fileFilter });
}

// Admin-only upload route
router.post('/', protect, upload.single('profileImage'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'No file uploaded' });
  }

  // Cloudinary returns 'path' or 'secure_url', local multer returns 'filename' or 'path'
  const fileUrl = useCloudinary ? req.file.path : `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
  
  console.log('File uploaded:', fileUrl);
  
  res.status(200).json({ 
    message: 'Image uploaded successfully',
    imageUrl: fileUrl 
  });
});

module.exports = router;
