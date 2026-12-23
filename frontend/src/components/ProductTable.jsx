import { useMemo, useState } from "react";
import {
  Search,
  Pencil,
  Trash2,
  LayoutGrid,
  List,
  Download,
  PackageOpen,
  AlertTriangle,
  Loader2,
  SlidersHorizontal,
} from "lucide-react";
import apiClient from "../api/client";
import { useToast } from "../context/contexts";
import Modal from "./Modal";
import {
  formatCurrency,
  getCategoryBadgeClass,
  getStockMeta,
} from "../utils/formatters";

function ProductTable({ products, loading, refresh, setEditingProduct, onAddNew }) {
  const toast = useToast();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [viewMode, setViewMode] = useState("table");
  const [productToDelete, setProductToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const categories = useMemo(() => {
    return Array.from(new Set(products.map((p) => p.category).filter(Boolean))).sort();
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      const matchesCategory =
        selectedCategory === "all" || p.category === selectedCategory;
      const matchesQuery =
        !q ||
        p.name?.toLowerCase().includes(q) ||
        p.category?.toLowerCase().includes(q) ||
        p.sku?.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });

    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => Number(a.price) - Number(b.price));
    }
    if (sortBy === "price-desc") {
      return [...list].sort((a, b) => Number(b.price) - Number(a.price));
    }
    if (sortBy === "name-asc") {
      return [...list].sort((a, b) => (a.name || "").localeCompare(b.name || ""));
    }
    return list;
  }, [products, searchQuery, selectedCategory, sortBy]);

  const confirmDelete = async () => {
    if (!productToDelete) return;
    try {
      setDeleting(true);
      await apiClient.delete(`/products/${productToDelete._id}`);
      toast.success(`"${productToDelete.name}" has been deleted.`, "Product removed");
      setProductToDelete(null);
      refresh();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to delete product.");
    } finally {
      setDeleting(false);
    }
  };

  const exportCsv = () => {
    if (filteredProducts.length === 0) {
      toast.info("There are no products to export.");
      return;
    }
    const headers = ["Name", "Category", "Price", "Stock", "SKU", "Description"];
    const escape = (val) => `"${String(val ?? "").replace(/"/g, '""')}"`;
    const rows = filteredProducts.map((p) =>
      [
        p.name,
        p.category,
        p.price,
        p.stock ?? 15,
        p.sku || "",
        p.description || "",
      ]
        .map(escape)
        .join(",")
    );
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "nexusstock-products.csv";
    link.click();
    URL.revokeObjectURL(url);
    toast.success(`Exported ${filteredProducts.length} products to CSV.`);
  };

  const resetFilters = () => {
    setSearchQuery("");
    setSelectedCategory("all");
    setSortBy("newest");
  };

  return (
    <div className="space-y-4">
      {/* Search, Filter & View Controls */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-4 flex flex-col lg:flex-row gap-3 lg:items-center lg:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Search by product name, SKU, or category..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <SlidersHorizontal className="w-3.5 h-3.5" />
          </div>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            aria-label="Filter by category"
          >
            <option value="all">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
            aria-label="Sort products"
          >
            <option value="newest">Newest First</option>
            <option value="name-asc">Name (A–Z)</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>

          <div className="hidden md:flex items-center bg-slate-100 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setViewMode("table")}
              className={`p-1.5 rounded-lg transition-colors ${
                viewMode === "table"
                  ? "bg-white text-indigo-600 shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
              aria-label="Table view"
            >
              <List className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              className={`p-1.5 rounded-lg transition-colors ${
                viewMode === "grid"
                  ? "bg-white text-indigo-600 shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
              aria-label="Grid view"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export</span>
          </button>
        </div>
      </div>

      {/* Results Container */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-14 rounded-xl bg-slate-100 animate-pulse" />
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="py-16 px-6 text-center">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-slate-100 text-slate-400 flex items-center justify-center mb-4">
              <PackageOpen className="w-7 h-7" />
            </div>
            <h3 className="font-display text-base font-bold text-slate-900">
              {products.length === 0 ? "Your catalog is empty" : "No matching products"}
            </h3>
            <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
              {products.length === 0
                ? "Get started by adding your first product to MongoDB."
                : "Try adjusting your search query or category filter."}
            </p>
            <div className="mt-5">
              {products.length === 0 ? (
                <button
                  onClick={onAddNew}
                  className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors"
                >
                  + Add First Product
                </button>
              ) : (
                <button
                  onClick={resetFilters}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 text-sm font-medium hover:bg-slate-50 transition-colors"
                >
                  Clear Filters
                </button>
              )}
            </div>
          </div>
        ) : (
          <>
            {/* Desktop Table View */}
            {viewMode === "table" && (
              <div className="hidden md:block overflow-x-auto">
                <table className="min-w-full">
                  <thead className="bg-slate-50/90 border-b border-slate-200/80">
                    <tr>
                      <th className="px-6 py-3.5 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                        Product
                      </th>
                      <th className="px-6 py-3.5 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                        Category
                      </th>
                      <th className="px-6 py-3.5 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                        Stock
                      </th>
                      <th className="px-6 py-3.5 text-left text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                        Price
                      </th>
                      <th className="px-6 py-3.5 text-right text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredProducts.map((p) => {
                      const stockMeta = getStockMeta(p.stock);
                      return (
                        <tr key={p._id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="px-6 py-4">
                            <p className="font-semibold text-sm text-slate-900">{p.name}</p>
                            {(p.sku || p.description) && (
                              <p className="text-xs text-slate-500 mt-0.5 truncate max-w-xs">
                                {p.sku ? `${p.sku}` : ""}
                                {p.sku && p.description ? " • " : ""}
                                {p.description}
                              </p>
                            )}
                          </td>
                          <td className="px-6 py-4">
                            <span
                              className={`inline-flex items-center px-2.5 py-1 text-xs font-medium rounded-full border ${getCategoryBadgeClass(
                                p.category
                              )}`}
                            >
                              {p.category}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <span
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-full border ${stockMeta.badgeClass}`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${stockMeta.dotClass}`}
                              />
                              {stockMeta.label}
                            </span>
                          </td>
                          <td className="px-6 py-4 font-mono text-sm font-semibold text-slate-900">
                            {formatCurrency(p.price)}
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                onClick={() => setEditingProduct(p)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 transition-colors"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                                Edit
                              </button>
                              <button
                                onClick={() => setProductToDelete(p)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 transition-colors"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {/* Grid View (Desktop when toggled + Mobile always) */}
            <div
              className={`${
                viewMode === "grid"
                  ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 p-4 sm:p-5"
                  : "md:hidden divide-y divide-slate-100"
              }`}
            >
              {filteredProducts.map((p) => {
                const stockMeta = getStockMeta(p.stock);
                return (
                  <div
                    key={p._id}
                    className={`${
                      viewMode === "grid"
                        ? "rounded-2xl border border-slate-200/80 p-5 hover:shadow-md transition-all bg-white flex flex-col justify-between"
                        : "p-4 bg-white"
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 text-[11px] font-medium rounded-full border ${getCategoryBadgeClass(
                            p.category
                          )}`}
                        >
                          {p.category}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold rounded-full border ${stockMeta.badgeClass}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${stockMeta.dotClass}`} />
                          {stockMeta.stock}
                        </span>
                      </div>

                      <h3 className="font-display font-bold text-slate-900 text-base">
                        {p.name}
                      </h3>
                      {p.sku && (
                        <p className="font-mono text-[11px] text-slate-400 mt-0.5">
                          {p.sku}
                        </p>
                      )}
                      {p.description && (
                        <p className="text-xs text-slate-500 mt-2 line-clamp-2">
                          {p.description}
                        </p>
                      )}
                    </div>

                    <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between gap-3">
                      <span className="font-mono text-base font-bold text-slate-900">
                        {formatCurrency(p.price)}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setEditingProduct(p)}
                          className="p-2 rounded-xl bg-indigo-50 text-indigo-700 hover:bg-indigo-100 transition-colors"
                          aria-label={`Edit ${p.name}`}
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setProductToDelete(p)}
                          className="p-2 rounded-xl bg-rose-50 text-rose-700 hover:bg-rose-100 transition-colors"
                          aria-label={`Delete ${p.name}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(productToDelete)}
        onClose={() => !deleting && setProductToDelete(null)}
        title="Delete Product"
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-rose-50 border border-rose-100">
            <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div className="text-sm text-rose-900">
              <p className="font-semibold">
                Are you sure you want to delete &ldquo;{productToDelete?.name}&rdquo;?
              </p>
              <p className="text-xs text-rose-700 mt-1">
                This permanently removes the item from your MongoDB catalog and cannot be undone.
              </p>
            </div>
          </div>

          <div className="flex gap-3 pt-1">
            <button
              type="button"
              disabled={deleting}
              onClick={() => setProductToDelete(null)}
              className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 text-sm font-medium hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={deleting}
              onClick={confirmDelete}
              className="flex-1 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:bg-rose-400 text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2"
            >
              {deleting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Deleting...</span>
                </>
              ) : (
                <span>Delete Product</span>
              )}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default ProductTable;
