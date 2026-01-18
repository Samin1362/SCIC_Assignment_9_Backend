/**
 * ItemHub Backend API
 * Express.js server with MongoDB for e-commerce marketplace
 * SCIC Assignment 9
 */

require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");

const app = express();
const port = process.env.PORT || 5000;

// MongoDB Connection URI
const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.l2cobj0.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

// Create MongoDB Client
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

// ============================================
// MIDDLEWARE
// ============================================

// CORS Configuration
app.use(
  cors({
    origin: "*", // Allow all origins for development - consider restricting in production
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// Body Parser
app.use(express.json());

// ============================================
// MOCK AUTHENTICATION DATA
// ============================================

const mockUsers = [
  {
    id: "user_001",
    email: "user@example.com",
    password: "password123",
    name: "Demo User",
    role: "admin",
  },
  {
    id: "user_002",
    email: "admin@itemhub.com",
    password: "admin123",
    name: "Admin User",
    role: "admin",
  },
];

// Simple session storage (in-memory for demo purposes)
const sessions = new Map();

// ============================================
// SAMPLE ITEMS DATA (for initial seeding)
// ============================================

const sampleItems = [
  {
    name: "Wireless Bluetooth Headphones",
    description:
      "High-quality wireless headphones with active noise cancellation, 30-hour battery life, and premium sound quality. Perfect for music lovers and professionals.",
    price: 129.99,
    category: "Electronics",
    stock: 45,
    imageUrl:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500",
    rating: 4.5,
    reviews: [
      {
        author: "John D.",
        rating: 5,
        text: "Amazing sound quality!",
        createdAt: new Date("2024-01-10"),
      },
      {
        author: "Sarah M.",
        rating: 4,
        text: "Great for commuting",
        createdAt: new Date("2024-01-12"),
      },
    ],
  },
  {
    name: "USB-C Fast Charging Cable",
    description:
      "Durable braided USB-C cable with fast charging support up to 100W. Compatible with all USB-C devices including laptops, phones, and tablets.",
    price: 14.99,
    category: "Accessories",
    stock: 200,
    imageUrl:
      "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500",
    rating: 4.2,
    reviews: [],
  },
  {
    name: "Mechanical Gaming Keyboard",
    description:
      "RGB backlit mechanical keyboard with Cherry MX switches, customizable macros, and aircraft-grade aluminum frame. Built for gamers and typists.",
    price: 89.99,
    category: "Electronics",
    stock: 30,
    imageUrl:
      "https://images.unsplash.com/photo-1511467687858-23d96c32e4ae?w=500",
    rating: 4.7,
    reviews: [
      {
        author: "Mike R.",
        rating: 5,
        text: "Best keyboard I've ever used!",
        createdAt: new Date("2024-01-15"),
      },
    ],
  },
  {
    name: "Ergonomic Office Chair",
    description:
      "Premium ergonomic chair with lumbar support, adjustable armrests, and breathable mesh back. Designed for all-day comfort during work.",
    price: 299.99,
    category: "Furniture",
    stock: 15,
    imageUrl:
      "https://images.unsplash.com/photo-1580480055273-228ff5388ef8?w=500",
    rating: 4.6,
    reviews: [],
  },
  {
    name: "Portable Power Bank 20000mAh",
    description:
      "High-capacity portable charger with fast charging, dual USB ports, and LED display. Charge your devices multiple times on a single charge.",
    price: 39.99,
    category: "Electronics",
    stock: 80,
    imageUrl:
      "https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=500",
    rating: 4.3,
    reviews: [],
  },
  {
    name: "Smart Watch Pro",
    description:
      "Feature-packed smartwatch with heart rate monitoring, GPS tracking, sleep analysis, and 7-day battery life. Water resistant up to 50 meters.",
    price: 199.99,
    category: "Electronics",
    stock: 25,
    imageUrl:
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500",
    rating: 4.4,
    reviews: [
      {
        author: "Emma L.",
        rating: 4,
        text: "Great fitness tracking features",
        createdAt: new Date("2024-01-08"),
      },
    ],
  },
  {
    name: "Laptop Stand Aluminum",
    description:
      "Adjustable aluminum laptop stand with ergonomic design. Improves posture and airflow for your laptop. Compatible with all laptops up to 17 inches.",
    price: 45.99,
    category: "Accessories",
    stock: 60,
    imageUrl:
      "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=500",
    rating: 4.1,
    reviews: [],
  },
  {
    name: "Wireless Mouse Ergonomic",
    description:
      "Comfortable ergonomic wireless mouse with silent clicks, adjustable DPI, and long battery life. Reduces wrist strain during extended use.",
    price: 34.99,
    category: "Electronics",
    stock: 100,
    imageUrl:
      "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=500",
    rating: 4.0,
    reviews: [],
  },
  {
    name: "LED Desk Lamp",
    description:
      "Modern LED desk lamp with adjustable brightness, color temperature control, and USB charging port. Eye-friendly light for reading and working.",
    price: 49.99,
    category: "Home & Office",
    stock: 40,
    imageUrl:
      "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=500",
    rating: 4.5,
    reviews: [],
  },
  {
    name: "Webcam HD 1080p",
    description:
      "High-definition webcam with autofocus, built-in microphone, and privacy cover. Perfect for video calls, streaming, and content creation.",
    price: 59.99,
    category: "Electronics",
    stock: 55,
    imageUrl:
      "https://images.unsplash.com/photo-1587826080692-f439cd0b70da?w=500",
    rating: 4.2,
    reviews: [],
  },
];

// ============================================
// HELPER FUNCTIONS
// ============================================

// Generate session token
function generateSessionToken() {
  return `session_${Date.now()}_${Math.random().toString(36).substring(2, 15)}`;
}

// Validate item data
function validateItemData(data, isUpdate = false) {
  const errors = {};

  if (!isUpdate || data.name !== undefined) {
    if (!data.name || data.name.trim().length < 3) {
      errors.name = "Name must be at least 3 characters";
    }
    if (data.name && data.name.length > 100) {
      errors.name = "Name must be less than 100 characters";
    }
  }

  if (!isUpdate || data.description !== undefined) {
    if (!data.description || data.description.trim().length < 10) {
      errors.description = "Description must be at least 10 characters";
    }
    if (data.description && data.description.length > 1000) {
      errors.description = "Description must be less than 1000 characters";
    }
  }

  if (!isUpdate || data.price !== undefined) {
    if (data.price === undefined || data.price === null || data.price <= 0) {
      errors.price = "Price must be a positive number";
    }
    if (data.price > 999999) {
      errors.price = "Price cannot exceed 999,999";
    }
  }

  if (!isUpdate || data.stock !== undefined) {
    if (data.stock === undefined || data.stock === null || data.stock < 0) {
      errors.stock = "Stock must be a non-negative number";
    }
    if (!Number.isInteger(data.stock)) {
      errors.stock = "Stock must be an integer";
    }
  }

  if (data.imageUrl && data.imageUrl.trim() !== "") {
    try {
      new URL(data.imageUrl);
    } catch {
      errors.imageUrl = "Image URL must be a valid URL";
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

// Authentication middleware
function authenticateToken(req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({
      success: false,
      error: "UNAUTHORIZED",
      message: "Authentication required",
    });
  }

  const session = sessions.get(token);
  if (!session || session.expiresAt < Date.now()) {
    sessions.delete(token);
    return res.status(401).json({
      success: false,
      error: "INVALID_TOKEN",
      message: "Invalid or expired token",
    });
  }

  req.user = session.user;
  req.token = token;
  next();
}

// ============================================
// DATABASE CONNECTION
// ============================================

let db;
let itemsCollection;

async function connectDB() {
  if (db) return db;

  await client.connect();
  db = client.db("itemhub");
  itemsCollection = db.collection("items");

  // Seed database if empty
  const itemCount = await itemsCollection.countDocuments();
  if (itemCount === 0) {
    const itemsWithTimestamps = sampleItems.map((item) => ({
      ...item,
      createdAt: new Date(),
      updatedAt: new Date(),
    }));
    await itemsCollection.insertMany(itemsWithTimestamps);
  }

  return db;
}

// ============================================
// ROUTES
// ============================================

// Root endpoint
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Welcome to ItemHub API",
    version: "1.0.0",
    endpoints: {
      auth: {
        login: "POST /api/auth/login",
        logout: "POST /api/auth/logout",
      },
      items: {
        list: "GET /api/items",
        single: "GET /api/items/:id",
        create: "POST /api/items (protected)",
        update: "PUT /api/items/:id (protected)",
        delete: "DELETE /api/items/:id (protected)",
      },
    },
  });
});

// ============================================
// AUTHENTICATION ROUTES
// ============================================

/**
 * POST /api/auth/login
 * Authenticate user with email and password
 */
app.post("/api/auth/login", (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: "MISSING_CREDENTIALS",
        message: "Email and password are required",
      });
    }

    const user = mockUsers.find(
      (u) => u.email === email && u.password === password
    );

    if (!user) {
      return res.status(401).json({
        success: false,
        error: "INVALID_CREDENTIALS",
        message: "Invalid email or password",
      });
    }

    const token = generateSessionToken();
    const expiresAt = Date.now() + 24 * 60 * 60 * 1000;

    sessions.set(token, {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
      expiresAt,
    });

    res.json({
      success: true,
      data: {
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        },
        token,
        expiresAt: new Date(expiresAt).toISOString(),
      },
      message: "Login successful",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "SERVER_ERROR",
      message: "An error occurred during login",
    });
  }
});

