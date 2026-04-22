const gql = require('graphql-tag');

const typeDefs = gql`
  # ── Auth ──────────────────────────────────────────
  type AuthPayload {
    token: String!
    user: User!
  }

  type User {
    id: ID!
    name: String!
    email: String!
    role: String!
  }

  # ── Restaurant ────────────────────────────────────
  type OperatingHours {
    open: String
    close: String
  }

  type Restaurant {
    id: ID!
    name: String!
    description: String
    cuisine: String
    address: String!
    phone: String
    rating: Float
    isVerified: Boolean
    operatingHours: OperatingHours
  }

  # ── Listing ───────────────────────────────────────
  type PickupTime {
    start: String!
    end: String!
  }

  type Listing {
    id: ID!
    title: String!
    description: String
    image: String
    originalPrice: Float!
    discountedPrice: Float!
    discountPercent: Int
    quantity: Int!
    quantityAvailable: Int!
    category: String!
    dietary: [String]
    pickupTime: PickupTime!
    pickupDate: String!
    status: String!
    restaurant: Restaurant
  }

  # ── Order ─────────────────────────────────────────
  type Order {
    id: ID!
    listing: Listing
    restaurant: Restaurant
    quantity: Int!
    totalPrice: Float!
    status: String!
    pickupCode: String!
    notes: String
    createdAt: String!
  }

  # ── Inputs ────────────────────────────────────────
  input RegisterInput {
    name: String!
    email: String!
    password: String!
    role: String!
  }

  input LoginInput {
    email: String!
    password: String!
  }

  input RestaurantInput {
    name: String!
    description: String
    cuisine: String
    address: String!
    phone: String
    openTime: String
    closeTime: String
  }

  input ListingInput {
    title: String!
    description: String
    image: String
    category: String!
    originalPrice: Float!
    discountedPrice: Float!
    quantity: Int!
    dietary: [String]
    pickupDate: String!
    pickupTimeStart: String!
    pickupTimeEnd: String!
  }

  input OrderInput {
    listingId: ID!
    quantity: Int!
    notes: String
  }

  input ListingFilterInput {
    search: String
    category: String
    dietary: [String]
    maxPrice: Float
  }

  # ── Queries & Mutations ───────────────────────────
  type Query {
    # Listings
    listings(filter: ListingFilterInput): [Listing!]!
    listing(id: ID!): Listing

    # Restaurants
    restaurants: [Restaurant!]!
    restaurant(id: ID!): Restaurant
    myRestaurant: Restaurant

    # Orders
    myOrders: [Order!]!
    restaurantOrders: [Order!]!

    # Auth
    me: User
  }

  type Mutation {
    # Auth
    register(input: RegisterInput!): AuthPayload!
    login(input: LoginInput!): AuthPayload!

    # Restaurant
    createRestaurant(input: RestaurantInput!): Restaurant!
    updateRestaurant(input: RestaurantInput!): Restaurant!

    # Listings
    createListing(input: ListingInput!): Listing!
    updateListingStatus(id: ID!, status: String!): Listing!
    deleteListing(id: ID!): Boolean!

    # Orders
    placeOrder(input: OrderInput!): Order!
    updateOrderStatus(id: ID!, status: String!): Order!
    cancelOrder(id: ID!): Order!
  }
`;

module.exports = typeDefs;
