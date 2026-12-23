import { Link, useLocation } from "react-router-dom";
import { Menu, Plus, LogOut } from "lucide-react";
import { useAuth } from "../context/contexts";

const PAGE_TITLES = {
  "/dashboard": { title: "Dashboard Overview", subtitle: "Store metrics & analytics" },
  "/products": { title: "Product Catalog", subtitle: "Manage inventory & pricing" },
  "/add-product": { title: "Product Editor", subtitle: "Create or update catalog items" },
};

function Navbar({ onLogout, toggleMenu }) {
  const location = useLocation();
  const { user } = useAuth();
  const meta = PAGE_TITLES[location.pathname] || PAGE_TITLES["/dashboard"];

  return (
    <header className="sticky top-0 z-30 h-16 bg-white/85 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={toggleMenu}
          className="md:hidden p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
          aria-label="Toggle Menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="min-w-0">
          <h1 className="font-display text-base sm:text-lg font-bold text-slate-900 truncate">
            {meta.title}
          </h1>
          <p className="hidden sm:block text-xs text-slate-500 truncate">{meta.subtitle}</p>
        </div>
      </div>

      <div className="flex items-center gap-2.5 sm:gap-3">
        {location.pathname !== "/add-product" && (
          <Link
            to="/add-product"
            className="inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold px-3 sm:px-4 py-2 rounded-xl shadow-sm shadow-indigo-600/20 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">New Product</span>
            <span className="sm:hidden">Add</span>
          </Link>
        )}

        <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-slate-200">
          <span className="text-xs font-medium text-slate-600 max-w-[140px] truncate">
            {user?.name || "Admin"}
          </span>
          <button
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-600 hover:text-rose-600 hover:bg-rose-50 border border-slate-200 hover:border-rose-200 transition-all"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign out</span>
          </button>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
