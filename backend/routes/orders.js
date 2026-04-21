const express = require('express');
const Order = require('../models/Order');
const Listing = require('../models/Listing');
const Restaurant = require('../models/Restaurant');
const { protect, restrictTo } = require('../middleware/auth');

const router = express.Router();

// Place an order
router.post('/', protect, restrictTo('customer'), async (req, res) => {
  try {
    const { listingId, quantity, notes } = req.body;
    const listing = await Listing.findById(listingId).populate('restaurant');

    if (!listing || listing.status !== 'active') {
      return res.status(400).json({ message: 'Listing not available' });
    }
    if (listing.quantityAvailable < quantity) {
      return res.status(400).json({ message: 'Not enough quantity available' });
    }

    const order = await Order.create({
      customer: req.user._id,
      listing: listing._id,
      restaurant: listing.restaurant._id,
      quantity,
      totalPrice: listing.discountedPrice * quantity,
      notes,
    });

    // Reduce available quantity
    listing.quantityAvailable -= quantity;
    if (listing.quantityAvailable === 0) listing.status = 'sold-out';
    await listing.save();

    await order.populate(['listing', 'restaurant']);
    res.status(201).json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get my orders (customer)
router.get('/my-orders', protect, restrictTo('customer'), async (req, res) => {
  try {
    const orders = await Order.find({ customer: req.user._id })
      .populate('listing', 'title image pickupTime pickupDate')
      .populate('restaurant', 'name address logo')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get restaurant orders (restaurant)
router.get('/restaurant-orders', protect, restrictTo('restaurant'), async (req, res) => {
  try {
    const restaurant = await Restaurant.findOne({ owner: req.user._id });
    if (!restaurant) return res.status(404).json({ message: 'Restaurant not found' });

    const orders = await Order.find({ restaurant: restaurant._id })
      .populate('listing', 'title image')
      .populate('customer', 'name email')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update order status (restaurant)
router.patch('/:id/status', protect, restrictTo('restaurant'), async (req, res) => {
  try {
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    );
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Cancel order (customer)
router.patch('/:id/cancel', protect, restrictTo('customer'), async (req, res) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, customer: req.user._id });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    if (order.status !== 'pending') {
      return res.status(400).json({ message: 'Cannot cancel this order' });
    }

    order.status = 'cancelled';
    await order.save();

    // Restore quantity
    await Listing.findByIdAndUpdate(order.listing, {
      $inc: { quantityAvailable: order.quantity },
      status: 'active',
    });

    res.json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
