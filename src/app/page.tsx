"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { GlobalPage } from "@/components/app/global-page";
import { ProjectsPage } from "@/components/app/projects-page";
import { TemplatesPage } from "@/components/app/templates-page";
import { Sidebar } from "@/components/app/sidebar";
import type { Template, ProjectOverride } from "@/components/app/types";
import { invoke } from "@tauri-apps/api/core";

export type Page = "global" | "projects" | "templates";

interface AppData {
  templates: Template[];
  projects: ProjectOverride[];
  globalTemplateId: string;
}

export default function App() {
  const [activePage, setActivePage] = useState<Page>("global");
  const [templates, setTemplates] = useState<Template[]>([]);
  const [projects, setProjects] = useState<ProjectOverride[]>([]);
  const [globalTemplateId, setGlobalTemplateId] = useState<string>("");
  const [isDark, setIsDark] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  const applyGlobalConfig = async (templateId: string) => {
    setGlobalTemplateId(templateId);
    const template = templates.find((t) => t.id === templateId);
    if (template) {
      try {
        await invoke("apply_config", {
          authToken: template.apiKey,
          baseUrl: template.baseURL,
          model: template.model,
          scope: "global",
          projectPath: null,
        });
        console.log("Global config applied");
      } catch (err) {
        console.error("Failed to apply global config:", err);
      }
    }
  };

  const applyProjectConfig = async (
    projectId: string,
    path: string,
    templateId: string,
  ) => {
    const template = templates.find((t) => t.id === templateId);
    if (template) {
      try {
        await invoke("apply_config", {
          authToken: template.apiKey,
          baseUrl: template.baseURL,
          model: template.model,
          scope: "project",
          projectPath: path,
        });
        console.log(`Project config applied for ${path}`);
      } catch (err) {
        console.error("Failed to apply project config:", err);
      }
    }
  };

  const handleProjectsChange = (newProjects: ProjectOverride[]) => {
    // Check if any project template changed or a new project was added
    for (const proj of newProjects) {
      const oldProj = projects.find((p) => p.id === proj.id);
      if (!oldProj || oldProj.templateId !== proj.templateId) {
        applyProjectConfig(proj.id, proj.path, proj.templateId);
      }
    }
    setProjects(newProjects);
  };

  // Load data on mount
  useEffect(() => {
    async function loadData() {
      try {
        const dataStr = await invoke<string>("load_profiles");
        if (dataStr && dataStr !== "[]") {
          const data = JSON.parse(dataStr) as AppData;
          if (data.templates) setTemplates(data.templates);
          if (data.projects) setProjects(data.projects);
          if (data.globalTemplateId) setGlobalTemplateId(data.globalTemplateId);
        }
      } catch (err) {
        console.error("Failed to load profiles:", err);
      } finally {
        setIsLoaded(true);
      }
    }
    loadData();
  }, []);

  // Save data whenever it changes
  useEffect(() => {
    if (!isLoaded) return;
    const data: AppData = { templates, projects, globalTemplateId };
    invoke("save_profiles", { profiles: JSON.stringify(data) }).catch((err) => {
      console.error("Failed to save profiles:", err);
    });
  }, [templates, projects, globalTemplateId, isLoaded]);

  // Sync dark class to <html>
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [isDark]);

  if (!isLoaded) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-background text-foreground">
        Loading...
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex h-screen w-screen overflow-hidden bg-background text-foreground select-none",
        isDark && "dark",
      )}
    >
      {/* Sidebar */}
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
        isDark={isDark}
        onToggleTheme={() => setIsDark((d) => !d)}
      />

      {/* Main content */}
      <main className="flex-1 overflow-hidden relative">
        <AnimatePresence mode="wait">
          {activePage === "global" && (
            <PageWrapper key="global">
              <GlobalPage
                templates={templates}
                globalTemplateId={globalTemplateId}
                onGlobalChange={applyGlobalConfig}
                onNavigateToTemplates={() => setActivePage("templates")}
              />
            </PageWrapper>
          )}
          {activePage === "projects" && (
            <PageWrapper key="projects">
              <ProjectsPage
                projects={projects}
                templates={templates}
                onProjectsChange={handleProjectsChange}
              />
            </PageWrapper>
          )}
          {activePage === "templates" && (
            <PageWrapper key="templates">
              <TemplatesPage
                templates={templates}
                onTemplatesChange={setTemplates}
              />
            </PageWrapper>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

function PageWrapper({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      className="h-full w-full overflow-y-auto"
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.18, ease: [0.25, 0.46, 0.45, 0.94] }}
    >
      {children}
    </motion.div>
  );
}
