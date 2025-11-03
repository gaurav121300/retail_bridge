const express = require("express");
const connectDB = require("./config/database.js");
const config = require("./config/config.js");
const cors = require('cors');

// Load Route Files
const authRoutes = require("./routes/authRoute");
const productRoutes = require("./routes/productRoute");
const orderRoutes = require("./routes/orderRoute");

// Connect Database
connectDB();

const app = express();

// Middleware to parse JSON bodies
app.use(express.json());

app.use(cors({ origin: '*' }));

// Basic health check route
app.get("/", (req, res) => {
  res.send("RetailBridge API is running...");
});

// Mount Routes
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);

const PORT = config.PORT || 5000;

// New configuration to try in your backend's server.js file
const IP_ADDRESS = '192.168.1.11'; // <-- Add this constant
app.listen(PORT, IP_ADDRESS, () => console.log(`Server running on http://${IP_ADDRESS}:${PORT}`));

