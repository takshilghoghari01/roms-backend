require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const session = require("express-session");
const path = require("path");

const app = express();

// Middleware
app.use(
  cors({
    origin: [
      "http://localhost:3000",
      "http://localhost:3001",
      "https://roms-admin-panel.vercel.app",
      "https://roms-user-panel.vercel.app",
      "https://roms-user-panel-4trv.vercel.app" // 🔥 ADD THIS
    ],
    credentials: true,
  })
);

// ✅ IMPORTANT LINE
app.options("*", cors());
// Sessions
const adminSession = session({
  name: "admin.sid",
  secret: process.env.SESSION_SECRET || "your-secret-key",
  resave: false,
  saveUninitialized: false,
  cookie: {
  secure: true,
  sameSite: "none",
  httpOnly: true,
  maxAge: 24 * 60 * 60 * 1000,
},
});

const userSession = session({
  name: "user.sid",
  secret: process.env.SESSION_SECRET || "your-secret-key",
  resave: false,
  saveUninitialized: false,
  cookie: {
  secure: true,
  sameSite: "none",
  httpOnly: true,
  maxAge: 24 * 60 * 60 * 1000,
},
});

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Routes
app.use("/api/admin/customers", adminSession, require("./routes/customers"));
app.use("/api/admin/categories", adminSession, require("./routes/categories"));
app.use("/api/admin/menu-items", adminSession, require("./routes/menuItems"));
app.use("/api/admin/payments", adminSession, require("./routes/payments"));
app.use("/api/admin/orders", adminSession, require("./routes/orders"));

app.use("/api/admin/dashboard", adminSession, require("./routes/dashboard"));
app.use("/api/admin/auth", adminSession, require("./routes/adminAuth"));

app.use("/api/auth", userSession, require("./routes/userAuth"));

app.use("/api/categories", require("./routes/categories"));
app.use("/api/menu-items", require("./routes/menuItems"));
app.use("/api/orders", userSession, require("./routes/orders"));
app.use("/api/ratings", require("./routes/ratings"));

// Test route
app.get("/", (req, res) => {
  res.send("Food Admin Backend API 🚀");
});

const PORT = process.env.PORT || 5000;

// 🔥 FIXED DB CONNECTION
const connectDB = async () => {
  try {
    console.log("MONGO_URI:", process.env.MONGO_URI); // debug

    await mongoose.connect(process.env.MONGO_URI); // ❌ NO fallback

    console.log("MongoDB Connected ✅");
  } catch (err) {
    console.error("MongoDB connection failed ❌:", err.message);
    process.exit(1);
  }
};

const startServer = async () => {
  await connectDB();
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
};

startServer();
