const Product = require("../models/Product");

exports.addProduct = async (req, res) => {
  try {
    const { name, price, category, stock, sku, description } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ message: "Product name is required" });
    }
    if (price === undefined || price === null || Number.isNaN(Number(price)) || Number(price) < 0) {
      return res.status(400).json({ message: "Please provide a valid non-negative price" });
    }
    if (!category || !category.trim()) {
      return res.status(400).json({ message: "Category is required" });
    }

    const parsedStock =
      stock === undefined || stock === "" ? 15 : Math.max(0, parseInt(stock, 10) || 0);

    const product = new Product({
      name: name.trim(),
      price: Number(price),
      category: category.trim(),
      stock: parsedStock,
      sku: sku ? sku.trim() : "",
      description: description ? description.trim() : "",
    });

    await product.save();
    res.status(201).json(product);
  } catch (err) {
    console.error("Add product error:", err);
    res.status(500).json({ message: "Failed to create product", error: err.message });
  }
};

exports.getProducts = async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1, _id: -1 });
    res.json(products);
  } catch (err) {
    console.error("Get products error:", err);
    res.status(500).json({ message: "Failed to load products", error: err.message });
  }
};

exports.deleteProduct = async (req, res) => {
  try {
    const deleted = await Product.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.json({ message: "Product deleted", id: req.params.id });
  } catch (err) {
    console.error("Delete product error:", err);
    res.status(500).json({ message: "Failed to delete product", error: err.message });
  }
};

exports.updateProduct = async (req, res) => {
  try {
    const { name, price, category, stock, sku, description } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ message: "Product name is required" });
    }
    if (price === undefined || price === null || Number.isNaN(Number(price)) || Number(price) < 0) {
      return res.status(400).json({ message: "Please provide a valid non-negative price" });
    }
    if (!category || !category.trim()) {
      return res.status(400).json({ message: "Category is required" });
    }

    const updatePayload = {
      name: name.trim(),
      price: Number(price),
      category: category.trim(),
      stock: stock === undefined || stock === "" ? 15 : Math.max(0, parseInt(stock, 10) || 0),
      sku: sku !== undefined ? sku.trim() : "",
      description: description !== undefined ? description.trim() : "",
    };

    const product = await Product.findByIdAndUpdate(req.params.id, updatePayload, {
      new: true,
      runValidators: true,
    });

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.json(product);
  } catch (err) {
    console.error("Update product error:", err);
    res.status(500).json({ message: "Failed to update product", error: err.message });
  }
};
