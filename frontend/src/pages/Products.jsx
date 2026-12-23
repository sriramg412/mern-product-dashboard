import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus } from "lucide-react";
import apiClient from "../api/client";
import { useToast } from "../context/contexts";
import Layout from "../components/Layout";
import ProductTable from "../components/ProductTable";

function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const toast = useToast();

  const fetchProducts = useCallback(async () => {
    try {
      setLoading(true);
      const res = await apiClient.get("/products");
      setProducts(res.data || []);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to load products.");
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleEditProduct = (product) => {
    navigate("/add-product", { state: { product } });
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900 tracking-tight">
              Products Management
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              {products.length} {products.length === 1 ? "item" : "items"} currently tracked in inventory
            </p>
          </div>

          <button
            onClick={() => navigate("/add-product")}
            className="inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl font-semibold text-sm shadow-md shadow-indigo-600/20 transition-all w-full sm:w-auto"
          >
            <Plus className="w-4 h-4" />
            Add Product
          </button>
        </div>

        <ProductTable
          products={products}
          loading={loading}
          refresh={fetchProducts}
          setEditingProduct={handleEditProduct}
          onAddNew={() => navigate("/add-product")}
        />
      </div>
    </Layout>
  );
}

export default Products;
