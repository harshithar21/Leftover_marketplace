# 🍱 leftover — Leftover Food Marketplace

> Save food. Save money. Save the planet.

A full-stack web platform where restaurants sell unsold food at discounted prices instead of throwing it away. Customers nearby can discover, order, and pick up great meals for up to 70% off.

**Now with GraphQL support, interactive cart demo, and image uploads!**

---

## ✨ What's New

- **GraphQL API**: Full GraphQL backend with Apollo Server at `/graphql`
- **DOM Cart Demo**: Vanilla JavaScript shopping cart (no frameworks) — check `frontend/public/dom-cart-demo.html`
- **Image Uploads**: Support for food listing images via dedicated `/api/upload` endpoint
- **Complete Resolvers**: Full GraphQL mutations & queries for auth, restaurants, listings, and orders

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
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/database
# JWT_SECRET=your_jwt_secret_here
# PORT=5000

# Start the backend
npm run dev
```

✅ Backend running at: `http://localhost:5000`  
✅ REST API: `http://localhost:5000/api/`  
✅ GraphQL endpoint: `http://localhost:5000/graphql` (Apollo Studio explorer)  
✅ Health check: `http://localhost:5000/api/health`  
✅ Image uploads: `POST http://localhost:5000/api/upload/listing-image`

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
│   ├── graphql/              # ✨ NEW: GraphQL API layer
│   │   ├── typeDefs.js       # GraphQL schema definitions
│   │   └── resolvers.js      # GraphQL query & mutation resolvers
│   ├── routes/
│   │   ├── auth.js           # REST: POST /register, POST /login, GET /me
│   │   ├── listings.js       # REST: CRUD for food listings
│   │   ├── orders.js         # REST: Place & manage orders
│   │   ├── restaurants.js    # REST: Restaurant profiles
│   │   └── upload.js         # ✨ NEW: POST /listing-image (multipart)
│   ├── models/
│   │   ├── User.js           # User schema (customer & restaurant)
│   │   ├── Restaurant.js     # Restaurant profile schema
│   │   ├── Listing.js        # Food listing schema
│   │   └── Order.js          # Order schema
│   ├── middleware/
│   │   └── auth.js           # JWT protect + role restrict
│   ├── uploads/              # Uploaded food images (auto-created)
│   ├── server.js             # Express + Apollo GraphQL server entry
│   ├── package.json
│   └── .env.example
│
├── frontend/
│   ├── public/
│   │   ├── index.html
│   │   └── dom-cart-demo.html  # ✨ NEW: Vanilla JS shopping cart (no React)
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.js         # Sticky responsive navbar
│   │   │   └── FoodCard.js       # Food listing card
│   │   ├── pages/
│   │   │   ├── Home.js           # Landing page with hero + features
│   │   │   ├── Listings.js       # Browse + filter all food
│   │   │   ├── ListingDetail.js  # Single listing + order flow
│   │   │   ├── Login.js          # Sign in page
│   │   │   ├── Register.js       # Sign up (customer or restaurant)
│   │   │   ├── Dashboard.js      # Restaurant dashboard
│   │   │   ├── RestaurantSetup.js # Create/edit restaurant profile
│   │   │   ├── AddListing.js     # Add food listing form + image upload
│   │   │   ├── MyOrders.js       # Customer order history
│   │   │   └── RestaurantOrders.js # Restaurant incoming orders
│   │   ├── context/
│   │   │   └── AuthContext.js    # Auth state + login/logout
│   │   ├── hooks/
│   │   │   └── useApi.js         # All API & GraphQL call functions
│   │   ├── App.js                # Routes + providers
│   │   └── index.css             # Tailwind + custom styles
│   ├── tailwind.config.js
│   └── package.json
│
└── README.md
```

---

## 🔑 API Endpoints

### ✨ GraphQL (New!)
**Endpoint**: `POST http://localhost:5000/graphql`

**Explorer**: Open `http://localhost:5000/graphql` in browser for Apollo Studio (GraphQL IDE)

**Example Query**:
```graphql
query {
  listings(filter: { category: "Dessert", maxPrice: 150 }) {
    id
    title
    discountedPrice
    discountPercent
    restaurant {
      name
      address
    }
  }
}
```

**Key Mutations & Queries**:
- `register(input)` — User signup
- `login(input)` — User signin
- `listings(filter)` — Browse all listings
- `listing(id)` — Get single listing
- `createListing(input)` — Add new food (restaurant)
- `placeOrder(input)` — Create order (customer)
- `myOrders` — Get my orders (customer)
- `restaurantOrders` — Get incoming orders (restaurant)

---

### REST API (Legacy)

#### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register (customer or restaurant) |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get current user |

#### Listings
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/listings` | Get all active listings |
| GET | `/api/listings/:id` | Get single listing |
| POST | `/api/listings` | Create listing (restaurant only) |
| PATCH | `/api/listings/:id` | Update listing |
| DELETE | `/api/listings/:id` | Delete listing |

#### Orders
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/orders` | Place order (customer only) |
| GET | `/api/orders/my-orders` | My orders (customer) |
| GET | `/api/orders/restaurant-orders` | Incoming orders (restaurant) |
| PATCH | `/api/orders/:id/status` | Update order status |
| PATCH | `/api/orders/:id/cancel` | Cancel order |

#### Restaurants
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/restaurants` | All restaurants |
| GET | `/api/restaurants/:id` | Single restaurant |
| POST | `/api/restaurants` | Create profile |
| PATCH | `/api/restaurants/me/profile` | Update my profile |

#### ✨ Image Upload (New!)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/upload/listing-image` | Upload food image (multipart form) |

---

## � Vanilla JavaScript Cart Demo

**Location**: `frontend/public/dom-cart-demo.html`

A **complete shopping cart implementation** using pure vanilla JavaScript (no React/frameworks). Perfect for:
- Learning DOM manipulation
- Understanding state management without React
- Creating interactive UIs with vanilla JS
- Understanding cart logic, quantity controls, and price calculations

**Features**:
- ✅ Add/remove items from cart
- ✅ Update quantities with +/- buttons
- ✅ Real-time price calculations
- ✅ Discount display
- ✅ Animated cart badge
- ✅ Savings highlight
- ✅ Responsive grid layout
- ✅ Toast notifications on checkout

**Open in browser**: `file:///path/to/frontend/public/dom-cart-demo.html`

---

## �🎯 User Flows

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
| **Frontend** | React 18, React Router v6 |
| **Styling** | Tailwind CSS, Syne + DM Sans fonts |
| **DOM Demo** | Vanilla JavaScript (no frameworks) |
| **Backend** | Node.js, Express.js |
| **GraphQL** | Apollo Server, GraphQL |
| **Database** | MongoDB + Mongoose |
| **Auth** | JWT (jsonwebtoken) |
| **File Upload** | Multer (multipart/form-data) |
| **Notifications** | react-hot-toast |
| **HTTP Client** | Axios |
| **Date Utils** | date-fns |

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
