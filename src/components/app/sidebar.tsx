"use client";

import { motion } from "framer-motion";
import { Globe, FolderOpen, Library, Zap, Sun, Moon } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Page } from "@/app/page";

interface NavItem {
  id: Page;
  label: string;
  icon: React.ElementType;
  description: string;
}

const NAV_ITEMS: NavItem[] = [
  {
    id: "global",
    label: "全局配置",
    icon: Globe,
    description: "当前生效的配置",
  },
  {
    id: "projects",
    label: "项目覆盖",
    icon: FolderOpen,
    description: "按项目指定配置",
  },
  {
    id: "templates",
    label: "配置模板",
    icon: Library,
    description: "可复用的配置集合",
  },
];

interface SidebarProps {
  activePage: Page;
  onNavigate: (page: Page) => void;
  isDark: boolean;
  onToggleTheme: () => void;
}

export function Sidebar({ activePage, onNavigate, isDark, onToggleTheme }: SidebarProps) {
  return (
    <aside className="w-[220px] h-full flex flex-col border-r border-border bg-sidebar shrink-0">
      {/* App brand — cross-platform style header (no traffic lights) */}
      <div className="h-12 px-4 flex items-center justify-between border-b border-border shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center shrink-0 shadow-sm shadow-primary/20">
            <Zap className="w-4 h-4 text-primary-foreground" strokeWidth={2.5} />
          </div>
          <div className="leading-tight">
            <p className="text-sm font-semibold text-foreground tracking-tight">APIShift</p>
            <p className="text-[10px] text-muted-foreground">CLI 配置管理器</p>
          </div>
        </div>

        {/* Theme toggle */}
        <button
          onClick={onToggleTheme}
          className="w-7 h-7 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary transition-all duration-150"
          title={isDark ? "切换到浅色模式" : "切换到深色模式"}
        >
          <motion.div
            key={isDark ? "moon" : "sun"}
            initial={{ rotate: -30, opacity: 0, scale: 0.7 }}
            animate={{ rotate: 0, opacity: 1, scale: 1 }}
            exit={{ rotate: 30, opacity: 0, scale: 0.7 }}
            transition={{ duration: 0.2 }}
          >
            {isDark ? (
              <Sun className="w-3.5 h-3.5" />
            ) : (
              <Moon className="w-3.5 h-3.5" />
            )}
          </motion.div>
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-2 py-3 space-y-0.5">
        <p className="px-2 py-1.5 text-[10px] font-medium text-muted-foreground uppercase tracking-widest">
          导航
        </p>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={cn(
                "w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-left transition-all duration-150 relative group",
                isActive
                  ? "bg-accent text-accent-foreground"
                  : "text-muted-foreground hover:text-foreground hover:bg-secondary"
              )}
            >
              {isActive && (
                <motion.div
                  layoutId="sidebar-indicator"
                  className="absolute inset-0 rounded-lg bg-accent"
                  transition={{ type: "spring", stiffness: 400, damping: 35 }}
                />
              )}
              <Icon
                className={cn(
                  "w-4 h-4 relative z-10 shrink-0 transition-colors",
                  isActive
                    ? "text-primary"
                    : "text-muted-foreground group-hover:text-foreground"
                )}
              />
              <div className="relative z-10 min-w-0">
                <p className="text-sm font-medium truncate leading-tight">
                  {item.label}
                </p>
                {isActive && (
                  <p className="text-[10px] text-muted-foreground truncate leading-tight mt-0.5">
                    {item.description}
                  </p>
                )}
              </div>
            </button>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-3 border-t border-border">
        <div className="px-2.5 py-2 rounded-lg bg-secondary/60">
          <p className="text-[10px] text-muted-foreground leading-relaxed">
            优先级：
            <span className="text-primary font-semibold"> 项目</span>
            {" > "}
            <span className="text-foreground/60">全局</span>
          </p>
        </div>
      </div>
    </aside>
  );
}
