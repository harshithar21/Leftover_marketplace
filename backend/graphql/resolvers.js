const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Restaurant = require('../models/Restaurant');
const Listing = require('../models/Listing');
const Order = require('../models/Order');

const SECRET = process.env.JWT_SECRET || 'leftover_secret';

const signToken = (id) => jwt.sign({ id }, SECRET, { expiresIn: '7d' });

// Helper — get user from context (req headers)
const getUser = (context) => {
  const auth = context.req.headers.authorization || '';
  if (!auth.startsWith('Bearer ')) return null;
  try {
    const decoded = jwt.verify(auth.split(' ')[1], SECRET);
    return decoded;
  } catch {
    return null;
  }
};

const requireAuth = (context) => {
  const user = getUser(context);
  if (!user) throw new Error('Not authenticated. Please log in.');
  return user;
};

const requireRole = (context, role) => {
  const user = requireAuth(context);
  if (user.role !== role) throw new Error(`Only ${role}s can do this.`);
  return user;
};

// ── Helper: map Mongoose doc → GraphQL shape ─────────────
const mapListing = (doc) => {
  if (!doc) return null;
  const obj = doc.toObject ? doc.toObject({ virtuals: true }) : doc;
  return {
    ...obj,
    id: obj._id.toString(),
    pickupDate: obj.pickupDate ? obj.pickupDate.toISOString() : null,
    discountPercent: Math.round(((obj.originalPrice - obj.discountedPrice) / obj.originalPrice) * 100),
    restaurant: obj.restaurant
      ? { ...obj.restaurant, id: (obj.restaurant._id || obj.restaurant).toString() }
      : null,
  };
};

const mapOrder = (doc) => {
  const obj = doc.toObject ? doc.toObject() : doc;
  return {
    ...obj,
    id: obj._id.toString(),
    createdAt: obj.createdAt ? obj.createdAt.toISOString() : new Date().toISOString(),
    listing: obj.listing ? mapListing(obj.listing) : null,
    restaurant: obj.restaurant
      ? { ...obj.restaurant, id: (obj.restaurant._id || obj.restaurant).toString() }
      : null,
  };
};

const mapRestaurant = (doc) => {
  if (!doc) return null;
  const obj = doc.toObject ? doc.toObject() : doc;
  return { ...obj, id: obj._id.toString() };
};