/**
 * POST /api/auth/logout
 * Logout user and invalidate session
 */
app.post("/api/auth/logout", (req, res) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (token) {
    sessions.delete(token);
  }

  res.json({
    success: true,
    message: "Logout successful",
  });
});

/**
 * GET /api/auth/me
 * Get current user information (protected)
 */
app.get("/api/auth/me", authenticateToken, (req, res) => {
  res.json({
    success: true,
    data: req.user,
  });
});

// ============================================
// ITEMS ROUTES
// ============================================

/**
 * GET /api/items
 * Get all items with optional filtering and pagination
 */
app.get("/api/items", async (req, res) => {
  try {
    await connectDB();

    const {
      limit = 50,
      offset = 0,
      category,
      sort = "createdAt",
      order = "desc",
      search,
      minPrice,
      maxPrice,
    } = req.query;

    const query = {};

    if (category) {
      query.category = category;
    }

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = parseFloat(minPrice);
      if (maxPrice) query.price.$lte = parseFloat(maxPrice);
    }

    const sortOrder = order === "asc" ? 1 : -1;
    const sortOptions = { [sort]: sortOrder };

    const total = await itemsCollection.countDocuments(query);

    const items = await itemsCollection
      .find(query)
      .sort(sortOptions)
      .skip(parseInt(offset))
      .limit(parseInt(limit))
      .toArray();

    res.json({
      success: true,
      data: {
        items,
        total,
        limit: parseInt(limit),
        offset: parseInt(offset),
        hasMore: parseInt(offset) + items.length < total,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "SERVER_ERROR",
      message: "Failed to fetch items",
    });
  }
});

