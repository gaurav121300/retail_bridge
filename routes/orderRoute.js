const express = require("express");
const { protect, retailer, wholesaler } = require("../middleware/auth");
const {
  placeOrder,
  getOrders,
  updateOrderStatus,
} = require("../controllers/orderController");

const router = express.Router();

// Routes protected by JWT
router.use(protect);

// Retailers can place orders and both can view their respective orders
router
  .route("/")
  .post(retailer, placeOrder) // POST /api/orders
  .get(getOrders); // GET /api/orders

// Wholesalers can update the order status
router.route("/:id/status").put(wholesaler, updateOrderStatus); // PUT /api/orders/:id/status

module.exports = router;
