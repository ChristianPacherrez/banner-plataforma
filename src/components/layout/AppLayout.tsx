import { Sidebar } from "./Sidebar";
import { cn } from "@/lib/utils";

interface AppLayoutProps {
  children: React.ReactNode;
  /** When true the main area uses overflow-hidden so the child can manage its own scroll (editor split layout) */
  noPadding?: boolean;
}

export function AppLayout({ children, noPadding }: AppLayoutProps) {
  return (
    <div className="flex h-screen overflow-hidden bg-[#f3f4f6]">
      <Sidebar />
      <main
        className={cn(
          "flex-1 min-w-0",
          noPadding ? "flex flex-col min-h-0 overflow-hidden" : "overflow-y-auto"
        )}
      >
        {children}
      </main>
    </div>
  );
}