// ── RESOLVERS ─────────────────────────────────────────────
const resolvers = {
  Query: {
    listings: async ({ filter }, context) => {
      const query = { status: 'active', quantityAvailable: { $gt: 0 } };
      if (filter) {
        if (filter.category) query.category = filter.category;
        if (filter.maxPrice) query.discountedPrice = { $lte: filter.maxPrice };
        if (filter.search) query.title = { $regex: filter.search, $options: 'i' };
        if (filter.dietary && filter.dietary.length) query.dietary = { $in: filter.dietary };
      }
      const docs = await Listing.find(query)
        .populate('restaurant', 'name logo address cuisine rating')
        .sort({ createdAt: -1 });
      return docs.map(mapListing);
    },

    listing: async ({ id }) => {
      const doc = await Listing.findById(id).populate(
        'restaurant',
        'name logo address cuisine rating phone operatingHours'
      );
      return mapListing(doc);
    },

    restaurants: async () => {
      const docs = await Restaurant.find();
      return docs.map(mapRestaurant);
    },

    restaurant: async ({ id }) => {
      const doc = await Restaurant.findById(id);
      return mapRestaurant(doc);
    },

    myRestaurant: async (_, context) => {
      const auth = requireRole(context, 'restaurant');
      const doc = await Restaurant.findOne({ owner: auth.id });
      if (!doc) throw new Error('No restaurant profile found');
      return mapRestaurant(doc);
    },

    myOrders: async (_, context) => {
      const auth = requireRole(context, 'customer');
      const docs = await Order.find({ customer: auth.id })
        .populate('listing', 'title image pickupTime pickupDate')
        .populate('restaurant', 'name address logo')
        .sort({ createdAt: -1 });
      return docs.map(mapOrder);
    },

    restaurantOrders: async (_, context) => {
      const auth = requireRole(context, 'restaurant');
      const restaurant = await Restaurant.findOne({ owner: auth.id });
      if (!restaurant) throw new Error('Restaurant not found');
      const docs = await Order.find({ restaurant: restaurant._id })
        .populate('listing', 'title image pickupTime pickupDate')
        .populate({ path: 'customer', select: 'name email' })
        .sort({ createdAt: -1 });
      return docs.map(mapOrder);
    },

    me: async (_, context) => {
      const auth = getUser(context);
      if (!auth) return null;
      const user = await User.findById(auth.id).select('-password');
      return user
        ? { id: user._id.toString(), name: user.name, email: user.email, role: user.role }
        : null;
    }
  },

  Mutation: {
    register: async ({ input }) => {
      const { name, email, password, role } = input;
      const existing = await User.findOne({ email });
      if (existing) throw new Error('Email already in use');
      const user = await User.create({ name, email, password, role });
      const token = signToken(user._id.toString());
      return {
        token,
        user: { id: user._id.toString(), name: user.name, email: user.email, role: user.role }
      };
    },

    login: async ({ input }) => {
      const { email, password } = input;
      const user = await User.findOne({ email });
      if (!user || !(await user.comparePassword(password))) {
        throw new Error('Invalid email or password');
      }
      const token = signToken(user._id.toString());
      return {
        token,
        user: { id: user._id.toString(), name: user.name, email: user.email, role: user.role }
      };
    },

    createRestaurant: async ({ input }, context) => {
      const auth = requireRole(context, 'restaurant');
      const existing = await Restaurant.findOne({ owner: auth.id });
      if (existing) throw new Error('Restaurant profile already exists');
      const doc = await Restaurant.create({
        ...input,
        owner: auth.id,
        operatingHours: {
          open: input.openTime || '09:00',
          close: input.closeTime || '22:00'
        }
      });
      return mapRestaurant(doc);
    },

    updateRestaurant: async ({ input }, context) => {
      const auth = requireRole(context, 'restaurant');
      const doc = await Restaurant.findOneAndUpdate(
        { owner: auth.id },
        {
          ...input,
          operatingHours: { open: input.openTime, close: input.closeTime }
        },
        { new: true }
      );
      return mapRestaurant(doc);
    },

    createListing: async ({ input }, context) => {
      const auth = requireRole(context, 'restaurant');
      const restaurant = await Restaurant.findOne({ owner: auth.id });
      if (!restaurant) throw new Error('Create a restaurant profile first');
      if (input.discountedPrice >= input.originalPrice) {
        throw new Error('Discounted price must be lower than original price');
      }
      const doc = await Listing.create({
        ...input,
        restaurant: restaurant._id,
        quantityAvailable: input.quantity,
        dietary: input.dietary || [],
        pickupDate: new Date(input.pickupDate),
        pickupTime: {
          start: input.pickupTimeStart,
          end: input.pickupTimeEnd
        }
      });
      await doc.populate('restaurant', 'name address cuisine rating');
      return mapListing(doc);
    },

    updateListingStatus: async ({ id, status }, context) => {
      const auth = requireRole(context, 'restaurant');
      const restaurant = await Restaurant.findOne({ owner: auth.id });
      const doc = await Listing.findOneAndUpdate(
        { _id: id, restaurant: restaurant._id },
        { status },
        { new: true }
      ).populate('restaurant');
      if (!doc) throw new Error('Listing not found');
      return mapListing(doc);
    },

    deleteListing: async ({ id }, context) => {
      const auth = requireRole(context, 'restaurant');
      const restaurant = await Restaurant.findOne({ owner: auth.id });
      await Listing.findOneAndDelete({ _id: id, restaurant: restaurant._id });
      return true;
    },

    placeOrder: async ({ input }, context) => {
      const auth = requireRole(context, 'customer');
      const { listingId, quantity, notes } = input;
      const listing = await Listing.findById(listingId).populate('restaurant');
      if (!listing || listing.status !== 'active') throw new Error('Listing not available');
      if (listing.quantityAvailable < quantity) throw new Error('Not enough quantity available');

      const order = await Order.create({
        customer: auth.id,
        listing: listing._id,
        restaurant: listing.restaurant._id,
        quantity,
        totalPrice: listing.discountedPrice * quantity,
        notes: notes || ''
      });

      listing.quantityAvailable -= quantity;
      if (listing.quantityAvailable === 0) listing.status = 'sold-out';
      await listing.save();

      await order.populate(['listing', 'restaurant']);
      return mapOrder(order);
    },

    updateOrderStatus: async ({ id, status }, context) => {
      requireRole(context, 'restaurant');
      const doc = await Order.findByIdAndUpdate(id, { status }, { new: true })
        .populate('listing')
        .populate('restaurant');
      return mapOrder(doc);
    },

    cancelOrder: async ({ id }, context) => {
      const auth = requireRole(context, 'customer');
      const order = await Order.findOne({ _id: id, customer: auth.id });
      if (!order) throw new Error('Order not found');
      if (order.status !== 'pending') throw new Error('Can only cancel pending orders');

      order.status = 'cancelled';
      await order.save();

      await Listing.findByIdAndUpdate(order.listing, {
        $inc: { quantityAvailable: order.quantity },
        status: 'active'
      });

      await order.populate(['listing', 'restaurant']);
      return mapOrder(order);
    }
  }
};

module.exports = resolvers;