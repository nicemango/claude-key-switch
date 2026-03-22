"use client";

import { motion, AnimatePresence } from "framer-motion";
import {
  Globe,
  CheckCircle2,
  ChevronDown,
  KeyRound,
  Link2,
  Cpu,
  Tag,
  Plus,
  Layers,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useState, useRef, useEffect } from "react";
import type { Template } from "./types";
import { maskApiKey } from "./utils";

interface GlobalPageProps {
  templates: Template[];
  globalTemplateId: string;
  onGlobalChange: (id: string) => void;
  onNavigateToTemplates: () => void;
}

export function GlobalPage({
  templates,
  globalTemplateId,
  onGlobalChange,
  onNavigateToTemplates,
}: GlobalPageProps) {
  const activeTemplate = templates.find((t) => t.id === globalTemplateId) ?? null;
  const hasTemplates = templates.length > 0;

  return (
    <div className="h-full flex flex-col items-center justify-center px-8 py-16">
      <div className="w-full max-w-[540px] flex flex-col gap-8">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="flex items-center justify-center gap-2 mb-3">
            <Globe className="w-5 h-5 text-primary" />
            <span className="text-xs font-medium text-primary uppercase tracking-widest">
              全局配置
            </span>
          </div>
          <h1 className="text-2xl font-semibold text-foreground text-balance">
            当前全局配置
          </h1>
          <p className="text-sm text-muted-foreground text-balance max-w-[380px] mx-auto leading-relaxed">
            未设置项目覆盖时，所有 AI CLI 工具将使用此配置作为默认值。
          </p>
        </div>

        {!hasTemplates ? (
          <EmptyState onCreateTemplate={onNavigateToTemplates} />
        ) : (
          <>
            {/* Template Selector */}
            <TemplateSelector
              templates={templates}
              selectedId={globalTemplateId}
              onChange={onGlobalChange}
            />

            {/* Active Config Details */}
            <AnimatePresence mode="wait">
              {activeTemplate && (
                <motion.div
                  key={activeTemplate.id}
                  initial={{ opacity: 0, y: 8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.98 }}
                  transition={{ duration: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
                >
                  <ConfigCard template={activeTemplate} />
                </motion.div>
              )}
            </AnimatePresence>
          </>
        )}
      </div>
    </div>
  );
}

// ── 模板选择器 ───────────────────────────────────────────────────────────────

function TemplateSelector({
  templates,
  selectedId,
  onChange,
}: {
  templates: Template[];
  selectedId: string;
  onChange: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const selected = templates.find((t) => t.id === selectedId);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "w-full flex items-center justify-between px-5 py-4 rounded-2xl border transition-all duration-150",
          "bg-card border-border hover:border-primary/40 hover:bg-accent/30",
          open && "border-primary/60 bg-accent/30 ring-1 ring-primary/20"
        )}
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center">
            <Layers className="w-[18px] h-[18px] text-primary" />
          </div>
          <div className="text-left">
            <p className="text-xs text-muted-foreground mb-0.5">当前模板</p>
            <p className="text-base font-semibold text-foreground">
              {selected?.name ?? "请选择模板"}
            </p>
          </div>
        </div>
        <motion.div animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.15 }}>
          <ChevronDown className="w-4 h-4 text-muted-foreground" />
        </motion.div>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ duration: 0.15, ease: [0.25, 0.46, 0.45, 0.94] }}
            className="absolute top-full left-0 right-0 mt-2 z-50 rounded-2xl border border-border bg-popover shadow-2xl shadow-black/20 dark:shadow-black/40 overflow-hidden"
          >
            {templates.map((tpl, i) => (
              <motion.button
                key={tpl.id}
                initial={{ opacity: 0, x: -4 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.04 }}
                onClick={() => {
                  onChange(tpl.id);
                  setOpen(false);
                }}
                className={cn(
                  "w-full flex items-center justify-between px-5 py-3.5 text-left transition-all duration-100 group",
                  "hover:bg-accent/40",
                  tpl.id === selectedId && "bg-primary/8"
                )}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={cn(
                      "w-7 h-7 rounded-lg flex items-center justify-center transition-colors",
                      tpl.id === selectedId
                        ? "bg-primary/20"
                        : "bg-secondary group-hover:bg-primary/10"
                    )}
                  >
                    <Cpu className="w-3.5 h-3.5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">{tpl.name}</p>
                    <p className="text-xs text-muted-foreground font-mono">{tpl.model}</p>
                  </div>
                </div>
                {tpl.id === selectedId && (
                  <CheckCircle2 className="w-4 h-4 text-primary" />
                )}
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ── 配置详情卡片 ─────────────────────────────────────────────────────────────

function ConfigCard({ template }: { template: Template }) {
  return (
    <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-sm">
      {/* Header bar */}
      <div className="flex items-center justify-between px-5 py-3.5 border-b border-border bg-secondary/40">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-foreground">{template.name}</span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium bg-secondary text-muted-foreground border border-border">
            <Tag className="w-2.5 h-2.5" />
            {template.model}
          </span>
        </div>
        <ActiveBadge />
      </div>

      {/* Fields */}
      <div className="divide-y divide-border">
        <ConfigRow
          icon={<Link2 className="w-3.5 h-3.5 text-muted-foreground" />}
          label="接口地址"
          value={template.baseURL}
          mono
        />
        <ConfigRow
          icon={<KeyRound className="w-3.5 h-3.5 text-muted-foreground" />}
          label="API 密钥"
          value={maskApiKey(template.apiKey)}
          mono
        />
      </div>
    </div>
  );
}

function ConfigRow({
  icon,
  label,
  value,
  mono,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="flex items-center px-5 py-3 gap-4">
      <div className="flex items-center gap-2 w-[80px] shrink-0">
        {icon}
        <span className="text-xs text-muted-foreground">{label}</span>
      </div>
      <span
        className={cn(
          "text-sm text-foreground/90 truncate",
          mono && "font-mono text-xs"
        )}
      >
        {value}
      </span>
    </div>
  );
}

function ActiveBadge() {
  return (
    <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-success/10 border border-success/25">
      <motion.div
        className="w-1.5 h-1.5 rounded-full bg-success"
        animate={{ opacity: [1, 0.4, 1] }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
      />
      <span className="text-[11px] font-medium text-success">生效中</span>
    </div>
  );
}

// ── 空状态 ───────────────────────────────────────────────────────────────────

function EmptyState({ onCreateTemplate }: { onCreateTemplate: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
      className="flex flex-col items-center gap-5 py-12 px-8 rounded-2xl border border-dashed border-border bg-card/60"
    >
      <div className="w-14 h-14 rounded-2xl bg-secondary flex items-center justify-center">
        <Globe className="w-6 h-6 text-muted-foreground" />
      </div>
      <div className="text-center space-y-1.5">
        <p className="text-sm font-semibold text-foreground">尚无配置模板</p>
        <p className="text-sm text-muted-foreground leading-relaxed">
          请先创建一个模板，然后将其设为全局配置。
        </p>
      </div>
      <button
        onClick={onCreateTemplate}
        className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-all duration-150 active:scale-95"
      >
        <Plus className="w-4 h-4" />
        创建模板
      </button>
    </motion.div>
  );
}
