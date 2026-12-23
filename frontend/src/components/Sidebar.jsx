import { Link, useLocation } from "react-router-dom";
import { LayoutDashboard, Package, PlusCircle, LogOut, X } from "lucide-react";
import { useAuth } from "../context/contexts";

function Sidebar({ isOpen, closeMenu, onLogout }) {
  const location = useLocation();
  const { user } = useAuth();

  const menuItems = [
    { path: "/dashboard", label: "Overview", icon: LayoutDashboard },
    { path: "/products", label: "Products", icon: Package },
    { path: "/add-product", label: "Add Product", icon: PlusCircle },
  ];

  const initials = (user?.name || "U")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-30 md:hidden animate-fadeIn"
          onClick={closeMenu}
        />
      )}

      <aside
        className={`
          fixed md:sticky top-0 left-0 z-40
          w-64 bg-slate-950 text-slate-300 h-screen flex flex-col justify-between
          border-r border-slate-800/80
          transition-transform duration-300 ease-out
          ${isOpen ? "translate-x-0" : "-translate-x-full"}
          md:translate-x-0
        `}
      >
        <div>
          {/* Brand Header */}
          <div className="h-16 px-5 flex items-center justify-between border-b border-slate-800/80">
            <Link
              to="/dashboard"
              onClick={closeMenu}
              className="flex items-center gap-2.5 group"
            >
              <div className="w-9 h-9 rounded-xl bg-white/10 border border-white/10 p-1 flex items-center justify-center group-hover:border-indigo-400/50 transition-colors">
                <img
                  src="/mern_logo.png"
                  alt="NexusStock"
                  className="w-full h-full object-contain rounded-lg"
                />
              </div>
              <div>
                <span className="font-display font-bold text-base text-white tracking-tight block leading-none">
                  NexusStock
                </span>
                <span className="text-[10px] font-medium text-indigo-400 uppercase tracking-widest">
                  Inventory
                </span>
              </div>
            </Link>

            <button
              onClick={closeMenu}
              className="md:hidden text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800"
              aria-label="Close navigation"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Links */}
          <div className="px-3.5 py-5">
            <p className="px-3 mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Workspace
            </p>
            <ul className="space-y-1">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const active = location.pathname === item.path;
                return (
                  <li key={item.path}>
                    <Link
                      to={item.path}
                      onClick={closeMenu}
                      className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                        active
                          ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/25"
                          : "text-slate-400 hover:text-white hover:bg-slate-900"
                      }`}
                    >
                      <Icon className={`w-4 h-4 ${active ? "text-white" : "text-slate-400"}`} />
                      <span>{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        {/* User Footer Card */}
        <div className="p-3.5 border-t border-slate-800/80">
          <div className="p-3 rounded-2xl bg-slate-900/90 border border-slate-800 flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white font-display font-bold text-xs flex items-center justify-center shrink-0">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-white truncate">
                {user?.name || "Administrator"}
              </p>
              <p className="text-[11px] text-slate-400 truncate">
                {user?.email || "Signed in"}
              </p>
            </div>
            <button
              onClick={onLogout}
              title="Sign out"
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors shrink-0"
              aria-label="Sign out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
