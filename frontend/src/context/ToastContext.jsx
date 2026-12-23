import { useCallback, useMemo, useState } from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";
import { ToastContext } from "./contexts";

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    ({ type = "info", title, message, duration = 3800 }) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, type, title, message }]);
      if (duration > 0) {
        setTimeout(() => removeToast(id), duration);
      }
    },
    [removeToast]
  );

  const toast = useMemo(
    () => ({
      success: (message, title = "Success") =>
        addToast({ type: "success", title, message }),
      error: (message, title = "Something went wrong") =>
        addToast({ type: "error", title, message, duration: 5000 }),
      info: (message, title = "Notice") =>
        addToast({ type: "info", title, message }),
    }),
    [addToast]
  );

  const styles = {
    success: {
      wrapper: "border-emerald-200/80 bg-white/95 text-slate-900",
      iconWrap: "bg-emerald-50 text-emerald-600",
      Icon: CheckCircle2,
    },
    error: {
      wrapper: "border-rose-200/80 bg-white/95 text-slate-900",
      iconWrap: "bg-rose-50 text-rose-600",
      Icon: AlertCircle,
    },
    info: {
      wrapper: "border-indigo-200/80 bg-white/95 text-slate-900",
      iconWrap: "bg-indigo-50 text-indigo-600",
      Icon: Info,
    },
  };

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div
        aria-live="polite"
        className="fixed top-4 right-4 z-[100] flex flex-col gap-2.5 w-full max-w-sm pointer-events-none px-4 sm:px-0"
      >
        {toasts.map((item) => {
          const cfg = styles[item.type] || styles.info;
          return (
            <div
              key={item.id}
              className={`pointer-events-auto flex items-start gap-3 p-3.5 rounded-2xl border shadow-xl shadow-slate-900/10 backdrop-blur-md animate-toastIn ${cfg.wrapper}`}
            >
              <div className={`p-2 rounded-xl shrink-0 ${cfg.iconWrap}`}>
                <cfg.Icon className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0 pt-0.5">
                <p className="text-sm font-semibold text-slate-900 leading-tight">
                  {item.title}
                </p>
                {item.message && (
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    {item.message}
                  </p>
                )}
              </div>
              <button
                onClick={() => removeToast(item.id)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg hover:bg-slate-100 transition-colors"
                aria-label="Dismiss notification"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}
