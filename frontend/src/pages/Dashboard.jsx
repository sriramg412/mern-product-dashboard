import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Package,
  IndianRupee,
  Tags,
  Users,
  Plus,
  ArrowUpRight,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import apiClient from "../api/client";
import { useAuth, useToast } from "../context/contexts";
import Layout from "../components/Layout";
import Modal from "../components/Modal";
import {
  formatCurrency,
  getCategoryBadgeClass,
  getStockMeta,
} from "../utils/formatters";

function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const toast = useToast();

  const [products, setProducts] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeModal, setActiveModal] = useState(null);

  useEffect(() => {
    let cancelled = false;

    const loadDashboard = async () => {
      try {
        setLoading(true);
        const [productsRes, usersRes] = await Promise.allSettled([
          apiClient.get("/products"),
          apiClient.get("/auth/users"),
        ]);

        if (cancelled) return;

        if (productsRes.status === "fulfilled") {
          setProducts(productsRes.value.data || []);
        } else {
          toast.error("Could not load products from server.");
        }

        if (usersRes.status === "fulfilled") {
          setUsers(usersRes.value.data || []);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadDashboard();
    return () => {
      cancelled = true;
    };
  }, [toast]);

  const metrics = useMemo(() => {
    const categoryMap = new Map();
    let totalValue = 0;
    let totalUnits = 0;
    let inStockCount = 0;
    let lowStockCount = 0;
    let outOfStockCount = 0;

    for (const p of products) {
      const price = Number(p.price) || 0;
      const stock = p.stock === undefined || p.stock === null ? 15 : Number(p.stock);
      const value = price * Math.max(stock, 1);
      totalValue += price * stock;
      totalUnits += stock;

      if (stock <= 0) outOfStockCount += 1;
      else if (stock <= 5) lowStockCount += 1;
      else inStockCount += 1;

      const cat = (p.category || "Uncategorized").trim();
      const prev = categoryMap.get(cat) || { name: cat, count: 0, value: 0 };
      prev.count += 1;
      prev.value += value;
      categoryMap.set(cat, prev);
    }

    const categoryBreakdown = Array.from(categoryMap.values()).sort(
      (a, b) => b.count - a.count
    );

    const avgPrice =
      products.length > 0
        ? products.reduce((sum, p) => sum + (Number(p.price) || 0), 0) / products.length
        : 0;

    return {
      totalValue,
      totalUnits,
      avgPrice,
      inStockCount,
      lowStockCount,
      outOfStockCount,
      categoryBreakdown,
    };
  }, [products]);

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  };

  const kpiCards = [
    {
      id: "products",
      label: "Total Products",
      value: products.length,
      hint: `${metrics.totalUnits} total units in stock`,
      icon: Package,
      iconBg: "bg-indigo-50 text-indigo-600",
      accent: "hover:border-indigo-200",
    },
    {
      id: "value",
      label: "Inventory Valuation",
      value: formatCurrency(metrics.totalValue),
      hint: `Avg. ${formatCurrency(metrics.avgPrice)} / item`,
      icon: IndianRupee,
      iconBg: "bg-emerald-50 text-emerald-600",
      accent: "hover:border-emerald-200",
    },
    {
      id: "categories",
      label: "Active Categories",
      value: metrics.categoryBreakdown.length,
      hint:
        metrics.categoryBreakdown[0]
          ? `Top: ${metrics.categoryBreakdown[0].name}`
          : "No categories yet",
      icon: Tags,
      iconBg: "bg-violet-50 text-violet-600",
      accent: "hover:border-violet-200",
    },
    {
      id: "users",
      label: "Registered Accounts",
      value: users.length || 1,
      hint: "Active workspace members",
      icon: Users,
      iconBg: "bg-sky-50 text-sky-600",
      accent: "hover:border-sky-200",
    },
  ];

  const barColors = [
    "bg-indigo-600",
    "bg-violet-500",
    "bg-emerald-500",
    "bg-sky-500",
    "bg-amber-500",
    "bg-rose-500",
  ];

  return (
    <Layout>
      {/* Welcome Banner */}
      <div className="mb-7 rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950 text-white p-6 sm:p-8 shadow-xl shadow-slate-900/10 relative overflow-hidden">
        <div className="absolute right-0 top-0 w-72 h-72 bg-indigo-500/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 pointer-events-none" />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-300 bg-white/10 px-3 py-1 rounded-full border border-white/10 mb-3">
              <TrendingUp className="w-3.5 h-3.5" />
              Live Store Telemetry
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
              {greeting()}, {user?.name?.split(" ")[0] || "Admin"}
            </h2>
            <p className="text-sm text-slate-300 mt-1.5 max-w-xl">
              Monitor inventory valuation, stock health, and product categories across your MongoDB catalog.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              onClick={() => navigate("/products")}
              className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-sm font-medium transition-all"
            >
              View Catalog
            </button>
            <button
              onClick={() => navigate("/add-product")}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-500 hover:bg-indigo-400 text-white text-sm font-semibold shadow-lg shadow-indigo-950/40 transition-all"
            >
              <Plus className="w-4 h-4" />
              Add Product
            </button>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5 mb-7">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.id}
              type="button"
              onClick={() => setActiveModal(card.id === "value" ? "products" : card.id)}
              className={`text-left bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5 ${card.accent}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    {card.label}
                  </p>
                  <p className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mt-2 tracking-tight">
                    {loading ? "—" : card.value}
                  </p>
                </div>
                <div className={`p-3 rounded-2xl ${card.iconBg}`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span className="truncate">{card.hint}</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              </div>
            </button>
          );
        })}
      </div>

      {/* Analytics + Stock Health */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-7">
        {/* Category Distribution */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                Category Distribution
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Product count and share across active categories
              </p>
            </div>
            <button
              onClick={() => navigate("/products")}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Explore all
            </button>
          </div>

          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-10 rounded-xl bg-slate-100 animate-pulse" />
              ))}
            </div>
          ) : metrics.categoryBreakdown.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm text-slate-500 mb-3">
                No products in your catalog yet.
              </p>
              <button
                onClick={() => navigate("/add-product")}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 bg-indigo-50 px-3.5 py-2 rounded-xl hover:bg-indigo-100 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" /> Add your first product
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {metrics.categoryBreakdown.map((cat, idx) => {
                const pct = Math.round((cat.count / products.length) * 100);
                return (
                  <div key={cat.name} className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <span
                          className={`w-2.5 h-2.5 rounded-full ${
                            barColors[idx % barColors.length]
                          }`}
                        />
                        <span className="font-medium text-slate-800">{cat.name}</span>
                      </div>
                      <div className="flex items-center gap-3 text-xs text-slate-500">
                        <span>
                          {cat.count} {cat.count === 1 ? "item" : "items"}
                        </span>
                        <span className="font-mono font-semibold text-slate-700 w-9 text-right">
                          {pct}%
                        </span>
                      </div>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          barColors[idx % barColors.length]
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Stock Health */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 flex flex-col justify-between">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900">
              Stock Health
            </h3>
            <p className="text-xs text-slate-500 mt-0.5 mb-5">
              Real-time availability status
            </p>

            <div className="space-y-3">
              <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  <div>
                    <p className="text-sm font-semibold text-slate-900">In Stock</p>
                    <p className="text-xs text-slate-500">More than 5 units</p>
                  </div>
                </div>
                <span className="font-display text-xl font-bold text-emerald-700">
                  {metrics.inStockCount}
                </span>
              </div>

              <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <AlertTriangle className="w-5 h-5 text-amber-600" />
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Low Stock</p>
                    <p className="text-xs text-slate-500">1 to 5 units left</p>
                  </div>
                </div>
                <span className="font-display text-xl font-bold text-amber-700">
                  {metrics.lowStockCount}
                </span>
              </div>

              <div className="p-3.5 rounded-2xl bg-rose-50/70 border border-rose-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <XCircle className="w-5 h-5 text-rose-600" />
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Out of Stock</p>
                    <p className="text-xs text-slate-500">Needs restocking</p>
                  </div>
                </div>
                <span className="font-display text-xl font-bold text-rose-700">
                  {metrics.outOfStockCount}
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={() => navigate("/add-product")}
            className="mt-5 w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors"
          >
            Add Inventory Item
          </button>
        </div>
      </div>

      {/* Recent Products */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900">
              Recent Products
            </h3>
            <p className="text-xs text-slate-500">Latest additions to your catalog</p>
          </div>
          <button
            onClick={() => navigate("/products")}
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 inline-flex items-center gap-1"
          >
            Manage all <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {loading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-12 rounded-xl bg-slate-100 animate-pulse" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No products found. Click &ldquo;Add Product&rdquo; to populate your inventory.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {products.slice(0, 5).map((p) => {
              const stockMeta = getStockMeta(p.stock);
              return (
                <div
                  key={p._id}
                  onClick={() => navigate("/add-product", { state: { product: p } })}
                  className="px-6 py-3.5 flex flex-wrap items-center justify-between gap-4 hover:bg-slate-50/80 cursor-pointer transition-colors"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {p.name}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 text-[11px] font-medium rounded-full border ${getCategoryBadgeClass(
                          p.category
                        )}`}
                      >
                        {p.category}
                      </span>
                      {p.sku && (
                        <span className="text-[11px] font-mono text-slate-400">
                          {p.sku}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <span
                      className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${stockMeta.badgeClass}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${stockMeta.dotClass}`} />
                      {stockMeta.label}
                    </span>
                    <span className="font-mono text-sm font-semibold text-slate-900">
                      {formatCurrency(p.price)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modals */}
      <Modal
        isOpen={activeModal === "products"}
        onClose={() => setActiveModal(null)}
        title="Product Inventory Summary"
        subtitle={`${products.length} total items • ${formatCurrency(metrics.totalValue)} valuation`}
      >
        <div className="space-y-4">
          {products.length === 0 ? (
            <p className="text-slate-500 text-center py-4 text-sm">
              No products in inventory yet.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100 border border-slate-200/80 rounded-2xl overflow-hidden">
              {products.slice(0, 6).map((p) => (
                <li
                  key={p._id}
                  className="p-3.5 flex justify-between items-center hover:bg-slate-50"
                >
                  <div>
                    <p className="font-semibold text-sm text-slate-900">{p.name}</p>
                    <p className="text-xs text-slate-500">{p.category}</p>
                  </div>
                  <span className="font-mono text-sm font-bold text-slate-800">
                    {formatCurrency(p.price)}
                  </span>
                </li>
              ))}
            </ul>
          )}

          <button
            onClick={() => {
              setActiveModal(null);
              navigate("/products");
            }}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 rounded-xl text-sm font-semibold transition-colors"
          >
            Open Full Catalog
          </button>
        </div>
      </Modal>

      <Modal
        isOpen={activeModal === "categories"}
        onClose={() => setActiveModal(null)}
        title="Product Categories"
        subtitle={`${metrics.categoryBreakdown.length} active categories`}
      >
        {metrics.categoryBreakdown.length === 0 ? (
          <p className="text-slate-500 text-center py-4 text-sm">No categories found.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {metrics.categoryBreakdown.map((cat) => (
              <div
                key={cat.name}
                className="p-3.5 rounded-2xl border border-slate-200/80 bg-slate-50/70 flex items-center justify-between"
              >
                <div>
                  <p className="font-semibold text-sm text-slate-900">{cat.name}</p>
                  <p className="text-xs text-slate-500">
                    {cat.count} {cat.count === 1 ? "product" : "products"}
                  </p>
                </div>
                <span className="font-mono text-xs font-semibold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-lg">
                  {formatCurrency(cat.value)}
                </span>
              </div>
            ))}
          </div>
        )}
      </Modal>

      <Modal
        isOpen={activeModal === "users"}
        onClose={() => setActiveModal(null)}
        title="Registered Team Accounts"
        subtitle={`${users.length} unique accounts in MongoDB`}
      >
        <ul className="divide-y divide-slate-100">
          {users.map((member) => (
            <li key={member.id} className="py-3 flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-700 font-display font-bold flex items-center justify-center shrink-0">
                {(member.name || "U").charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-sm text-slate-900 truncate">
                  {member.name}
                  {member.email === user?.email && (
                    <span className="ml-2 text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                      You
                    </span>
                  )}
                </p>
                <p className="text-xs text-slate-500 truncate">{member.email}</p>
              </div>
              <span className="text-[11px] font-medium text-slate-500">
                {member.role || "Admin"}
              </span>
            </li>
          ))}
        </ul>
      </Modal>
    </Layout>
  );
}

export default Dashboard;
