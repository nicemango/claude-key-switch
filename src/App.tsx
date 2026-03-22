import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import { open } from "@tauri-apps/plugin-shell";
import { open as openDialog } from "@tauri-apps/plugin-dialog";

interface TemplateConfig {
  id: string;
  name: string;
  authToken: string;
  baseUrl: string;
  model: string;
  createdAt: number;
  updatedAt: number;
}

interface ProjectBinding {
  id: string;
  projectName: string;
  projectPath: string;
  templateId: string | null;
  appliedAt?: number;
}

interface AppStore {
  version: 2;
  templates: TemplateConfig[];
  globalBinding: {
    templateId: string | null;
    appliedAt?: number;
  };
  projectBindings: ProjectBinding[];
}

interface LegacyProfile {
  id: string;
  name: string;
  authToken: string;
  baseUrl: string;
  model: string;
  isActive: boolean;
  createdAt: number;
  scope?: "global" | "project";
  projectPath?: string;
}

// SVG Icons
const KeyIcon = () => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4" />
  </svg>
);

const PlusIcon = () => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);

const TrashIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="3,6 5,6 21,6" />
    <path d="M19,6v14a2,2,0,0,1-2,2H7a2,2,0,0,1-2-2V6m3,0V4a2,2,0,0,1,2-2h4a2,2,0,0,1,2,2v2" />
  </svg>
);

const CheckIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="20,6 9,17 4,12" />
  </svg>
);

const CopyIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
  </svg>
);

const EditIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
  </svg>
);

const SettingsIcon = () => (
  <svg
    width="18"
    height="18"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
  </svg>
);

// Mask token for display
function maskToken(token: string): string {
  if (token.length <= 12) return "***";
  const suffix = token.substring(token.length - 4);
  return `sk-ant-***${suffix}`;
}

function getProjectName(projectPath: string): string {
  const segments = projectPath.split(/[\\/]/).filter(Boolean);
  return segments[segments.length - 1] || projectPath;
}

function nowId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function normalizeStore(raw: string): AppStore {
  const defaultStore: AppStore = {
    version: 2,
    templates: [],
    globalBinding: { templateId: null },
    projectBindings: [],
  };

  if (!raw) return defaultStore;

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return defaultStore;
  }

  if (Array.isArray(parsed)) {
    const legacyProfiles = parsed as LegacyProfile[];
    const templates: TemplateConfig[] = legacyProfiles.map((p) => ({
      id: p.id || nowId("tpl"),
      name: p.name || "未命名模板",
      authToken: p.authToken || "",
      baseUrl: p.baseUrl || "https://api.anthropic.com",
      model: p.model || "",
      createdAt: p.createdAt || Date.now(),
      updatedAt: Date.now(),
    }));

    const globalActive = legacyProfiles.find(
      (p) => (p.scope || "global") === "global" && p.isActive,
    );

    const projectBindings: ProjectBinding[] = legacyProfiles
      .filter((p) => (p.scope || "global") === "project" && !!p.projectPath)
      .map((p) => ({
        id: nowId("prj"),
        projectName: getProjectName(p.projectPath as string),
        projectPath: p.projectPath as string,
        templateId: p.id || null,
        appliedAt: p.isActive ? Date.now() : undefined,
      }));

    return {
      version: 2,
      templates,
      globalBinding: {
        templateId: globalActive?.id || null,
        appliedAt: globalActive?.isActive ? Date.now() : undefined,
      },
      projectBindings,
    };
  }

  if (typeof parsed === "object" && parsed !== null) {
    const obj = parsed as Partial<AppStore>;
    const templates = Array.isArray(obj.templates)
      ? obj.templates.map((t) => ({
          id: t.id || nowId("tpl"),
          name: t.name || "未命名模板",
          authToken: t.authToken || "",
          baseUrl: t.baseUrl || "https://api.anthropic.com",
          model: t.model || "",
          createdAt: t.createdAt || Date.now(),
          updatedAt: t.updatedAt || Date.now(),
        }))
      : [];

    const projectBindings = Array.isArray(obj.projectBindings)
      ? obj.projectBindings
          .filter((b) => !!b.projectPath)
          .map((b) => ({
            id: b.id || nowId("prj"),
            projectName: b.projectName || getProjectName(b.projectPath),
            projectPath: b.projectPath,
            templateId: b.templateId || null,
            appliedAt: b.appliedAt,
          }))
      : [];

    return {
      version: 2,
      templates,
      globalBinding: {
        templateId: obj.globalBinding?.templateId || null,
        appliedAt: obj.globalBinding?.appliedAt,
      },
      projectBindings,
    };
  }

  return defaultStore;
}

