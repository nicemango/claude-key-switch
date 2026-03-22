"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { X, Eye, EyeOff, Copy, Check, Cpu } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Template } from "./types";

const POPULAR_MODELS = [
  "claude-opus-4-5",
  "claude-sonnet-4-5",
  "claude-haiku-3-5",
  "gpt-4o",
  "gpt-4o-mini",
  "gpt-4-turbo",
  "gemini-2.0-flash",
  "deepseek-chat",
];

interface TemplateModalProps {
  mode: "create" | "edit";
  initialData?: Template;
  onSubmit: (data: Omit<Template, "id">) => void;
  onClose: () => void;
}

export function TemplateModal({ mode, initialData, onSubmit, onClose }: TemplateModalProps) {
  const [name, setName] = useState(initialData?.name ?? "");
  const [model, setModel] = useState(initialData?.model ?? "");
  const [baseURL, setBaseURL] = useState(initialData?.baseURL ?? "");
  const [apiKey, setApiKey] = useState(initialData?.apiKey ?? "");
  const [showApiKey, setShowApiKey] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showModelDropdown, setShowModelDropdown] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  function validate() {
    const e: Record<string, string> = {};
    if (!name.trim()) e.name = "请输入模板名称";
    if (!model.trim()) e.model = "请输入模型名称";
    if (!baseURL.trim()) e.baseURL = "请输入接口地址";
    if (!apiKey.trim()) e.apiKey = "请输入 API 密钥";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      name: name.trim(),
      model: model.trim(),
      baseURL: baseURL.trim(),
      apiKey: apiKey.trim(),
    });
  }

  function handleCopyApiKey() {
    navigator.clipboard.writeText(apiKey).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  }

  const filteredModels = POPULAR_MODELS.filter((m) =>
    m.toLowerCase().includes(model.toLowerCase())
  ).slice(0, 6);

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
          className="w-full max-w-[460px] rounded-2xl border border-border bg-card shadow-2xl shadow-black/25 dark:shadow-black/50 overflow-hidden pointer-events-auto"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-border">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center">
                <Cpu className="w-4 h-4 text-primary" />
              </div>
              <h2 className="text-sm font-semibold text-foreground">
                {mode === "create" ? "新建模板" : "编辑模板"}
              </h2>
            </div>
            <button
              onClick={onClose}
              className="w-7 h-7 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary transition-all duration-100"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
            {/* Name */}
            <FormField label="模板名称" error={errors.name} required>
              <Input
                placeholder="例如：个人、工作、代理"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setErrors((p) => ({ ...p, name: "" }));
                }}
                hasError={!!errors.name}
              />
            </FormField>

            {/* Model */}
            <FormField label="模型" error={errors.model} required>
              <div className="relative">
                <Input
                  placeholder="例如：claude-opus-4-5"
                  value={model}
                  onChange={(e) => {
                    setModel(e.target.value);
                    setErrors((p) => ({ ...p, model: "" }));
                  }}
                  onFocus={() => setShowModelDropdown(true)}
                  onBlur={() => setTimeout(() => setShowModelDropdown(false), 150)}
                  hasError={!!errors.model}
                  mono
                />
                {showModelDropdown && filteredModels.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="absolute top-full left-0 right-0 mt-1.5 z-50 rounded-xl border border-border bg-popover shadow-xl shadow-black/20 dark:shadow-black/30 overflow-hidden"
                  >
                    {filteredModels.map((m) => (
                      <button
                        key={m}
                        type="button"
                        className="w-full flex items-center px-3.5 py-2.5 text-left text-sm text-foreground hover:bg-accent/40 transition-colors font-mono"
                        onMouseDown={() => {
                          setModel(m);
                          setErrors((p) => ({ ...p, model: "" }));
                        }}
                      >
                        {m}
                      </button>
                    ))}
                  </motion.div>
                )}
              </div>
            </FormField>

            {/* Base URL */}
            <FormField label="接口地址 (Base URL)" error={errors.baseURL} required>
              <Input
                placeholder="https://api.anthropic.com"
                value={baseURL}
                onChange={(e) => {
                  setBaseURL(e.target.value);
                  setErrors((p) => ({ ...p, baseURL: "" }));
                }}
                hasError={!!errors.baseURL}
                mono
              />
            </FormField>

            {/* API Key */}
            <FormField label="API 密钥" error={errors.apiKey} required>
              <div className="relative">
                <input
                  type={showApiKey ? "text" : "password"}
                  placeholder="sk-..."
                  value={apiKey}
                  onChange={(e) => {
                    setApiKey(e.target.value);
                    setErrors((p) => ({ ...p, apiKey: "" }));
                  }}
                  className={cn(
                    "w-full px-3.5 py-2.5 pr-20 rounded-xl border text-sm font-mono bg-input text-foreground placeholder:text-muted-foreground/50",
                    "focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary/60",
                    "transition-all duration-150",
                    errors.apiKey
                      ? "border-destructive"
                      : "border-border hover:border-border/70"
                  )}
                />
                <div className="absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center gap-0.5">
                  {apiKey && (
                    <button
                      type="button"
                      onClick={handleCopyApiKey}
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary transition-all duration-100"
                      title="复制密钥"
                    >
                      {copied ? (
                        <Check className="w-3.5 h-3.5 text-success" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setShowApiKey((s) => !s)}
                    className="w-7 h-7 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary transition-all duration-100"
                    title={showApiKey ? "隐藏密钥" : "显示密钥"}
                  >
                    {showApiKey ? (
                      <EyeOff className="w-3.5 h-3.5" />
                    ) : (
                      <Eye className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>
            </FormField>

            {/* Actions */}
            <div className="flex items-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 px-4 py-2.5 rounded-xl border border-border text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary transition-all duration-150"
              >
                取消
              </button>
              <button
                type="submit"
                className="flex-1 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-all duration-150 active:scale-[0.98]"
              >
                {mode === "create" ? "创建模板" : "保存修改"}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </>
  );
}

// ── 表单字段组件 ──────────────────────────────────────────────────────────────

function FormField({
  label,
  error,
  required,
  children,
}: {
  label: string;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
        {label}
        {required && <span className="text-primary/70">*</span>}
      </label>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}

function Input({
  placeholder,
  value,
  onChange,
  onFocus,
  onBlur,
  hasError,
  mono,
}: {
  placeholder?: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onFocus?: () => void;
  onBlur?: () => void;
  hasError?: boolean;
  mono?: boolean;
}) {
  return (
    <input
      type="text"
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      onFocus={onFocus}
      onBlur={onBlur}
      className={cn(
        "w-full px-3.5 py-2.5 rounded-xl border text-sm bg-input text-foreground placeholder:text-muted-foreground/50",
        "focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary/60",
        "transition-all duration-150",
        mono && "font-mono",
        hasError ? "border-destructive" : "border-border hover:border-border/70"
      )}
    />
  );
}
