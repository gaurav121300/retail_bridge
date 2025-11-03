const Order = require("../models/orderModel.js");
const Product = require("../models/productModel.js");
const User = require("../models/userModel.js");
const { sendConfirmation } = require("../utils/communicationService");

// @desc    Place a new order
// @route   POST /api/orders
// @access  Private/Retailer
const placeOrder = async (req, res) => {
  // Expected body: { items: [{ productId: '...', quantity: 5 }, ...] }
  const { items: requestedItems } = req.body;
  const retailerId = req.user._id;

  if (!requestedItems || requestedItems.length === 0) {
    return res.status(400).json({ message: "Order must contain items." });
  }

  try {
    const orderItems = [];
    let totalAmount = 0;
    let wholesalerId = null;

    for (const item of requestedItems) {
      const product = await Product.findById(item.productId);

      if (!product) {
        return res
          .status(404)
          .json({ message: `Product with ID ${item.productId} not found.` });
      }

      if (product.stock < item.quantity) {
        return res.status(400).json({
          message: `Insufficient stock for ${product.name}. Available: ${product.stock}`,
        });
      }

      // A B2B marketplace might have multiple wholesalers per order,
      // but for core V1, we simplify: assume all products in one order are from the same wholesaler
      if (!wholesalerId) {
        wholesalerId = product.wholesaler;
      } else if (wholesalerId.toString() !== product.wholesaler.toString()) {
        // Simplified constraint for V1: one wholesaler per order
        return res.status(400).json({
          message:
            "All items in an order must come from the same wholesaler in this version.",
        });
      }

      // Calculate item total and update stock
      const itemTotal = product.price * item.quantity;
      totalAmount += itemTotal;

      orderItems.push({
        product: product._id,
        quantity: item.quantity,
        priceAtOrder: product.price,
      });

      // Decrease stock
      product.stock -= item.quantity;
      await product.save();
    }

    // Create the order
    const order = await Order.create({
      retailer: retailerId,
      wholesaler: wholesalerId,
      items: orderItems,
      totalAmount,
    });

    // Find wholesaler details for communication
    const wholesaler = await User.findById(wholesalerId);

    // Send confirmation to the wholesaler
    sendConfirmation(order._id, wholesaler.phoneNumber, "New Order Placed");

    res.status(201).json(order);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Server error during order placement",
      details: error.message,
    });
  }
};

// @desc    Get orders (Retailer gets their orders; Wholesaler gets orders for their products)
// @route   GET /api/orders
// @access  Private
const getOrders = async (req, res) => {
  try {
    let query = {};
    const { role, _id: userId } = req.user;

    if (role === "retailer") {
      query.retailer = userId;
    } else if (role === "wholesaler") {
      query.wholesaler = userId;
    }

    const orders = await Order.find(query)
      .populate("retailer", "email phoneNumber")
      .populate("wholesaler", "email phoneNumber")
      .populate("items.product", "name category price");

    res.json(orders);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error fetching orders" });
  }
};

// @desc    Update order status (Confirmed/Delivered)
// @route   PUT /api/orders/:id/status
// @access  Private/Wholesaler
const updateOrderStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  // Check for valid status update
  if (!["Confirmed", "Delivered"].includes(status)) {
    return res.status(400).json({
      message: "Invalid status update. Must be Confirmed or Delivered.",
    });
  }

  try {
    // Find the order, ensuring the current wholesaler owns it
    const order = await Order.findOne({
      _id: id,
      wholesaler: req.user._id,
    });

    if (!order) {
      return res
        .status(404)
        .json({ message: "Order not found or not authorized to update." });
    }

    // Update and save the order
    order.status = status;
    await order.save();

    // Find the retailer's phone number for communication
    const retailer = await User.findById(order.retailer);

    // Send communication (WhatsApp/SMS)
    sendConfirmation(order._id, retailer.phoneNumber, order.status);

    res.json(order);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error updating order status" });
  }
};

module.exports = { placeOrder, getOrders, updateOrderStatus };
