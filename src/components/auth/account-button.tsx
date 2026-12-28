import * as React from "react";
import { LogOut, User } from "lucide-react";
import { useAuth } from "./auth-provider";
import { useAuthGateway } from "./auth-gateway";

interface AccountButtonProps {
  variant?: "hero" | "sticky";
}

export function AccountButton({ variant = "hero" }: AccountButtonProps) {
  const { user, isAuthenticated, logout } = useAuth();
  const { openAuthDialog } = useAuthGateway();
  const [menuOpen, setMenuOpen] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const initial = user?.displayName?.charAt(0)?.toUpperCase() || "R";
  const btnSize = variant === "hero" ? "h-10 w-10" : "h-9 w-9";

  if (!isAuthenticated || !user) {
    return (
      <button
        type="button"
        onClick={() => openAuthDialog("signup")}
        data-testid={`${variant}-auth-button`}
        aria-label="Sign up or log in"
        className={`rg-liquid-glass inline-flex ${btnSize} shrink-0 items-center justify-center rounded-full border border-[#141413]/12 bg-white/65 text-[#141413] hover:bg-white dark:border-white/12 dark:bg-white/5 dark:text-white/85 dark:hover:bg-white/12 cursor-pointer`}
      >
        <User className="h-4 w-4" aria-hidden="true" />
      </button>
    );
  }

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setMenuOpen((v) => !v)}
        data-testid={`${variant}-account-menu-button`}
        aria-expanded={menuOpen}
        aria-haspopup="menu"
        aria-label={`Account menu for ${user.displayName}`}
        className={`rg-liquid-glass inline-flex ${btnSize} items-center justify-center rounded-full border border-purple-500/40 bg-purple-600/15 text-[12px] font-bold text-purple-900 hover:bg-purple-600/25 dark:border-purple-400/50 dark:bg-purple-500/25 dark:text-purple-100 dark:hover:bg-purple-500/35 cursor-pointer`}
      >
        <span>{initial}</span>
      </button>

      {menuOpen && (
        <div
          role="menu"
          data-testid={`${variant}-account-menu`}
          className="absolute right-0 top-[calc(100%+10px)] z-50 w-60 overflow-hidden rounded-2xl border border-[#141413]/12 bg-white/95 p-3 text-[#141413] shadow-[0_24px_60px_-16px_rgba(0,0,0,0.28)] backdrop-blur-2xl dark:border-white/14 dark:bg-[#110e19]/96 dark:text-white dark:shadow-[0_28px_72px_-16px_rgba(0,0,0,0.92)]"
        >
          <div className="border-b border-[#141413]/10 px-2 pb-2.5 dark:border-white/10">
            <p className="truncate text-[13.5px] font-semibold">{user.displayName}</p>
            <p className="truncate text-[11.5px] text-[#5c5666] dark:text-white/55">{user.email}</p>
          </div>
          <button
            type="button"
            role="menuitem"
            data-testid={`${variant}-logout-button`}
            onClick={() => {
              setMenuOpen(false);
              void logout();
            }}
            className="mt-2 flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-left text-[13px] font-medium text-rose-700 transition-colors hover:bg-rose-500/10 dark:text-rose-300 dark:hover:bg-rose-500/15 cursor-pointer"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Log out</span>
          </button>
        </div>
      )}
    </div>
  );
}
