"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Library,
  Plus,
  Pencil,
  Trash2,
  KeyRound,
  Link2,
  Cpu,
  Tag,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { Template } from "./types";
import { TemplateModal } from "./template-modal";
import { maskApiKey } from "./utils";

interface TemplatesPageProps {
  templates: Template[];
  onTemplatesChange: (templates: Template[]) => void;
}

export function TemplatesPage({ templates, onTemplatesChange }: TemplatesPageProps) {
  const [editingTemplate, setEditingTemplate] = useState<Template | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);

  function handleCreate(data: Omit<Template, "id">) {
    const newTemplate: Template = { ...data, id: `t${Date.now()}` };
    onTemplatesChange([...templates, newTemplate]);
    setShowCreateModal(false);
  }

  function handleEdit(data: Omit<Template, "id">) {
    if (!editingTemplate) return;
    onTemplatesChange(
      templates.map((t) =>
        t.id === editingTemplate.id ? { ...data, id: t.id } : t
      )
    );
    setEditingTemplate(null);
  }

  function handleDelete(id: string) {
    onTemplatesChange(templates.filter((t) => t.id !== id));
  }

  return (
    <div className="h-full overflow-y-auto">
      <div className="max-w-[900px] mx-auto px-8 py-12">
        {/* Header */}
        <div className="flex items-start justify-between mb-8">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 mb-1">
              <Library className="w-4 h-4 text-primary" />
              <span className="text-xs font-medium text-primary uppercase tracking-widest">
                配置模板
              </span>
            </div>
            <h1 className="text-xl font-semibold text-foreground">可复用配置模板</h1>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-[420px]">
              在此创建和管理 API 配置模板，可应用于全局或单个项目。
            </p>
          </div>

          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-all duration-150 active:scale-95 shrink-0 mt-1"
          >
            <Plus className="w-4 h-4" />
            新建模板
          </button>
        </div>

        {/* Card Grid */}
        {templates.length === 0 ? (
          <EmptyTemplatesState onCreate={() => setShowCreateModal(true)} />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            <AnimatePresence initial={false}>
              {templates.map((tpl, i) => (
                <motion.div
                  key={tpl.id}
                  initial={{ opacity: 0, y: 12, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.96 }}
                  transition={{ duration: 0.2, delay: i * 0.06 }}
                >
                  <TemplateCard
                    template={tpl}
                    onEdit={() => setEditingTemplate(tpl)}
                    onDelete={() => handleDelete(tpl.id)}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Modals */}
      <AnimatePresence>
        {showCreateModal && (
          <TemplateModal
            mode="create"
            onSubmit={handleCreate}
            onClose={() => setShowCreateModal(false)}
          />
        )}
        {editingTemplate && (
          <TemplateModal
            mode="edit"
            initialData={editingTemplate}
            onSubmit={handleEdit}
            onClose={() => setEditingTemplate(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

// ── 模板卡片 ──────────────────────────────────────────────────────────────────

function TemplateCard({
  template,
  onEdit,
  onDelete,
}: {
  template: Template;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <motion.div
      whileHover={{ y: -2, scale: 1.01 }}
      transition={{ duration: 0.15 }}
      className="group relative rounded-2xl border border-border bg-card p-5 flex flex-col gap-4 hover:border-primary/30 hover:shadow-md hover:shadow-primary/5 transition-colors duration-150"
    >
      {/* Hover actions */}
      <div className="absolute top-3.5 right-3.5 flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-150">
        <button
          onClick={onEdit}
          className="w-7 h-7 rounded-lg bg-secondary hover:bg-primary/15 hover:text-primary flex items-center justify-center text-muted-foreground transition-all duration-100"
          title="编辑模板"
        >
          <Pencil className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={onDelete}
          className="w-7 h-7 rounded-lg bg-secondary hover:bg-destructive/15 hover:text-destructive flex items-center justify-center text-muted-foreground transition-all duration-100"
          title="删除模板"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Name + Model */}
      <div className="flex items-start gap-3 pr-16">
        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
          <Cpu className="w-5 h-5 text-primary" />
        </div>
        <div className="min-w-0">
          <p className="text-base font-semibold text-foreground truncate">{template.name}</p>
          <div className="flex items-center gap-1 mt-1">
            <Tag className="w-3 h-3 text-muted-foreground" />
            <span className="text-xs text-muted-foreground font-mono truncate">
              {template.model}
            </span>
          </div>
        </div>
      </div>

      {/* Divider */}
      <div className="h-px bg-border" />

      {/* Fields */}
      <div className="space-y-2.5">
        <CardField
          icon={<Link2 className="w-3 h-3 text-muted-foreground" />}
          label="接口地址"
          value={template.baseURL}
        />
        <CardField
          icon={<KeyRound className="w-3 h-3 text-muted-foreground" />}
          label="API 密钥"
          value={maskApiKey(template.apiKey)}
          mono
        />
      </div>
    </motion.div>
  );
}

function CardField({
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
    <div className="flex items-center gap-2">
      {icon}
      <span className="text-[11px] text-muted-foreground w-[52px] shrink-0">{label}</span>
      <span
        className={cn(
          "text-xs text-foreground/80 truncate",
          mono && "font-mono"
        )}
      >
        {value}
      </span>
    </div>
  );
}

// ── 空状态 ────────────────────────────────────────────────────────────────────

function EmptyTemplatesState({ onCreate }: { onCreate: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="flex flex-col items-center gap-5 py-16 px-8 rounded-2xl border border-dashed border-border bg-card/60"
    >
      <div className="w-14 h-14 rounded-2xl bg-secondary flex items-center justify-center">
        <Library className="w-6 h-6 text-muted-foreground" />
      </div>
      <div className="text-center space-y-1.5">
        <p className="text-sm font-semibold text-foreground">暂无配置模板</p>
        <p className="text-sm text-muted-foreground leading-relaxed">
          模板用于存储 API 密钥、模型和接口地址，便于复用与切换。
        </p>
      </div>
      <button
        onClick={onCreate}
        className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-all duration-150 active:scale-95"
      >
        <Plus className="w-4 h-4" />
        创建第一个模板
      </button>
    </motion.div>
  );
}
