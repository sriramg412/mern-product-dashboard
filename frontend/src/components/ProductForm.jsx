import { useEffect, useState } from "react";
import { Sparkles, Loader2, Save, ArrowLeft } from "lucide-react";
import apiClient from "../api/client";
import { useToast } from "../context/contexts";
import {
  formatCurrency,
  getCategoryBadgeClass,
  getStockMeta,
} from "../utils/formatters";

const SUGGESTED_CATEGORIES = [
  "Electronics",
  "Accessories",
  "Apparel",
  "Home & Living",
  "Office",
  "Audio",
];

function ProductForm({ refresh, editingProduct, setEditingProduct }) {
  const toast = useToast();

  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [category, setCategory] = useState("");
  const [stock, setStock] = useState("15");
  const [sku, setSku] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (editingProduct) {
      setName(editingProduct.name || "");
      setPrice(editingProduct.price ?? "");
      setCategory(editingProduct.category || "");
      setStock(
        editingProduct.stock !== undefined && editingProduct.stock !== null
          ? String(editingProduct.stock)
          : "15"
      );
      setSku(editingProduct.sku || "");
      setDescription(editingProduct.description || "");
    } else {
      setName("");
      setPrice("");
      setCategory("");
      setStock("15");
      setSku("");
      setDescription("");
    }
  }, [editingProduct]);

  const generateSku = () => {
    const prefix = (category || name || "PRD")
      .replace(/[^a-zA-Z0-9]/g, "")
      .slice(0, 3)
      .toUpperCase()
      .padEnd(3, "X");
    const rand = Math.floor(1000 + Math.random() * 9000);
    setSku(`${prefix}-${rand}`);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      const payload = {
        name: name.trim(),
        price: Number(price),
        category: category.trim(),
        stock: stock === "" ? 15 : Number(stock),
        sku: sku.trim(),
        description: description.trim(),
      };

      if (editingProduct) {
        await apiClient.put(`/products/${editingProduct._id}`, payload);
        toast.success(`"${payload.name}" updated successfully.`, "Product Updated");
        setEditingProduct(null);
      } else {
        await apiClient.post("/products/add", payload);
        toast.success(`"${payload.name}" added to your catalog.`, "Product Created");
      }

      refresh();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save product.");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setEditingProduct(null);
  };

  const previewStock = getStockMeta(stock === "" ? 15 : Number(stock));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
      {/* Main Form */}
      <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8">
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900">
              {editingProduct ? "Edit Product" : "Add New Product"}
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              {editingProduct
                ? "Update item pricing, stock count, and details."
                : "Fill in product details to publish to your catalog."}
            </p>
          </div>
          <button
            type="button"
            onClick={handleCancel}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
              Product Name *
            </label>
            <input
              required
              type="text"
              placeholder="e.g. Keychron K2 Mechanical Keyboard"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full text-sm bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                Price (₹) *
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-medium">
                  ₹
                </span>
                <input
                  required
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="w-full text-sm font-mono bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-4 py-2.5 text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
                Stock Quantity
              </label>
              <input
                type="number"
                min="0"
                step="1"
                placeholder="15"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="w-full text-sm font-mono bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
              Category *
            </label>
            <input
              required
              type="text"
              placeholder="e.g. Electronics"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full text-sm bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
            />
            <div className="flex flex-wrap gap-1.5 mt-2.5">
              {SUGGESTED_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                    category === cat
                      ? "bg-indigo-50 border-indigo-300 text-indigo-700"
                      : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
                SKU Code (Optional)
              </label>
              <button
                type="button"
                onClick={generateSku}
                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
              >
                <Sparkles className="w-3 h-3" />
                Auto-generate
              </button>
            </div>
            <input
              type="text"
              placeholder="e.g. ELE-4821"
              value={sku}
              onChange={(e) => setSku(e.target.value)}
              className="w-full text-sm font-mono bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700 mb-1.5">
              Description (Optional)
            </label>
            <textarea
              rows={3}
              placeholder="Brief specifications, warranty, or notes..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full text-sm bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all resize-none"
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="button"
              onClick={handleCancel}
              className="sm:w-32 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-sm font-semibold hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white px-5 py-2.5 rounded-xl font-semibold text-sm shadow-lg shadow-indigo-600/25 transition-all flex items-center justify-center gap-2"
            >
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>{editingProduct ? "Save Changes" : "Publish Product"}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Live Preview Card */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sticky top-24">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-4">
          Live Catalog Preview
        </p>

        <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <span
              className={`inline-flex items-center px-2.5 py-0.5 text-[11px] font-medium rounded-full border ${getCategoryBadgeClass(
                category || "Category"
              )}`}
            >
              {category.trim() || "Category"}
            </span>
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 text-[11px] font-semibold rounded-full border ${previewStock.badgeClass}`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${previewStock.dotClass}`} />
              {previewStock.label}
            </span>
          </div>

          <div>
            <h3 className="font-display text-lg font-bold text-slate-900 break-words">
              {name.trim() || "Product Name"}
            </h3>
            {sku.trim() && (
              <p className="font-mono text-xs text-slate-400 mt-0.5">{sku.trim()}</p>
            )}
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">
              {description.trim() || "Optional product summary will appear here."}
            </p>
          </div>

          <div className="pt-3 border-t border-slate-200/80 flex items-center justify-between">
            <span className="text-xs text-slate-500 font-medium">Unit Price</span>
            <span className="font-mono text-xl font-bold text-slate-900">
              {formatCurrency(price || 0)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductForm;
