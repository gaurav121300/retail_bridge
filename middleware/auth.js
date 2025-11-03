const jwt = require("jsonwebtoken");
const config = require("../config/config");
const User = require("../models/userModel.js");

// 1. JWT Protection Middleware
const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    try {
      // Get token from header
      token = req.headers.authorization.split(" ")[1];

      // Verify token
      const decoded = jwt.verify(token, config.JWT_SECRET);

      // Get user from the token payload (excluding password)
      req.user = await User.findById(decoded.id).select("-password");

      if (!req.user) {
        return res
          .status(401)
          .json({ message: "Not authorized, user not found" });
      }

      next();
    } catch (error) {
      console.error(error);
      return res.status(401).json({ message: "Not authorized, token failed" });
    }
  }

  if (!token) {
    return res.status(401).json({ message: "Not authorized, no token" });
  }
};

// 2. Role Middleware (Wholesaler only)
const wholesaler = (req, res, next) => {
  if (req.user && req.user.role === "wholesaler") {
    next();
  } else {
    res.status(403).json({ message: "Forbidden: Requires Wholesaler role" });
  }
};

// 3. Role Middleware (Retailer only)
const retailer = (req, res, next) => {
  if (req.user && req.user.role === "retailer") {
    next();
  } else {
    res.status(403).json({ message: "Forbidden: Requires Retailer role" });
  }
};

module.exports = { protect, wholesaler, retailer };
