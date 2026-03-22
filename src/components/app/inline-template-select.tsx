"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, Check, Cpu } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Template } from "./types";

interface InlineTemplateSelectProps {
  templates: Template[];
  selectedId: string;
  onChange: (id: string) => void;
}

export function InlineTemplateSelect({
  templates,
  selectedId,
  onChange,
}: InlineTemplateSelectProps) {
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
          "flex items-center gap-2 px-3 py-1.5 rounded-lg border text-sm transition-all duration-100",
          "hover:border-primary/40 hover:bg-accent/25",
          open
            ? "border-primary/50 bg-accent/25 text-foreground"
            : "border-border text-muted-foreground"
        )}
      >
        <Cpu className="w-3.5 h-3.5 text-primary shrink-0" />
        <span className="truncate max-w-[120px] text-foreground">
          {selected?.name ?? "请选择"}
        </span>
        <motion.div animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.12 }}>
          <ChevronDown className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
        </motion.div>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -4, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.97 }}
            transition={{ duration: 0.13 }}
            className="absolute top-full left-0 mt-1.5 z-50 w-[180px] rounded-xl border border-border bg-popover shadow-xl shadow-black/15 dark:shadow-black/30 overflow-hidden"
          >
            {templates.map((tpl) => (
              <button
                key={tpl.id}
                onClick={() => {
                  onChange(tpl.id);
                  setOpen(false);
                }}
                className={cn(
                  "w-full flex items-center justify-between px-3.5 py-2.5 text-left text-sm transition-colors duration-100",
                  "hover:bg-accent/35",
                  tpl.id === selectedId && "bg-primary/8"
                )}
              >
                <div>
                  <p className="text-sm font-medium text-foreground">{tpl.name}</p>
                  <p className="text-[11px] text-muted-foreground font-mono">{tpl.model}</p>
                </div>
                {tpl.id === selectedId && (
                  <Check className="w-3.5 h-3.5 text-primary shrink-0" />
                )}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
