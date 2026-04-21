require("dotenv").config({ path: __dirname + "/.env" });
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const session = require("express-session");
const path = require("path");

const app = express();

// Middleware
app.use(
  cors({
    origin: ["http://localhost:3000", "http://localhost:3001"],
    credentials: true,
  })
);

// Create separate session middlewares for admin and user with different cookie names
const adminSession = session({
  name: "admin.sid",
  secret: process.env.SESSION_SECRET || "your-secret-key",
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: false, // Set to true in production with HTTPS
    httpOnly: true,
    sameSite: "lax",
    maxAge: 24 * 60 * 60 * 1000, // 24 hours
  },
});

const userSession = session({
  name: "user.sid",
  secret: process.env.SESSION_SECRET || "your-secret-key",
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: false, // Set to true in production with HTTPS
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000, // 24 hours
  },
});

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Mount admin data routes with auth
app.use("/api/admin/customers", adminSession, require("./routes/customers"));
app.use("/api/admin/categories", adminSession, require("./routes/categories"));
app.use("/api/admin/menu-items", adminSession, require("./routes/menuItems"));
app.use("/api/admin/payments", adminSession, require("./routes/payments"));
app.use("/api/admin/orders", adminSession, require("./routes/orders"));

// Mount auth routes with session
app.use("/api/admin/dashboard", adminSession, require("./routes/dashboard"));
app.use("/api/admin/auth", adminSession, require("./routes/adminAuth"));

// Mount user routes with user session middleware
app.use("/api/auth", userSession, require("./routes/userAuth"));

// Mount public routes for categories and menu items
app.use("/api/categories", require("./routes/categories"));
app.use("/api/menu-items", require("./routes/menuItems"));

// Mount orders route for user app with user session
app.use("/api/orders", userSession, require("./routes/orders"));

// Mount ratings route for user app
app.use("/api/ratings", require("./routes/ratings"));

// Default route
app.get("/", (req, res) => {
  res.send("Food Admin Backend API");
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
};

const connectDB = async () => {
  try {
    await mongoose.connect(
      process.env.MONGODB_URI || "mongodb://localhost:27017/food-admin",
      {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      }
    );
    console.log("MongoDB connected");
  } catch (err) {
    console.error("MongoDB connection failed:", err.message);
    process.exit(1);
  }
};

startServer();
