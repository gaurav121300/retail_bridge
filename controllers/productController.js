const Product = require("../models/productModel.js");

// @desc    Create a new product
// @route   POST /api/products
// @access  Private/Wholesaler
const createProduct = async (req, res) => {
  const { name, category, price, stock, imageURL } = req.body;

  try {
    const product = await Product.create({
      name,
      category,
      price,
      stock,
      imageURL,
      wholesaler: req.user._id, // Wholesaler is set from authenticated user
    });

    res.status(201).json(product);
  } catch (error) {
    console.error(error);
    res
      .status(400)
      .json({ message: "Invalid product data", details: error.message });
  }
};

// @desc    Get all products (Retailers see all, Wholesalers see their own)
// @route   GET /api/products
// @access  Private
const getProducts = async (req, res) => {
  try {
    let query = {};

    // Wholesalers only see products they created
    if (req.user.role === "wholesaler") {
      query.wholesaler = req.user._id;
    }

    const products = await Product.find(query).populate("wholesaler", "email");
    res.json(products);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error fetching products" });
  }
};

// @desc    Update a product
// @route   PUT /api/products/:id
// @access  Private/Wholesaler
const updateProduct = async (req, res) => {
  const { id } = req.params;
  const { name, category, price, stock, imageURL } = req.body;

  try {
    // Find product and ensure it belongs to the current wholesaler
    const product = await Product.findOneAndUpdate(
      { _id: id, wholesaler: req.user._id },
      { name, category, price, stock, imageURL },
      { new: true, runValidators: true } // Return the updated document and run validation
    );

    if (!product) {
      return res
        .status(404)
        .json({ message: "Product not found or not authorized to update" });
    }

    res.json(product);
  } catch (error) {
    console.error(error);
    res.status(400).json({ message: "Invalid update data" });
  }
};

// @desc    Delete a product
// @route   DELETE /api/products/:id
// @access  Private/Wholesaler
const deleteProduct = async (req, res) => {
  const { id } = req.params;

  try {
    // Find and delete product, ensuring it belongs to the current wholesaler
    const result = await Product.findOneAndDelete({
      _id: id,
      wholesaler: req.user._id,
    });

    if (!result) {
      return res
        .status(404)
        .json({ message: "Product not found or not authorized to delete" });
    }

    res.json({ message: "Product successfully removed" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error deleting product" });
  }
};

module.exports = { createProduct, getProducts, updateProduct, deleteProduct };
