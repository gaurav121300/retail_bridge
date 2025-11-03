const express = require("express");
const { protect, wholesaler } = require("../middleware/auth");
const {
  createProduct,
  getProducts,
  updateProduct,
  deleteProduct,
} = require("../controllers/productController");

const router = express.Router();

// Routes protected by JWT
router.use(protect);

// Wholesalers can create, update, and delete products
router
  .route("/")
  .post(wholesaler, createProduct) // POST /api/products
  .get(getProducts); // GET /api/products (Retailers get all; Wholesalers get own)

router
  .route("/:id")
  .put(wholesaler, updateProduct) // PUT /api/products/:id
  .delete(wholesaler, deleteProduct); // DELETE /api/products/:id

module.exports = router;
