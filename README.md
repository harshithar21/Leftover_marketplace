# 🍱 leftover — Leftover Food Marketplace

> Save food. Save money. Save the planet.

A full-stack web platform where restaurants sell unsold food at discounted prices instead of throwing it away. Customers nearby can discover, order, and pick up great meals for up to 70% off.

---

## 🚀 Quick Start (Run in 5 minutes)

### Prerequisites
- Node.js v18+ ([download](https://nodejs.org))
- MongoDB running locally OR a free [MongoDB Atlas](https://cloud.mongodb.com) cluster

---

### 1. Clone / unzip the project
```bash
# If you have git:
# git clone <your-repo-url>

# Navigate into the project
cd leftover-marketplace
```

---

### 2. Set up the Backend

```bash
cd backend

# Install dependencies
npm install

# Create your .env file
cp .env.example .env

# Edit .env with your values:
# MONGODB_URI=mongodb://localhost:27017/leftover-marketplace
# JWT_SECRET=any_long_random_string_here
# PORT=5000

# Start the backend
npm run dev
```

✅ Backend running at: `http://localhost:5000`
✅ Health check: `http://localhost:5000/api/health`

---

### 3. Set up the Frontend

Open a **new terminal**:

```bash
cd frontend

# Install dependencies
npm install

# Start the React app
npm start
```

✅ Frontend running at: `http://localhost:3000`

The frontend proxies API calls to `localhost:5000` automatically (configured in package.json).

---

## 📁 Project Structure

```
leftover-marketplace/
├── backend/
│   ├── models/
│   │   ├── User.js          # User schema (customer & restaurant)
│   │   ├── Restaurant.js    # Restaurant profile schema
│   │   ├── Listing.js       # Food listing schema
│   │   └── Order.js         # Order schema
│   ├── routes/
│   │   ├── auth.js          # POST /register, POST /login, GET /me
│   │   ├── listings.js      # CRUD for food listings
│   │   ├── orders.js        # Place & manage orders
│   │   └── restaurants.js   # Restaurant profiles
│   ├── middleware/
│   │   └── auth.js          # JWT protect + role restrict
│   ├── uploads/             # Uploaded food images (auto-created)
│   ├── server.js            # Express app entry
│   ├── package.json
│   └── .env.example
│
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.js        # Sticky responsive navbar
│   │   │   └── FoodCard.js      # Food listing card
│   │   ├── pages/
│   │   │   ├── Home.js          # Landing page with hero + features
│   │   │   ├── Listings.js      # Browse + filter all food
│   │   │   ├── ListingDetail.js # Single listing + order flow
│   │   │   ├── Login.js         # Sign in page
│   │   │   ├── Register.js      # Sign up (customer or restaurant)
│   │   │   ├── Dashboard.js     # Restaurant dashboard
│   │   │   ├── RestaurantSetup.js  # Create/edit restaurant profile
│   │   │   ├── AddListing.js    # Add food listing form
│   │   │   ├── MyOrders.js      # Customer order history
│   │   │   └── RestaurantOrders.js # Restaurant incoming orders
│   │   ├── context/
│   │   │   └── AuthContext.js   # Auth state + login/logout
│   │   ├── hooks/
│   │   │   └── useApi.js        # All API call functions
│   │   ├── App.js               # Routes + providers
│   │   └── index.css            # Tailwind + custom styles
│   ├── tailwind.config.js
│   └── package.json
│
└── README.md
```

---

## 🔑 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register (customer or restaurant) |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get current user |

### Listings
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/listings` | Get all active listings |
| GET | `/api/listings/:id` | Get single listing |
| POST | `/api/listings` | Create listing (restaurant only) |
| PATCH | `/api/listings/:id` | Update listing |
| DELETE | `/api/listings/:id` | Delete listing |

### Orders
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/orders` | Place order (customer only) |
| GET | `/api/orders/my-orders` | My orders (customer) |
| GET | `/api/orders/restaurant-orders` | Incoming orders (restaurant) |
| PATCH | `/api/orders/:id/status` | Update order status |
| PATCH | `/api/orders/:id/cancel` | Cancel order |

### Restaurants
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/restaurants` | All restaurants |
| GET | `/api/restaurants/:id` | Single restaurant |
| POST | `/api/restaurants` | Create profile |
| PATCH | `/api/restaurants/me/profile` | Update my profile |

---

## 🎯 User Flows

### Customer Flow
1. Register as **Customer**
2. Browse listings at `/browse`
3. Filter by category, dietary, price
4. Click a listing → View details
5. Select quantity → Click **Order Now**
6. Get a pickup code 🎫
7. Visit the restaurant, show code, collect food!

### Restaurant Flow
1. Register as **Restaurant**
2. Set up restaurant profile (`/restaurant/setup`)
3. Add food listings (`/restaurant/add-listing`)
4. Manage incoming orders (`/restaurant/orders`)
5. Update order status: Pending → Confirmed → Ready → Picked Up

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router v6 |
| Styling | Tailwind CSS, Syne + DM Sans fonts |
| Animation | CSS animations, Framer Motion ready |
| Backend | Node.js, Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT (jsonwebtoken) |
| File Upload | Multer |
| Notifications | react-hot-toast |
| HTTP Client | Axios |
| Date Utils | date-fns |

---

## 💡 Features

- 🔐 JWT authentication with role-based access (customer vs restaurant)
- 🔍 Real-time search & filters (category, dietary, price)
- 🍱 Food listing CRUD with image upload
- 🛒 Order flow with unique pickup codes
- 📦 Order status management (Pending → Confirmed → Ready → Picked Up)
- 📱 Fully responsive mobile-first design
- ⚡ Live discount percentage calculation
- 🔥 Urgency indicators for low-stock items
- 🌱 Eco impact messaging

---

## 🔧 Common Issues

**MongoDB not connecting?**
```bash
# Start MongoDB locally
mongod --dbpath /data/db

# OR use MongoDB Atlas (cloud) - free tier works great
# Update MONGODB_URI in .env
```

**Port already in use?**
```bash
# Change PORT in backend/.env
PORT=5001
```

**CORS errors?**
The backend has CORS enabled for all origins. Make sure your frontend proxy in `package.json` matches your backend port.

---

## 🚀 What to Build Next

- [ ] Payment gateway (Razorpay / Stripe)
- [ ] Google Maps integration for restaurant locations
- [ ] Push notifications when orders are ready
- [ ] Rating & review system
- [ ] Admin panel
- [ ] Email confirmations
- [ ] PWA support for mobile app-like experience

---

Made with ❤️ to reduce food waste. Happy coding! 🍱