function App() {
  const [templates, setTemplates] = useState<TemplateConfig[]>([]);
  const [globalTemplateId, setGlobalTemplateId] = useState<string | null>(null);
  const [globalAppliedAt, setGlobalAppliedAt] = useState<number | undefined>(
    undefined,
  );
  const [projectBindings, setProjectBindings] = useState<ProjectBinding[]>([]);
  const [activeTab, setActiveTab] = useState<"global" | "project">("global");
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [editingTemplateId, setEditingTemplateId] = useState<string | null>(
    null,
  );
  const [showSettings, setShowSettings] = useState(false);
  const [templateForm, setTemplateForm] = useState({
    name: "",
    authToken: "",
    baseUrl: "https://api.anthropic.com",
    model: "",
  });
  const [copied, setCopied] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [switchResult, setSwitchResult] = useState<{
    success: boolean;
    message: string;
  } | null>(null);
  const [autostartEnabled, setAutostartEnabled] = useState(false);
  const [templateSearch, setTemplateSearch] = useState("");
  const [showTemplateLibrary, setShowTemplateLibrary] = useState(false);
  const [projectSearch, setProjectSearch] = useState("");
  const [projectStatusFilter, setProjectStatusFilter] = useState<
    "all" | "applied" | "unapplied"
  >("all");
  const [selectedProjectIds, setSelectedProjectIds] = useState<string[]>([]);
  const [batchTemplateId, setBatchTemplateId] = useState("");
  const [showDeleteTemplateModal, setShowDeleteTemplateModal] = useState(false);
  const [pendingDeleteTemplateId, setPendingDeleteTemplateId] = useState<
    string | null
  >(null);
  const [replacementTemplateId, setReplacementTemplateId] = useState("");

  useEffect(() => {
    loadStore();
    loadAutostartStatus();
  }, []);

  useEffect(() => {
    setSelectedProjectIds((prev) =>
      prev.filter((id) => projectBindings.some((binding) => binding.id === id)),
    );
  }, [projectBindings]);

  useEffect(() => {
    if (activeTab === "project") {
      setShowTemplateLibrary(false);
    }
  }, [activeTab]);

  const loadAutostartStatus = async () => {
    try {
      const enabled = await invoke<boolean>("get_autostart_enabled");
      setAutostartEnabled(enabled);
    } catch (e) {
      console.log("Failed to get autostart status:", e);
    }
  };

  const handleAutostartToggle = async () => {
    try {
      const newValue = !autostartEnabled;
      await invoke("set_autostart", { enabled: newValue });
      setAutostartEnabled(newValue);
    } catch (e) {
      console.error("Failed to toggle autostart:", e);
    }
  };

  const copyToken = (token: string, id: string) => {
    navigator.clipboard.writeText(token);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  const pickProjectDirectory = async () => {
    const selected = await openDialog({
      directory: true,
      multiple: false,
      title: "选择项目目录",
    });
    return (selected as string | null) || null;
  };

  const persistStore = async (
    nextTemplates: TemplateConfig[],
    nextGlobalTemplateId: string | null,
    nextGlobalAppliedAt: number | undefined,
    nextProjectBindings: ProjectBinding[],
  ) => {
    const payload: AppStore = {
      version: 2,
      templates: nextTemplates,
      globalBinding: {
        templateId: nextGlobalTemplateId,
        appliedAt: nextGlobalAppliedAt,
      },
      projectBindings: nextProjectBindings,
    };
    await invoke("save_profiles", { profiles: JSON.stringify(payload) });
  };

  const loadStore = async () => {
    try {
      const savedProfiles = await invoke<string>("load_profiles");
      const store = normalizeStore(savedProfiles);

      if (store.templates.length === 0) {
        const currentConfig = await invoke<{
          exists: boolean;
          config: {
            auth_token: string;
            base_url: string;
            model: string;
          } | null;
        }>("get_current_config");

        if (currentConfig.exists && currentConfig.config) {
          const initialTemplate: TemplateConfig = {
            id: nowId("tpl"),
            name: "当前配置",
            authToken: currentConfig.config.auth_token,
            baseUrl:
              currentConfig.config.base_url || "https://api.anthropic.com",
            model: currentConfig.config.model,
            createdAt: Date.now(),
            updatedAt: Date.now(),
          };
          const nextTemplates = [initialTemplate];
          const nextGlobalTemplateId = initialTemplate.id;
          const nextGlobalAppliedAt = Date.now();
          const nextProjectBindings: ProjectBinding[] = [];
          setTemplates(nextTemplates);
          setGlobalTemplateId(nextGlobalTemplateId);
          setGlobalAppliedAt(nextGlobalAppliedAt);
          setProjectBindings(nextProjectBindings);
          await persistStore(
            nextTemplates,
            nextGlobalTemplateId,
            nextGlobalAppliedAt,
            nextProjectBindings,
          );
          return;
        }
      }

      setTemplates(store.templates);
      setGlobalTemplateId(store.globalBinding.templateId);
      setGlobalAppliedAt(store.globalBinding.appliedAt);
      setProjectBindings(store.projectBindings);

      if (savedProfiles && !savedProfiles.includes('"version":2')) {
        await persistStore(
          store.templates,
          store.globalBinding.templateId,
          store.globalBinding.appliedAt,
          store.projectBindings,
        );
      }
    } catch (e) {
      try {
        const currentConfig = await invoke<{
          exists: boolean;
          config: {
            auth_token: string;
            base_url: string;
            model: string;
          } | null;
        }>("get_current_config");

        if (currentConfig.exists && currentConfig.config) {
          const initialTemplate: TemplateConfig = {
            id: nowId("tpl"),
            name: "当前配置",
            authToken: currentConfig.config.auth_token,
            baseUrl:
              currentConfig.config.base_url || "https://api.anthropic.com",
            model: currentConfig.config.model,
            createdAt: Date.now(),
            updatedAt: Date.now(),
          };
          const nextTemplates = [initialTemplate];
          const nextGlobalTemplateId = initialTemplate.id;
          const nextGlobalAppliedAt = Date.now();
          setTemplates(nextTemplates);
          setGlobalTemplateId(nextGlobalTemplateId);
          setGlobalAppliedAt(nextGlobalAppliedAt);
          setProjectBindings([]);
          await persistStore(
            nextTemplates,
            nextGlobalTemplateId,
            nextGlobalAppliedAt,
            [],
          );
        }
      } catch (innerError) {
        console.log("Load config failed:", innerError);
      }
      console.log("No saved profiles or error:", e);
    } finally {
      setLoading(false);
    }
  };

  const resetTemplateForm = () => {
    setTemplateForm({
      name: "",
      authToken: "",
      baseUrl: "https://api.anthropic.com",
      model: "",
    });
  };

  const openCreateTemplate = () => {
    setEditingTemplateId(null);
    resetTemplateForm();
    setShowTemplateModal(true);
  };

  const openEditTemplate = (template: TemplateConfig) => {
    setEditingTemplateId(template.id);
    setTemplateForm({
      name: template.name,
      authToken: template.authToken,
      baseUrl: template.baseUrl,
      model: template.model,
    });
    setShowTemplateModal(true);
  };

  const saveTemplate = async () => {
    if (
      !templateForm.name ||
      !templateForm.authToken ||
      !templateForm.baseUrl ||
      !templateForm.model
    ) {
      return;
    }

    let nextTemplates: TemplateConfig[];
    if (editingTemplateId) {
      nextTemplates = templates.map((t) =>
        t.id === editingTemplateId
          ? {
              ...t,
              name: templateForm.name,
              authToken: templateForm.authToken,
              baseUrl: templateForm.baseUrl,
              model: templateForm.model,
              updatedAt: Date.now(),
            }
          : t,
      );
    } else {
      nextTemplates = [
        ...templates,
        {
          id: nowId("tpl"),
          name: templateForm.name,
          authToken: templateForm.authToken,
          baseUrl: templateForm.baseUrl,
          model: templateForm.model,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        },
      ];
    }

    setTemplates(nextTemplates);
    await persistStore(
      nextTemplates,
      globalTemplateId,
      globalAppliedAt,
      projectBindings,
    );
    setShowTemplateModal(false);
    setEditingTemplateId(null);
    resetTemplateForm();
    setSwitchResult({ success: true, message: "模板已保存，尚未应用到目标" });
    setTimeout(() => setSwitchResult(null), 3000);
  };

  const deleteTemplate = async (templateId: string) => {
    const nextTemplates = templates.filter((t) => t.id !== templateId);
    setTemplates(nextTemplates);
    await persistStore(
      nextTemplates,
      globalTemplateId,
      globalAppliedAt,
      projectBindings,
    );
  };

  const getTemplateUsage = (templateId: string) => ({
    globalUsed: globalTemplateId === templateId,
    projectUsedCount: projectBindings.filter((b) => b.templateId === templateId)
      .length,
  });

  const closeDeleteTemplateModal = () => {
    setShowDeleteTemplateModal(false);
    setPendingDeleteTemplateId(null);
    setReplacementTemplateId("");
  };

  const requestDeleteTemplate = async (templateId: string) => {
    const usage = getTemplateUsage(templateId);
    if (!usage.globalUsed && usage.projectUsedCount === 0) {
      await deleteTemplate(templateId);
      return;
    }
    const replacementCandidates = templates.filter((t) => t.id !== templateId);
    setPendingDeleteTemplateId(templateId);
    setReplacementTemplateId(replacementCandidates[0]?.id || "");
    setShowDeleteTemplateModal(true);
  };

  const replaceAndDeleteTemplate = async () => {
    if (!pendingDeleteTemplateId || !replacementTemplateId) return;
    const targetExists = templates.some((t) => t.id === replacementTemplateId);
    if (!targetExists || replacementTemplateId === pendingDeleteTemplateId) return;

    const nextTemplates = templates.filter((t) => t.id !== pendingDeleteTemplateId);
    const nextGlobalTemplateId =
      globalTemplateId === pendingDeleteTemplateId
        ? replacementTemplateId
        : globalTemplateId;
    const nextProjectBindings = projectBindings.map((b) =>
      b.templateId === pendingDeleteTemplateId
        ? { ...b, templateId: replacementTemplateId }
        : b,
    );

    setTemplates(nextTemplates);
    setGlobalTemplateId(nextGlobalTemplateId);
    setProjectBindings(nextProjectBindings);
    await persistStore(
      nextTemplates,
      nextGlobalTemplateId,
      globalAppliedAt,
      nextProjectBindings,
    );
    closeDeleteTemplateModal();
    setSwitchResult({ success: true, message: "模板已替换引用并删除" });
    setTimeout(() => setSwitchResult(null), 3000);
  };

  const unbindAndDeleteTemplate = async () => {
    if (!pendingDeleteTemplateId) return;
    const nextTemplates = templates.filter((t) => t.id !== pendingDeleteTemplateId);
    const nextGlobalTemplateId =
      globalTemplateId === pendingDeleteTemplateId ? null : globalTemplateId;
    const nextGlobalAppliedAt =
      globalTemplateId === pendingDeleteTemplateId
        ? undefined
        : globalAppliedAt;
    const nextProjectBindings = projectBindings.map((b) =>
      b.templateId === pendingDeleteTemplateId ? { ...b, templateId: null } : b,
    );

    setTemplates(nextTemplates);
    setGlobalTemplateId(nextGlobalTemplateId);
    setGlobalAppliedAt(nextGlobalAppliedAt);
    setProjectBindings(nextProjectBindings);
    await persistStore(
      nextTemplates,
      nextGlobalTemplateId,
      nextGlobalAppliedAt,
      nextProjectBindings,
    );
    closeDeleteTemplateModal();
    setSwitchResult({ success: true, message: "模板已解除绑定并删除" });
    setTimeout(() => setSwitchResult(null), 3000);
  };

  const updateGlobalTemplate = async (templateId: string | null) => {
    setGlobalTemplateId(templateId);
    await persistStore(templates, templateId, globalAppliedAt, projectBindings);
  };

  const applyGlobalTemplate = async () => {
    if (!globalTemplateId) return;
    const template = templates.find((t) => t.id === globalTemplateId);
    if (!template) return;

    setApplying(true);
    try {
      await invoke("apply_config", {
        authToken: template.authToken,
        baseUrl: template.baseUrl,
        model: template.model,
        scope: "global",
        projectPath: null,
      });
      const appliedAt = Date.now();
      setGlobalAppliedAt(appliedAt);
      await persistStore(
        templates,
        globalTemplateId,
        appliedAt,
        projectBindings,
      );
      setSwitchResult({ success: true, message: "已应用到全局配置" });
    } catch (e) {
      setSwitchResult({ success: false, message: `应用全局配置失败: ${e}` });
    } finally {
      setApplying(false);
      setTimeout(() => setSwitchResult(null), 3000);
    }
  };

  const clearGlobalBinding = async () => {
    setGlobalTemplateId(null);
    setGlobalAppliedAt(undefined);
    await persistStore(templates, null, undefined, projectBindings);
    setSwitchResult({ success: true, message: "已清空全局绑定" });
    setTimeout(() => setSwitchResult(null), 3000);
  };

  const addProjectBinding = async () => {
    const selected = await pickProjectDirectory();
    if (!selected) return;
    const exists = projectBindings.some((p) => p.projectPath === selected);
    if (exists) {
      setSwitchResult({ success: false, message: "该项目目录已存在" });
      setTimeout(() => setSwitchResult(null), 3000);
      return;
    }
    const nextProjectBindings = [
      ...projectBindings,
      {
        id: nowId("prj"),
        projectName: getProjectName(selected),
        projectPath: selected,
        templateId: null,
      },
    ];
    setProjectBindings(nextProjectBindings);
    await persistStore(
      templates,
      globalTemplateId,
      globalAppliedAt,
      nextProjectBindings,
    );
  };

  const updateProjectBindingTemplate = async (
    bindingId: string,
    templateId: string | null,
  ) => {
    const nextProjectBindings = projectBindings.map((b) =>
      b.id === bindingId ? { ...b, templateId } : b,
    );
    setProjectBindings(nextProjectBindings);
    await persistStore(
      templates,
      globalTemplateId,
      globalAppliedAt,
      nextProjectBindings,
    );
  };

  const applyProjectBinding = async (bindingId: string) => {
    const binding = projectBindings.find((b) => b.id === bindingId);
    if (!binding || !binding.templateId) return;
    const template = templates.find((t) => t.id === binding.templateId);
    if (!template) return;

    setApplying(true);
    try {
      await invoke("apply_config", {
        authToken: template.authToken,
        baseUrl: template.baseUrl,
        model: template.model,
        scope: "project",
        projectPath: binding.projectPath,
      });
      const nextProjectBindings = projectBindings.map((b) =>
        b.id === bindingId ? { ...b, appliedAt: Date.now() } : b,
      );
      setProjectBindings(nextProjectBindings);
      await persistStore(
        templates,
        globalTemplateId,
        globalAppliedAt,
        nextProjectBindings,
      );
      setSwitchResult({
        success: true,
        message: `已应用到项目 ${binding.projectName}`,
      });
    } catch (e) {
      setSwitchResult({
        success: false,
        message: `应用项目配置失败: ${e}`,
      });
    } finally {
      setApplying(false);
      setTimeout(() => setSwitchResult(null), 3000);
    }
  };

  const removeProjectBinding = async (bindingId: string) => {
    const nextProjectBindings = projectBindings.filter(
      (b) => b.id !== bindingId,
    );
    setSelectedProjectIds((prev) => prev.filter((id) => id !== bindingId));
    setProjectBindings(nextProjectBindings);
    await persistStore(
      templates,
      globalTemplateId,
      globalAppliedAt,
      nextProjectBindings,
    );
  };

  const resetProjectPath = async (bindingId: string) => {
    const selected = await pickProjectDirectory();
    if (!selected) return;
    const duplicate = projectBindings.some(
      (b) => b.projectPath === selected && b.id !== bindingId,
    );
    if (duplicate) {
      setSwitchResult({ success: false, message: "该项目目录已存在" });
      setTimeout(() => setSwitchResult(null), 3000);
      return;
    }
    const nextProjectBindings = projectBindings.map((b) =>
      b.id === bindingId
        ? {
            ...b,
            projectPath: selected,
            projectName: getProjectName(selected),
          }
        : b,
    );
    setProjectBindings(nextProjectBindings);
    await persistStore(
      templates,
      globalTemplateId,
      globalAppliedAt,
      nextProjectBindings,
    );
  };

  const getTemplateById = (templateId: string | null) =>
    templates.find((t) => t.id === templateId);

  const globalTemplate = getTemplateById(globalTemplateId);
  const pendingDeleteTemplate = getTemplateById(pendingDeleteTemplateId);
  const replacementCandidates = templates.filter(
    (t) => t.id !== pendingDeleteTemplateId,
  );
  const filteredTemplates = [...templates]
    .filter((t) => {
      const keyword = templateSearch.trim().toLowerCase();
      if (!keyword) return true;
      return (
        t.name.toLowerCase().includes(keyword) ||
        t.model.toLowerCase().includes(keyword) ||
        t.baseUrl.toLowerCase().includes(keyword)
      );
    })
    .sort((a, b) => b.updatedAt - a.updatedAt);
  const filteredProjectBindings = [...projectBindings]
    .filter((b) => {
      const keyword = projectSearch.trim().toLowerCase();
      const hitKeyword =
        b.projectName.toLowerCase().includes(keyword) ||
        b.projectPath.toLowerCase().includes(keyword);
      if (!hitKeyword) return false;

      if (projectStatusFilter === "applied") {
        return !!b.appliedAt;
      }
      if (projectStatusFilter === "unapplied") {
        return !b.appliedAt;
      }
      return true;
    })
    .sort((a, b) => a.projectName.localeCompare(b.projectName, "zh-Hans-CN"));
  const filteredProjectIds = filteredProjectBindings.map((b) => b.id);
  const selectedProjectSet = new Set(selectedProjectIds);
  const allFilteredSelected =
    filteredProjectIds.length > 0 &&
    filteredProjectIds.every((id) => selectedProjectSet.has(id));

  const toggleProjectSelection = (bindingId: string) => {
    setSelectedProjectIds((prev) =>
      prev.includes(bindingId)
        ? prev.filter((id) => id !== bindingId)
        : [...prev, bindingId],
    );
  };

  const toggleSelectAllFilteredProjects = () => {
    if (allFilteredSelected) {
      setSelectedProjectIds((prev) =>
        prev.filter((id) => !filteredProjectIds.includes(id)),
      );
      return;
    }
    setSelectedProjectIds((prev) => Array.from(new Set([...prev, ...filteredProjectIds])));
  };

  const clearProjectSelection = () => {
    setSelectedProjectIds([]);
  };

  const batchApplyTemplateToSelectedProjects = async () => {
    if (!batchTemplateId || selectedProjectIds.length === 0) return;
    const template = templates.find((t) => t.id === batchTemplateId);
    if (!template) return;

    setApplying(true);
    let successCount = 0;
    const failedProjects: string[] = [];
    const selectedSet = new Set(selectedProjectIds);
    let nextProjectBindings = [...projectBindings];

    for (const binding of projectBindings) {
      if (!selectedSet.has(binding.id)) continue;

      try {
        await invoke("apply_config", {
          authToken: template.authToken,
          baseUrl: template.baseUrl,
          model: template.model,
          scope: "project",
          projectPath: binding.projectPath,
        });
        nextProjectBindings = nextProjectBindings.map((b) =>
          b.id === binding.id
            ? {
                ...b,
                templateId: batchTemplateId,
                appliedAt: Date.now(),
              }
            : b,
        );
        successCount += 1;
      } catch {
        failedProjects.push(binding.projectName);
      }
    }

    setProjectBindings(nextProjectBindings);
    await persistStore(
      templates,
      globalTemplateId,
      globalAppliedAt,
      nextProjectBindings,
    );

    if (failedProjects.length === 0) {
      setSwitchResult({
        success: true,
        message: `已批量应用到 ${successCount} 个项目`,
      });
    } else {
      setSwitchResult({
        success: false,
        message: `成功 ${successCount} 个，失败 ${failedProjects.length} 个`,
      });
    }
    setApplying(false);
    setTimeout(() => setSwitchResult(null), 3000);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-bg-primary flex items-center justify-center">
        <div className="animate-pulse text-accent">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg-primary">
      <div className="max-w-5xl mx-auto px-6 py-6">
        <header className="mb-4 bg-bg-card rounded-2xl border border-border p-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-accent/20 text-accent">
                <KeyIcon />
              </div>
              <div>
                <h1 className="text-xl font-semibold leading-tight">
                  claude-<span className="gradient-text">key-switch</span>
                </h1>
                <p className="text-gray-400 text-sm">
                  先选模板，再应用到全局或项目
                </p>
              </div>
            </div>
            <button
              onClick={() => setShowSettings(true)}
              className="flex items-center gap-2 px-3 py-2 bg-bg-secondary border border-border rounded-lg text-sm hover:border-gray-500 transition-colors"
            >
              <SettingsIcon />
              设置
            </button>
          </div>
        </header>

        <div className="bg-bg-card rounded-2xl border border-border p-3 mb-4">
          <div className="flex justify-between items-center gap-2">
            <div className="inline-flex rounded-xl border border-border overflow-hidden">
            <button
              onClick={() => setActiveTab("global")}
              className={`px-4 py-2 text-sm transition-colors ${
                activeTab === "global"
                  ? "bg-accent text-white"
                  : "bg-bg-secondary text-gray-400 hover:text-white"
              }`}
            >
              全局配置
            </button>
            <button
              onClick={() => setActiveTab("project")}
              className={`px-4 py-2 text-sm transition-colors ${
                activeTab === "project"
                  ? "bg-accent text-white"
                  : "bg-bg-secondary text-gray-400 hover:text-white"
              }`}
            >
              项目配置
            </button>
          </div>
          <p className="text-xs text-gray-500">
            项目配置优先于全局配置
          </p>
          </div>
        </div>

        {switchResult && (
          <div
            className={`mb-4 p-4 rounded-xl border ${
              switchResult.success
                ? "bg-green-500/10 border-green-500/30 text-green-400"
                : "bg-red-500/10 border-red-500/30 text-red-400"
            }`}
          >
            {switchResult.message}
          </div>
        )}

        {activeTab === "global" ? (
          <section className="mb-6">
            <h2 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-3">
              全局配置目标
            </h2>
            <div className="bg-bg-card rounded-2xl p-5 border border-border">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-2">
                    选择模板
                  </label>
                  <select
                    value={globalTemplateId || ""}
                    onChange={(e) =>
                      updateGlobalTemplate(e.target.value || null)
                    }
                    className="input-field w-full"
                  >
                    <option value="">未绑定模板</option>
                    {templates.map((template) => (
                      <option key={template.id} value={template.id}>
                        {template.name} · {template.model}
                      </option>
                    ))}
                  </select>
                </div>
                {globalTemplate && (
                  <div className="p-3 rounded-xl bg-bg-primary border border-border text-sm">
                    <p className="text-white">{globalTemplate.name}</p>
                    <p className="text-gray-400 mt-1">{globalTemplate.model}</p>
                    <p className="text-gray-500 mt-1">
                      {globalTemplate.baseUrl}
                    </p>
                  </div>
                )}
                <div className="flex gap-2">
                  <button
                    onClick={applyGlobalTemplate}
                    disabled={!globalTemplateId || applying}
                    className="px-4 py-2.5 bg-accent hover:bg-accent-hover rounded-xl text-white text-sm font-medium disabled:opacity-50"
                  >
                    应用到全局
                  </button>
                  <button
                    onClick={clearGlobalBinding}
                    className="px-4 py-2.5 bg-bg-secondary border border-border rounded-xl text-sm hover:bg-bg-primary transition-colors"
                  >
                    清空绑定
                  </button>
                  <button
                    onClick={async () => {
                      try {
                        const configDir = await invoke<string | null>(
                          "get_claude_config_dir",
                        );
                        if (configDir) {
                          await open(configDir);
                        }
                      } catch (e) {
                        console.error("Failed to open config dir:", e);
                      }
                    }}
                    className="px-4 py-2.5 bg-bg-secondary border border-border rounded-xl text-sm hover:bg-bg-primary transition-colors"
                  >
                    打开全局目录
                  </button>
                </div>
                <p className="text-xs text-gray-500">
                  最近应用时间：
                  {globalAppliedAt
                    ? new Date(globalAppliedAt).toLocaleString()
                    : "尚未应用"}
                </p>
              </div>
            </div>
          </section>
        ) : (
          <section className="mb-6">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-medium text-gray-500 uppercase tracking-wider">
                项目配置目标 ({filteredProjectBindings.length}/{projectBindings.length})
              </h2>
              <button
                onClick={addProjectBinding}
                className="flex items-center gap-2 px-3 py-2 bg-accent hover:bg-accent-hover rounded-lg text-white text-sm font-medium transition-all btn-primary"
              >
                <PlusIcon />
                添加项目目录
              </button>
            </div>
            {projectBindings.length > 0 && (
              <div className="mb-3 space-y-3">
                <div className="flex items-center gap-2">
                  <div className="inline-flex rounded-lg border border-border overflow-hidden">
                    <button
                      onClick={() => setProjectStatusFilter("all")}
                      className={`px-3 py-2 text-xs transition-colors ${
                        projectStatusFilter === "all"
                          ? "bg-accent text-white"
                          : "bg-bg-card text-gray-400 hover:text-white"
                      }`}
                    >
                      全部
                    </button>
                    <button
                      onClick={() => setProjectStatusFilter("applied")}
                      className={`px-3 py-2 text-xs transition-colors ${
                        projectStatusFilter === "applied"
                          ? "bg-accent text-white"
                          : "bg-bg-card text-gray-400 hover:text-white"
                      }`}
                    >
                      已应用
                    </button>
                    <button
                      onClick={() => setProjectStatusFilter("unapplied")}
                      className={`px-3 py-2 text-xs transition-colors ${
                        projectStatusFilter === "unapplied"
                          ? "bg-accent text-white"
                          : "bg-bg-card text-gray-400 hover:text-white"
                      }`}
                    >
                      未应用
                    </button>
                  </div>
                  <input
                    type="text"
                    value={projectSearch}
                    onChange={(e) => setProjectSearch(e.target.value)}
                    placeholder="搜索项目名或目录"
                    className="input-field w-56"
                  />
                </div>

                {selectedProjectIds.length > 0 && (
                  <div className="p-3 rounded-xl border border-accent/40 bg-accent/5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs text-gray-400">
                        已选 {selectedProjectIds.length} 项
                      </span>
                      <button
                        onClick={toggleSelectAllFilteredProjects}
                        disabled={filteredProjectIds.length === 0}
                        className="px-3 py-2 bg-bg-secondary border border-border rounded-lg text-xs hover:bg-bg-primary transition-colors disabled:opacity-50"
                      >
                        {allFilteredSelected
                          ? "取消全选当前筛选"
                          : "全选当前筛选"}
                      </button>
                      <button
                        onClick={clearProjectSelection}
                        disabled={selectedProjectIds.length === 0}
                        className="px-3 py-2 bg-bg-secondary border border-border rounded-lg text-xs hover:bg-bg-primary transition-colors disabled:opacity-50"
                      >
                        清空选择
                      </button>
                      <select
                        value={batchTemplateId}
                        onChange={(e) => setBatchTemplateId(e.target.value)}
                        className="input-field min-w-[220px]"
                      >
                        <option value="">选择批量应用模板</option>
                        {templates.map((template) => (
                          <option key={template.id} value={template.id}>
                            {template.name} · {template.model}
                          </option>
                        ))}
                      </select>
                      <button
                        onClick={batchApplyTemplateToSelectedProjects}
                        disabled={
                          !batchTemplateId ||
                          selectedProjectIds.length === 0 ||
                          applying
                        }
                        className="px-4 py-2 bg-accent hover:bg-accent-hover rounded-lg text-white text-xs font-medium transition-all disabled:opacity-50"
                      >
                        批量应用模板
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
            <div className="space-y-3">
              {projectBindings.length === 0 ? (
                <div className="bg-bg-card rounded-xl p-6 border border-border text-center text-gray-400 text-sm">
                  还没有项目绑定，点击“添加项目目录”开始
                </div>
              ) : filteredProjectBindings.length === 0 ? (
                <div className="bg-bg-card rounded-xl p-6 border border-border text-center text-gray-400 text-sm">
                  未找到匹配的项目绑定
                </div>
              ) : (
                filteredProjectBindings.map((binding) => {
                  const bindingTemplate = getTemplateById(binding.templateId);
                  return (
                    <div
                      key={binding.id}
                      className="bg-bg-card rounded-xl p-4 border border-border"
                    >
                      <div className="space-y-3">
                        <div className="flex items-start gap-2">
                          <input
                            type="checkbox"
                            checked={selectedProjectSet.has(binding.id)}
                            onChange={() => toggleProjectSelection(binding.id)}
                            className="mt-1"
                          />
                          <div>
                            <h3 className="text-white font-medium">
                              {binding.projectName}
                            </h3>
                            <p className="text-gray-500 text-xs mt-1 break-all">
                              {binding.projectPath}
                            </p>
                          </div>
                        </div>
                        <div>
                          <label className="block text-sm text-gray-400 mb-2">
                            选择模板
                          </label>
                          <select
                            value={binding.templateId || ""}
                            onChange={(e) =>
                              updateProjectBindingTemplate(
                                binding.id,
                                e.target.value || null,
                              )
                            }
                            className="input-field w-full"
                          >
                            <option value="">未绑定模板</option>
                            {templates.map((template) => (
                              <option key={template.id} value={template.id}>
                                {template.name} · {template.model}
                              </option>
                            ))}
                          </select>
                        </div>
                        {bindingTemplate && (
                          <div className="p-3 rounded-xl bg-bg-primary border border-border text-sm">
                            <p className="text-white">{bindingTemplate.name}</p>
                            <p className="text-gray-400 mt-1">
                              {bindingTemplate.model}
                            </p>
                            <p className="text-gray-500 mt-1">
                              {bindingTemplate.baseUrl}
                            </p>
                          </div>
                        )}
                        <div className="flex gap-2 flex-wrap">
                          <button
                            onClick={() => applyProjectBinding(binding.id)}
                            disabled={!binding.templateId || applying}
                            className="px-4 py-2.5 bg-accent hover:bg-accent-hover rounded-xl text-white text-sm font-medium disabled:opacity-50"
                          >
                            应用到项目
                          </button>
                          <button
                            onClick={() => resetProjectPath(binding.id)}
                            className="px-4 py-2.5 bg-bg-secondary border border-border rounded-xl text-sm hover:bg-bg-primary transition-colors"
                          >
                            重选目录
                          </button>
                          <button
                            onClick={() => removeProjectBinding(binding.id)}
                            className="px-4 py-2.5 bg-bg-secondary border border-border rounded-xl text-sm hover:bg-bg-primary transition-colors"
                          >
                            移除绑定
                          </button>
                        </div>
                        <p className="text-xs text-gray-500">
                          最近应用时间：
                          {binding.appliedAt
                            ? new Date(binding.appliedAt).toLocaleString()
                            : "尚未应用"}
                        </p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </section>
        )}

        <section className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-medium text-gray-500 uppercase tracking-wider">
              模板库 ({filteredTemplates.length}/{templates.length})
            </h2>
            <div className="flex items-center gap-2">
              {showTemplateLibrary && (
                <input
                  type="text"
                  value={templateSearch}
                  onChange={(e) => setTemplateSearch(e.target.value)}
                  placeholder="搜索模板名/模型/地址"
                className="input-field w-56"
                />
              )}
              <button
                onClick={openCreateTemplate}
                className="flex items-center gap-2 px-3 py-2 bg-accent hover:bg-accent-hover rounded-lg text-white text-sm font-medium transition-all btn-primary"
              >
                <PlusIcon />
                新建模板
              </button>
              <button
                onClick={() => setShowTemplateLibrary((prev) => !prev)}
                className="px-3 py-2 bg-bg-secondary border border-border rounded-lg text-sm hover:bg-bg-primary transition-colors"
              >
                {showTemplateLibrary ? "收起模板库" : "展开模板库"}
              </button>
            </div>
          </div>
          {showTemplateLibrary ? (
            <div className="space-y-3">
              {templates.length === 0 ? (
                <div className="bg-bg-card rounded-xl p-6 border border-border text-center text-gray-400 text-sm">
                  还没有模板，请先新建模板
                </div>
              ) : filteredTemplates.length === 0 ? (
                <div className="bg-bg-card rounded-xl p-6 border border-border text-center text-gray-400 text-sm">
                  未找到匹配的模板
                </div>
              ) : (
                filteredTemplates.map((template) => (
                  <div
                    key={template.id}
                    className="bg-bg-card rounded-xl p-4 border border-border/80"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="text-white font-medium truncate">
                          {template.name}
                        </h3>
                        <p className="text-gray-400 text-sm truncate mt-1">
                          {template.model}
                        </p>
                        <p className="text-gray-500 text-xs truncate mt-1">
                          {template.baseUrl}
                        </p>
                        <p className="text-gray-500 text-xs font-mono mt-1">
                          {maskToken(template.authToken)}
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() =>
                            copyToken(template.authToken, template.id)
                          }
                          className="p-2 text-gray-400 hover:text-white hover:bg-bg-secondary rounded-lg transition-colors"
                          title="复制 Token"
                        >
                          {copied === template.id ? <CheckIcon /> : <CopyIcon />}
                        </button>
                        <button
                          onClick={() => openEditTemplate(template)}
                          className="p-2 text-gray-400 hover:text-white hover:bg-bg-secondary rounded-lg transition-colors"
                          title="编辑模板"
                        >
                          <EditIcon />
                        </button>
                        <button
                          onClick={() => requestDeleteTemplate(template.id)}
                          className="p-2 text-gray-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                          title="删除模板"
                        >
                          <TrashIcon />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          ) : (
            <div className="bg-bg-card rounded-xl p-4 border border-border text-sm text-gray-400">
              模板库已收起，点击“展开模板库”查看和编辑模板。
            </div>
          )}
        </section>

        <footer className="text-center text-gray-500 text-xs">
          <p>模板创建后不会自动应用，请按目标手动应用到全局或项目</p>
        </footer>
      </div>

      {showTemplateModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-bg-card rounded-2xl border border-border w-full max-w-md p-5 shadow-card">
            <h2 className="text-xl font-semibold mb-5">
              {editingTemplateId ? "编辑模板" : "新建模板"}
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-gray-400 mb-2">
                  模板名称
                </label>
                <input
                  type="text"
                  value={templateForm.name}
                  onChange={(e) =>
                    setTemplateForm({ ...templateForm, name: e.target.value })
                  }
                  placeholder="例如：Claude Sonnet 国内路由"
                  className="input-field w-full"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-2">
                  ANTHROPIC_AUTH_TOKEN
                </label>
                <input
                  type="password"
                  value={templateForm.authToken}
                  onChange={(e) =>
                    setTemplateForm({
                      ...templateForm,
                      authToken: e.target.value,
                    })
                  }
                  placeholder="sk-ant-..."
                  className="input-field w-full font-mono text-sm"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-2">
                  ANTHROPIC_BASE_URL
                </label>
                <input
                  type="text"
                  value={templateForm.baseUrl}
                  onChange={(e) =>
                    setTemplateForm({
                      ...templateForm,
                      baseUrl: e.target.value,
                    })
                  }
                  placeholder="https://api.anthropic.com"
                  className="input-field w-full"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-2">
                  ANTHROPIC_MODEL
                </label>
                <input
                  type="text"
                  value={templateForm.model}
                  onChange={(e) =>
                    setTemplateForm({ ...templateForm, model: e.target.value })
                  }
                  placeholder="例如：claude-sonnet-4-20250514"
                  className="input-field w-full"
                />
              </div>
            </div>
            <div className="flex gap-3 mt-5">
              <button
                onClick={() => {
                  setShowTemplateModal(false);
                  setEditingTemplateId(null);
                  resetTemplateForm();
                }}
                className="flex-1 px-4 py-2.5 bg-bg-secondary border border-border rounded-xl text-white hover:bg-bg-primary transition-colors"
              >
                取消
              </button>
              <button
                onClick={saveTemplate}
                disabled={
                  !templateForm.name ||
                  !templateForm.authToken ||
                  !templateForm.baseUrl ||
                  !templateForm.model
                }
                className="flex-1 px-4 py-2.5 bg-accent hover:bg-accent-hover rounded-xl text-white font-medium transition-all btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                保存模板
              </button>
            </div>
          </div>
        </div>
      )}

      {showDeleteTemplateModal && pendingDeleteTemplate && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-bg-card rounded-2xl border border-border w-full max-w-md p-5 shadow-card">
            <h2 className="text-xl font-semibold mb-4">删除模板</h2>
            <p className="text-sm text-gray-300 mb-3">
              模板“{pendingDeleteTemplate.name}”正在被引用。请选择处理方式：
            </p>
            <div className="text-xs text-gray-500 mb-4 space-y-1">
              <p>
                全局引用：
                {getTemplateUsage(pendingDeleteTemplate.id).globalUsed
                  ? "是"
                  : "否"}
              </p>
              <p>
                项目引用数：{getTemplateUsage(pendingDeleteTemplate.id).projectUsedCount}
              </p>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-sm text-gray-400 mb-2">
                  替换为模板
                </label>
                <select
                  value={replacementTemplateId}
                  onChange={(e) => setReplacementTemplateId(e.target.value)}
                  className="input-field w-full"
                >
                  <option value="">请选择模板</option>
                  {replacementCandidates.map((template) => (
                    <option key={template.id} value={template.id}>
                      {template.name} · {template.model}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex gap-2 mt-5">
              <button
                onClick={closeDeleteTemplateModal}
                className="flex-1 px-4 py-2.5 bg-bg-secondary border border-border rounded-xl text-white hover:bg-bg-primary transition-colors"
              >
                取消
              </button>
              <button
                onClick={unbindAndDeleteTemplate}
                className="flex-1 px-4 py-2.5 bg-bg-secondary border border-border rounded-xl text-white hover:bg-bg-primary transition-colors"
              >
                解除绑定并删除
              </button>
              <button
                onClick={replaceAndDeleteTemplate}
                disabled={!replacementTemplateId}
                className="flex-1 px-4 py-2.5 bg-accent hover:bg-accent-hover rounded-xl text-white font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                替换并删除
              </button>
            </div>
          </div>
        </div>
      )}

      {showSettings && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-bg-card rounded-2xl border border-border w-full max-w-md p-5 shadow-card">
            <h2 className="text-xl font-semibold mb-5">设置</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-bg-secondary rounded-xl">
                <div>
                  <h3 className="text-white font-medium">开机自动启动</h3>
                  <p className="text-gray-400 text-sm">
                    登录系统时自动打开应用
                  </p>
                </div>
                <button
                  onClick={handleAutostartToggle}
                  className={`relative w-12 h-6 rounded-full transition-colors ${
                    autostartEnabled ? "bg-accent" : "bg-gray-600"
                  }`}
                >
                  <div
                    className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${
                      autostartEnabled ? "left-7" : "left-1"
                    }`}
                  />
                </button>
              </div>

              <div className="p-4 bg-bg-secondary rounded-xl">
                <h3 className="text-white font-medium mb-2">数据存储</h3>
                <p className="text-gray-400 text-sm">
                  模板与绑定关系加密存储在 ~/.config/claude-key-switch/
                </p>
              </div>
            </div>

            <div className="mt-5">
              <button
                onClick={() => setShowSettings(false)}
                className="w-full px-4 py-2.5 bg-bg-secondary border border-border rounded-xl text-white hover:bg-bg-primary transition-colors"
              >
                关闭
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
