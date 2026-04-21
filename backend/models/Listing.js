const mongoose = require('mongoose');

const listingSchema = new mongoose.Schema(
  {
    restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    image: { type: String, default: '' },
    originalPrice: { type: Number, required: true },
    discountedPrice: { type: Number, required: true },
    quantity: { type: Number, required: true, min: 1 },
    quantityAvailable: { type: Number, required: true },
    category: {
      type: String,
      enum: ['Meal', 'Snack', 'Dessert', 'Drink', 'Bread & Pastry', 'Mixed Box', 'Other'],
      default: 'Meal',
    },
    dietary: [{ type: String, enum: ['Veg', 'Vegan', 'Non-Veg', 'Gluten-Free', 'Dairy-Free'] }],
    pickupTime: {
      start: { type: String, required: true },
      end: { type: String, required: true },
    },
    pickupDate: { type: Date, required: true },
    status: {
      type: String,
      enum: ['active', 'sold-out', 'expired', 'cancelled'],
      default: 'active',
    },
    tags: [String],
  },
  { timestamps: true }
);

// Virtual for discount percentage
listingSchema.virtual('discountPercent').get(function () {
  return Math.round(((this.originalPrice - this.discountedPrice) / this.originalPrice) * 100);
});

listingSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Listing', listingSchema);