/**
 * GET /api/items/:id
 * Get single item by ID
 */
app.get("/api/items/:id", async (req, res) => {
  try {
    await connectDB();

    const { id } = req.params;

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        error: "INVALID_ID",
        message: "Invalid item ID format",
      });
    }

    const item = await itemsCollection.findOne({ _id: new ObjectId(id) });

    if (!item) {
      return res.status(404).json({
        success: false,
        error: "ITEM_NOT_FOUND",
        message: `Item with id '${id}' not found`,
      });
    }

    res.json({
      success: true,
      data: item,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "SERVER_ERROR",
      message: "Failed to fetch item",
    });
  }
});

/**
 * POST /api/items
 * Create new item (protected - requires authentication)
 */
app.post("/api/items", authenticateToken, async (req, res) => {
  try {
    await connectDB();

    const { name, description, price, category, stock, imageUrl } = req.body;

    const validation = validateItemData({
      name,
      description,
      price: parseFloat(price),
      stock: parseInt(stock),
      imageUrl,
    });

    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        error: "VALIDATION_ERROR",
        message: "Validation failed",
        details: validation.errors,
      });
    }

    const newItem = {
      name: name.trim(),
      description: description.trim(),
      price: parseFloat(price),
      category: category || "Uncategorized",
      stock: parseInt(stock) || 0,
      imageUrl: imageUrl || "",
      rating: 0,
      reviews: [],
      createdBy: req.user.id,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await itemsCollection.insertOne(newItem);

    res.status(201).json({
      success: true,
      data: {
        _id: result.insertedId,
        ...newItem,
      },
      message: "Item created successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "SERVER_ERROR",
      message: "Failed to create item",
    });
  }
});

