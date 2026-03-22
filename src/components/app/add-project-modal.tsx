"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, FolderOpen, ChevronRight, ChevronLeft, Layers, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Template } from "./types";
import { open } from "@tauri-apps/plugin-dialog";

const COMMON_PATHS = [
  "~/workspace/my-app",
  "~/projects/backend",
  "~/dev/frontend",
  "~/code/api-server",
];

interface AddProjectModalProps {
  templates: Template[];
  onAdd: (path: string, templateId: string) => void;
  onClose: () => void;
}

export function AddProjectModal({ templates, onAdd, onClose }: AddProjectModalProps) {
  const [step, setStep] = useState<1 | 2>(1);
  const [path, setPath] = useState("");
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(
    templates[0]?.id ?? ""
  );
  const [pathError, setPathError] = useState("");

  function handleNextStep() {
    if (!path.trim()) {
      setPathError("请输入项目路径");
      return;
    }
    setPathError("");
    setStep(2);
  }

  function handleSubmit() {
    if (!selectedTemplateId) return;
    onAdd(path.trim(), selectedTemplateId);
    onClose();
  }

  return (
    <>
      {/* Backdrop */}
      <motion.div
        className="fixed inset-0 z-40 bg-black/50 dark:bg-black/65 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      />

      {/* Modal */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-6 pointer-events-none">
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 16 }}
          transition={{ duration: 0.22, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="w-full max-w-[440px] rounded-2xl border border-border bg-card shadow-2xl shadow-black/25 dark:shadow-black/50 overflow-hidden pointer-events-auto"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-border">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center">
                <FolderOpen className="w-4 h-4 text-primary" />
              </div>
              <h2 className="text-sm font-semibold text-foreground">添加项目覆盖</h2>
            </div>
            <button
              onClick={onClose}
              className="w-7 h-7 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary transition-all duration-100"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Step indicator */}
          <div className="flex items-center px-6 py-3 gap-3 border-b border-border bg-secondary/20">
            <StepDot active={step === 1} done={step === 2} label="1" />
            <div className="flex-1 h-px bg-border" />
            <StepDot active={step === 2} done={false} label="2" />
            <div className="ml-2 text-xs text-muted-foreground shrink-0">
              {step === 1 ? "选择项目路径" : "选择配置模板"}
            </div>
          </div>

          {/* Step content */}
          <div className="px-6 py-5">
            <AnimatePresence mode="wait">
              {step === 1 ? (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.18 }}
                  className="space-y-4"
                >
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-muted-foreground">
                      项目路径 <span className="text-primary/70">*</span>
                    </label>
                    <input
                      type="text"
                      placeholder="~/workspace/my-project"
                      value={path}
                      onChange={(e) => {
                        setPath(e.target.value);
                        setPathError("");
                      }}
                      onKeyDown={(e) => e.key === "Enter" && handleNextStep()}
                      className={cn(
                        "w-full px-3.5 py-2.5 rounded-xl border text-sm font-mono bg-input text-foreground placeholder:text-muted-foreground/50",
                        "focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary/60",
                        "transition-all duration-150",
                        pathError ? "border-destructive" : "border-border"
                      )}
                      autoFocus
                    />
                    {pathError && (
                      <p className="text-xs text-destructive">{pathError}</p>
                    )}
                  </div>

                  {/* Common paths */}
                  <div className="space-y-1.5">
                    <p className="text-xs text-muted-foreground">常用路径：</p>
                    <div className="grid grid-cols-2 gap-1.5">
                      {COMMON_PATHS.map((p) => (
                        <button
                          key={p}
                          type="button"
                          onClick={() => setPath(p)}
                          className={cn(
                            "px-3 py-2 rounded-lg text-left text-xs font-mono text-muted-foreground border border-border",
                            "hover:border-primary/40 hover:text-foreground hover:bg-accent/20 transition-all duration-100 truncate",
                            path === p && "border-primary/60 bg-primary/10 text-primary"
                          )}
                        >
                          {p}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-2.5 pt-1">
                    <button
                      onClick={onClose}
                      className="flex-1 px-4 py-2.5 rounded-xl border border-border text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary transition-all"
                    >
                      取消
                    </button>
                    <button
                      onClick={handleNextStep}
                      className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-all active:scale-[0.98]"
                    >
                      下一步
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 12 }}
                  transition={{ duration: 0.18 }}
                  className="space-y-4"
                >
                  <div className="space-y-1.5">
                    <p className="text-xs font-medium text-muted-foreground">
                      为{" "}
                      <span className="text-foreground font-mono">{path}</span>{" "}
                      选择配置模板
                    </p>
                    <div className="space-y-1.5 max-h-[240px] overflow-y-auto">
                      {templates.map((tpl) => (
                        <button
                          key={tpl.id}
                          onClick={() => setSelectedTemplateId(tpl.id)}
                          className={cn(
                            "w-full flex items-center justify-between px-4 py-3 rounded-xl border text-left transition-all duration-100",
                            selectedTemplateId === tpl.id
                              ? "border-primary/60 bg-primary/10"
                              : "border-border hover:border-primary/30 hover:bg-accent/20"
                          )}
                        >
                          <div className="flex items-center gap-3">
                            <div
                              className={cn(
                                "w-7 h-7 rounded-lg flex items-center justify-center transition-colors",
                                selectedTemplateId === tpl.id
                                  ? "bg-primary/20"
                                  : "bg-secondary"
                              )}
                            >
                              <Layers className="w-3.5 h-3.5 text-primary" />
                            </div>
                            <div>
                              <p className="text-sm font-medium text-foreground">
                                {tpl.name}
                              </p>
                              <p className="text-xs text-muted-foreground font-mono">
                                {tpl.model}
                              </p>
                            </div>
                          </div>
                          {selectedTemplateId === tpl.id && (
                            <Check className="w-4 h-4 text-primary" />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-2.5 pt-1">
                    <button
                      onClick={() => setStep(1)}
                      className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-border text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary transition-all"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      上一步
                    </button>
                    <button
                      onClick={handleSubmit}
                      disabled={!selectedTemplateId}
                      className="flex-1 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-all active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      确认添加
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </>
  );
}

function StepDot({
  active,
  done,
  label,
}: {
  active: boolean;
  done: boolean;
  label: string;
}) {
  return (
    <div
      className={cn(
        "w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold transition-all shrink-0",
        active
          ? "bg-primary text-primary-foreground"
          : done
          ? "bg-success text-success-foreground"
          : "bg-secondary text-muted-foreground"
      )}
    >
      {done ? <Check className="w-3 h-3" /> : label}
    </div>
  );
}
