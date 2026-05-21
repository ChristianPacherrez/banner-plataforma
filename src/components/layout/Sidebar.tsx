"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { ChevronLeft, MoreHorizontal, Image as ImageIcon } from "lucide-react";

const navItems = [
  { label: "Campañas landing page", href: "/campaigns/landing" },
  { label: "Campaña Plataforma", href: "/campaigns/platform" },
  { label: "Banners Plataforma", href: "/banners", active: true },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-[220px] h-full flex-shrink-0 flex flex-col" style={{
      background: "linear-gradient(180deg, #1db8a8 0%, #0a3040 100%)"
    }}>
      {/* Logo */}
      <div className="px-5 pt-6 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 flex-shrink-0">
            <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M16 2L4 9v14l12 7 12-7V9L16 2z" fill="white" fillOpacity="0.9"/>
              <path d="M16 8l-7 4v8l7 4 7-4v-8L16 8z" fill="#1db8a8"/>
            </svg>
          </div>
          <span className="text-white font-semibold text-[15px] leading-tight tracking-tight">
            Prestamype
          </span>
        </div>
      </div>

      {/* User avatar */}
      <div className="px-4 py-2 flex items-center gap-2">
        <div className="w-7 h-7 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
          <span className="text-white text-xs font-semibold">AR</span>
        </div>
        <MoreHorizontal className="h-4 w-4 text-white/60" />
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-3">
        {/* Section header */}
        <div className="px-2 mb-1">
          <span className="text-white/70 text-xs font-medium tracking-wide uppercase">
            Campañas de difusión
          </span>
        </div>

        {/* Back */}
        <button className="w-full flex items-center gap-1.5 px-2 py-1.5 rounded-md text-white/80 hover:text-white hover:bg-white/10 transition-colors text-sm mb-1">
          <ChevronLeft className="h-3.5 w-3.5" />
          <span>Atrás</span>
        </button>

        {/* Sub items */}
        <div className="space-y-0.5">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-2 px-2 py-1.5 rounded-md text-sm transition-colors",
                  isActive
                    ? "text-white font-semibold bg-white/10"
                    : "text-white/70 hover:text-white hover:bg-white/8"
                )}
              >
                {isActive ? (
                  <div className="w-4 h-4 rounded-sm bg-white/20 flex items-center justify-center flex-shrink-0">
                    <ImageIcon className="h-2.5 w-2.5 text-white" />
                  </div>
                ) : (
                  <span className="w-4 h-4 flex items-center justify-center flex-shrink-0">
                    <span className="w-1.5 h-1.5 rounded-full bg-white/50" />
                  </span>
                )}
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </aside>
  );
}
