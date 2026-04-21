const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Listing = require('../models/Listing');
const Restaurant = require('../models/Restaurant');
const { protect, restrictTo } = require('../middleware/auth');

const router = express.Router();

// Multer setup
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

// GET all active listings (public)
router.get('/', async (req, res) => {
  try {
    const { category, dietary, maxPrice, search, date } = req.query;
    const query = { status: 'active', quantityAvailable: { $gt: 0 } };

    if (category) query.category = category;
    if (dietary) query.dietary = { $in: dietary.split(',') };
    if (maxPrice) query.discountedPrice = { $lte: Number(maxPrice) };
    if (date) {
      const d = new Date(date);
      query.pickupDate = { $gte: d, $lt: new Date(d.getTime() + 86400000) };
    }
    if (search) query.title = { $regex: search, $options: 'i' };

    const listings = await Listing.find(query)
      .populate('restaurant', 'name logo address cuisine rating')
      .sort({ createdAt: -1 });

    res.json(listings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET single listing
router.get('/:id', async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id).populate(
      'restaurant',
      'name logo address cuisine rating phone operatingHours'
    );
    if (!listing) return res.status(404).json({ message: 'Listing not found' });
    res.json(listing);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// CREATE listing (restaurant only)
router.post('/', protect, restrictTo('restaurant'), upload.single('image'), async (req, res) => {
  try {
    const restaurant = await Restaurant.findOne({ owner: req.user._id });
    if (!restaurant) return res.status(404).json({ message: 'Create a restaurant profile first' });

    const data = { ...req.body, restaurant: restaurant._id };
    if (req.file) data.image = `/uploads/listings/${req.file.filename}`;

    data.quantityAvailable = data.quantity;
    data.dietary = req.body.dietary ? req.body.dietary.split(',') : [];
    data.pickupDate = new Date(req.body.pickupDate);

    const listing = await Listing.create(data);
    res.status(201).json(listing);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// UPDATE listing
router.patch('/:id', protect, restrictTo('restaurant'), async (req, res) => {
  try {
    const restaurant = await Restaurant.findOne({ owner: req.user._id });
    const listing = await Listing.findOneAndUpdate(
      { _id: req.params.id, restaurant: restaurant._id },
      req.body,
      { new: true }
    );
    if (!listing) return res.status(404).json({ message: 'Listing not found' });
    res.json(listing);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE listing
router.delete('/:id', protect, restrictTo('restaurant'), async (req, res) => {
  try {
    const restaurant = await Restaurant.findOne({ owner: req.user._id });
    await Listing.findOneAndDelete({ _id: req.params.id, restaurant: restaurant._id });
    res.json({ message: 'Listing deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
