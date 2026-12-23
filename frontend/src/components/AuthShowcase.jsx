import { ShieldCheck, BarChart3, Boxes, Sparkles } from "lucide-react";

function AuthShowcase({ mode = "login" }) {
  const highlights = [
    {
      icon: Boxes,
      title: "Live Inventory Control",
      desc: "Track SKUs, pricing, stock levels, and categories in real time.",
    },
    {
      icon: BarChart3,
      title: "Visual Category Analytics",
      desc: "Instant breakdown of catalog distribution and inventory valuation.",
    },
    {
      icon: ShieldCheck,
      title: "JWT-Secured Workspace",
      desc: "Encrypted credentials with seamless session persistence.",
    },
  ];

  return (
    <div className="hidden lg:flex lg:w-[48%] relative overflow-hidden bg-slate-950 text-white p-12 flex-col justify-between">
      {/* Ambient gradient orbs & subtle grid */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(79,70,229,0.28),transparent_48%),radial-gradient(circle_at_85%_80%,rgba(16,185,129,0.18),transparent_45%)]" />
      <div
        className="absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "linear-gradient(to right, #94a3b8 1px, transparent 1px), linear-gradient(to bottom, #94a3b8 1px, transparent 1px)",
          backgroundSize: "36px 36px",
        }}
      />

      <div className="relative z-10 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 p-1.5 backdrop-blur-md flex items-center justify-center">
          <img src="/mern_logo.png" alt="NexusStock" className="w-full h-full object-contain rounded-lg" />
        </div>
        <div>
          <span className="font-display font-bold text-lg tracking-tight">NexusStock</span>
          <span className="block text-[11px] text-indigo-300 font-medium tracking-wider uppercase">
            MERN Commerce Suite
          </span>
        </div>
      </div>

      <div className="relative z-10 my-auto py-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/15 border border-indigo-400/25 text-indigo-200 text-xs font-medium mb-6">
          <Sparkles className="w-3.5 h-3.5 text-indigo-300" />
          <span>{mode === "login" ? "Welcome back to your command center" : "Launch your store workspace"}</span>
        </div>

        <h1 className="font-display text-4xl font-bold leading-[1.15] tracking-tight text-white mb-4">
          Manage your entire product catalog with clarity.
        </h1>
        <p className="text-slate-300 text-sm leading-relaxed max-w-md mb-10">
          Built on MongoDB, Express, React, and Node.js — designed for speed, precision inventory tracking, and effortless team operations.
        </p>

        <div className="space-y-4">
          {highlights.map((item) => (
            <div
              key={item.title}
              className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-white/[0.04] border border-white/[0.08] backdrop-blur-sm"
            >
              <div className="p-2 rounded-xl bg-indigo-500/20 text-indigo-300 shrink-0">
                <item.icon className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-white">{item.title}</h3>
                <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="relative z-10 flex items-center justify-between text-xs text-slate-400 border-t border-white/10 pt-5">
        <span>MongoDB Atlas Connected</span>
        <span className="inline-flex items-center gap-1.5 text-emerald-400 font-medium">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          API Operational
        </span>
      </div>
    </div>
  );
}

export default AuthShowcase;