/**
 * PUT /api/items/:id
 * Update existing item (protected - requires authentication)
 */
app.put("/api/items/:id", authenticateToken, async (req, res) => {
  try {
    await connectDB();

    const { id } = req.params;
    const { name, description, price, category, stock, imageUrl } = req.body;

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        error: "INVALID_ID",
        message: "Invalid item ID format",
      });
    }

    const existingItem = await itemsCollection.findOne({
      _id: new ObjectId(id),
    });
    if (!existingItem) {
      return res.status(404).json({
        success: false,
        error: "ITEM_NOT_FOUND",
        message: `Item with id '${id}' not found`,
      });
    }

    const updateData = {};
    if (name !== undefined) updateData.name = name.trim();
    if (description !== undefined) updateData.description = description.trim();
    if (price !== undefined) updateData.price = parseFloat(price);
    if (category !== undefined) updateData.category = category;
    if (stock !== undefined) updateData.stock = parseInt(stock);
    if (imageUrl !== undefined) updateData.imageUrl = imageUrl;
    updateData.updatedAt = new Date();

    const validation = validateItemData(updateData, true);
    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        error: "VALIDATION_ERROR",
        message: "Validation failed",
        details: validation.errors,
      });
    }

    await itemsCollection.updateOne(
      { _id: new ObjectId(id) },
      { $set: updateData }
    );

    const updatedItem = await itemsCollection.findOne({
      _id: new ObjectId(id),
    });

    res.json({
      success: true,
      data: updatedItem,
      message: "Item updated successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "SERVER_ERROR",
      message: "Failed to update item",
    });
  }
});

/**
 * DELETE /api/items/:id
 * Delete item (protected - requires authentication)
 */
app.delete("/api/items/:id", authenticateToken, async (req, res) => {
  try {
    await connectDB();

    const { id } = req.params;

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        error: "INVALID_ID",
        message: "Invalid item ID format",
      });
    }

    const existingItem = await itemsCollection.findOne({
      _id: new ObjectId(id),
    });
    if (!existingItem) {
      return res.status(404).json({
        success: false,
        error: "ITEM_NOT_FOUND",
        message: `Item with id '${id}' not found`,
      });
    }

    await itemsCollection.deleteOne({ _id: new ObjectId(id) });

    res.json({
      success: true,
      message: "Item deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "SERVER_ERROR",
      message: "Failed to delete item",
    });
  }
});

/**
 * GET /api/categories
 * Get all unique categories
 */
app.get("/api/categories", async (req, res) => {
  try {
    await connectDB();

    const categories = await itemsCollection.distinct("category");

    res.json({
      success: true,
      data: categories,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "SERVER_ERROR",
      message: "Failed to fetch categories",
    });
  }
});

// ============================================
// ERROR HANDLING
// ============================================

// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: "NOT_FOUND",
    message: `Route ${req.method} ${req.path} not found`,
  });
});

// Global Error Handler
app.use((err, req, res, next) => {
  res.status(500).json({
    success: false,
    error: "SERVER_ERROR",
    message: "An unexpected error occurred",
  });
});

// ============================================
// START SERVER (for local development)
// ============================================

if (process.env.NODE_ENV !== "production") {
  app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
  });
}

// Export for Vercel serverless
module.exports = app;
