"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FolderOpen,
  Plus,
  Trash2,
  ArrowUpRight,
  FolderInput,
  AlertCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { Template, ProjectOverride } from "./types";
import { AddProjectModal } from "./add-project-modal";
import { InlineTemplateSelect } from "./inline-template-select";

interface ProjectsPageProps {
  projects: ProjectOverride[];
  templates: Template[];
  onProjectsChange: (projects: ProjectOverride[]) => void;
}

export function ProjectsPage({ projects, templates, onProjectsChange }: ProjectsPageProps) {
  const [showModal, setShowModal] = useState(false);

  function handleAdd(path: string, templateId: string) {
    const newProject: ProjectOverride = {
      id: `p${Date.now()}`,
      path,
      templateId,
    };
    onProjectsChange([...projects, newProject]);
  }

  function handleRemove(id: string) {
    onProjectsChange(projects.filter((p) => p.id !== id));
  }

  function handleChangeTemplate(projectId: string, templateId: string) {
    onProjectsChange(
      projects.map((p) => (p.id === projectId ? { ...p, templateId } : p))
    );
  }

  return (
    <div className="h-full overflow-y-auto">
      <div className="max-w-[760px] mx-auto px-8 py-12">
        {/* Header */}
        <div className="flex items-start justify-between mb-8">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 mb-1">
              <FolderOpen className="w-4 h-4 text-primary" />
              <span className="text-xs font-medium text-primary uppercase tracking-widest">
                项目覆盖
              </span>
            </div>
            <h1 className="text-xl font-semibold text-foreground">项目独立配置</h1>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-[420px]">
              为特定项目指定独立的配置模板，覆盖全局配置。
            </p>
            {/* Priority note */}
            <div className="flex items-center gap-1.5 mt-2">
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary/10 border border-primary/20">
                <ArrowUpRight className="w-3 h-3 text-primary" />
                <span className="text-[11px] font-medium text-primary">
                  优先级：项目 &gt; 全局
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-all duration-150 active:scale-95 shrink-0 mt-1"
          >
            <Plus className="w-4 h-4" />
            添加项目
          </button>
        </div>

        {/* Content */}
        {templates.length === 0 ? (
          <NoTemplatesWarning />
        ) : projects.length === 0 ? (
          <EmptyProjectState onAdd={() => setShowModal(true)} />
        ) : (
          <ProjectList
            projects={projects}
            templates={templates}
            onRemove={handleRemove}
            onChangeTemplate={handleChangeTemplate}
          />
        )}
      </div>

      {/* Add project modal */}
      <AnimatePresence>
        {showModal && (
          <AddProjectModal
            templates={templates}
            onAdd={handleAdd}
            onClose={() => setShowModal(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

// ── 项目列表 ─────────────────────────────────────────────────────────────────

function ProjectList({
  projects,
  templates,
  onRemove,
  onChangeTemplate,
}: {
  projects: ProjectOverride[];
  templates: Template[];
  onRemove: (id: string) => void;
  onChangeTemplate: (projectId: string, templateId: string) => void;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card overflow-hidden shadow-sm">
      {/* Table header */}
      <div className="grid grid-cols-[1fr_200px_52px] px-5 py-2.5 border-b border-border bg-secondary/30">
        <span className="text-xs font-medium text-muted-foreground">项目路径</span>
        <span className="text-xs font-medium text-muted-foreground">使用模板</span>
        <span className="sr-only">操作</span>
      </div>

      {/* Rows */}
      <div className="divide-y divide-border">
        <AnimatePresence initial={false}>
          {projects.map((project, i) => {
            return (
              <motion.div
                key={project.id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8, height: 0 }}
                transition={{ duration: 0.18, delay: i * 0.04 }}
                className="grid grid-cols-[1fr_200px_52px] items-center px-5 py-3.5 group hover:bg-secondary/20 transition-colors duration-100"
              >
                {/* Path */}
                <div className="flex items-center gap-2.5 min-w-0">
                  <FolderOpen className="w-4 h-4 text-muted-foreground shrink-0" />
                  <span className="text-sm text-foreground font-mono truncate">
                    {project.path}
                  </span>
                </div>

                {/* Template selector */}
                <InlineTemplateSelect
                  templates={templates}
                  selectedId={project.templateId}
                  onChange={(tid) => onChangeTemplate(project.id, tid)}
                />

                {/* Remove */}
                <div className="flex justify-end">
                  <button
                    onClick={() => onRemove(project.id)}
                    className={cn(
                      "w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-150",
                      "text-muted-foreground hover:text-destructive hover:bg-destructive/10",
                      "opacity-0 group-hover:opacity-100"
                    )}
                    title="移除覆盖"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Footer count */}
      <div className="px-5 py-2.5 border-t border-border bg-secondary/10">
        <p className="text-xs text-muted-foreground">
          共 {projects.length} 个项目覆盖
        </p>
      </div>
    </div>
  );
}

// ── 空状态 ───────────────────────────────────────────────────────────────────

function EmptyProjectState({ onAdd }: { onAdd: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="flex flex-col items-center gap-5 py-16 px-8 rounded-2xl border border-dashed border-border bg-card/60"
    >
      <div className="w-14 h-14 rounded-2xl bg-secondary flex items-center justify-center">
        <FolderInput className="w-6 h-6 text-muted-foreground" />
      </div>
      <div className="text-center space-y-1.5">
        <p className="text-sm font-semibold text-foreground">暂无项目覆盖</p>
        <p className="text-sm text-muted-foreground leading-relaxed">
          所有项目将使用全局配置，你可以为指定项目设置独立配置。
        </p>
      </div>
      <button
        onClick={onAdd}
        className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-all duration-150 active:scale-95"
      >
        <Plus className="w-4 h-4" />
        添加第一个项目
      </button>
    </motion.div>
  );
}

function NoTemplatesWarning() {
  return (
    <div className="flex items-start gap-3 p-4 rounded-xl bg-destructive/8 border border-destructive/20">
      <AlertCircle className="w-4 h-4 text-destructive mt-0.5 shrink-0" />
      <p className="text-sm text-destructive/90 leading-relaxed">
        尚无可用模板。请先在「配置模板」页面创建模板，再添加项目覆盖。
      </p>
    </div>
  );
}
