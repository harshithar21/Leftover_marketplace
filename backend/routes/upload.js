const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const jwt = require('jsonwebtoken');

const router = express.Router();
const SECRET = process.env.JWT_SECRET || 'leftover_secret';

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = 'uploads/listings';
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    cb(null, `listing-${Date.now()}${path.extname(file.originalname)}`);
  },
});

const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

// POST /api/upload/listing-image
router.post('/listing-image', upload.single('image'), (req, res) => {
  const auth = req.headers.authorization || '';
  if (!auth.startsWith('Bearer ')) return res.status(401).json({ message: 'Not authorized' });
  try {
    jwt.verify(auth.split(' ')[1], SECRET);
  } catch {
    return res.status(401).json({ message: 'Invalid token' });
  }
  if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
  res.json({ imageUrl: `/uploads/listings/${req.file.filename}` });
});

module.exports = router;
