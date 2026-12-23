const express = require("express");
const router = express.Router();

const {
  addProduct,
  getProducts,
  deleteProduct,
  updateProduct,
} = require("../controllers/productController");
const { protect } = require("../middleware/authMiddleware");

router.post("/add", protect, addProduct);
router.get("/", protect, getProducts);
router.delete("/:id", protect, deleteProduct);
router.put("/:id", protect, updateProduct);

module.exports = router;
