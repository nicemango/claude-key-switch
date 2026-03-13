import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";

interface ConfigProfile {
  id: string;
  name: string;
  authToken: string;
  baseUrl: string;
  model: string;
  isActive: boolean;
  createdAt: number;
}

interface ConnectionResult {
  success: boolean;
  message: string;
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

const ModelIcon = () => (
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
    <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
    <line x1="8" y1="21" x2="16" y2="21" />
    <line x1="12" y1="17" x2="12" y2="21" />
  </svg>
);

const LinkIcon = () => (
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
    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
  </svg>
);

const EyeIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
);

const EyeOffIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
    <line x1="1" y1="1" x2="23" y2="23" />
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

const WifiIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M5 12.55a11 11 0 0 1 14.08 0" />
    <path d="M1.42 9a16 16 0 0 1 21.16 0" />
    <path d="M8.53 16.11a6 6 0 0 1 6.95 0" />
    <line x1="12" y1="20" x2="12.01" y2="20" />
  </svg>
);

// Mask token for display
function maskToken(token: string): string {
  if (token.length <= 12) return "***";
  const suffix = token.substring(token.length - 4);
  return `sk-ant-***${suffix}`;
}

function App() {
  const [profiles, setProfiles] = useState<ConfigProfile[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingProfile, setEditingProfile] = useState<ConfigProfile | null>(
    null,
  );
  const [showSettings, setShowSettings] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    authToken: "",
    baseUrl: "https://api.anthropic.com",
    model: "",
  });
  const [copied, setCopied] = useState<string | null>(null);
  const [visibleTokens, setVisibleTokens] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [switching, setSwitching] = useState(false);
  const [switchResult, setSwitchResult] = useState<{
    success: boolean;
    message: string;
  } | null>(null);
  const [testingConnection, setTestingConnection] = useState(false);
  const [connectionResult, setConnectionResult] = useState<ConnectionResult | null>(
    null,
  );
  const [autostartEnabled, setAutostartEnabled] = useState(false);

  useEffect(() => {
    loadProfiles();
    loadAutostartStatus();
  }, []);

  const loadAutostartStatus = async () => {
    try {
      const enabled = await invoke<boolean>("get_autostart_enabled");
      setAutostartEnabled(enabled);
    } catch (e) {
      console.log("Failed to get autostart status:", e);
    }
  };

  const toggleTokenVisibility = (id: string) => {
    const newVisible = new Set(visibleTokens);
    if (newVisible.has(id)) {
      newVisible.delete(id);
    } else {
      newVisible.add(id);
    }
    setVisibleTokens(newVisible);
  };

  const copyToken = (token: string, id: string) => {
    navigator.clipboard.writeText(token);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  const loadProfiles = async () => {
    try {
      const savedProfiles = await invoke<string>("load_profiles");
      if (savedProfiles) {
        const parsed = JSON.parse(savedProfiles);
        // If no saved profiles, check if there's an existing config in settings.json
        if (parsed.length === 0) {
          const currentConfig = await invoke<{
            exists: boolean;
            config: { auth_token: string; base_url: string; model: string } | null;
          }>("get_current_config");

          if (currentConfig.exists && currentConfig.config) {
            const newProfile: ConfigProfile = {
              id: Date.now().toString(),
              name: "当前配置",
              authToken: currentConfig.config.auth_token,
              baseUrl: currentConfig.config.base_url || "https://api.anthropic.com",
              model: currentConfig.config.model,
              isActive: true,
              createdAt: Date.now(),
            };
            setProfiles([newProfile]);
            await saveProfiles([newProfile]);
            return;
          }
        }
        setProfiles(parsed);
      } else {
        // No saved profiles, check if there's an existing config
        const currentConfig = await invoke<{
          exists: boolean;
          config: { auth_token: string; base_url: string; model: string } | null;
        }>("get_current_config");

        if (currentConfig.exists && currentConfig.config) {
          const newProfile: ConfigProfile = {
            id: Date.now().toString(),
            name: "当前配置",
            authToken: currentConfig.config.auth_token,
            baseUrl: currentConfig.config.base_url || "https://api.anthropic.com",
            model: currentConfig.config.model,
            isActive: true,
            createdAt: Date.now(),
          };
          setProfiles([newProfile]);
          await saveProfiles([newProfile]);
        }
      }
    } catch (e) {
      console.log("No saved profiles or error:", e);
    } finally {
      setLoading(false);
    }
  };

  const saveProfiles = async (newProfiles: ConfigProfile[]) => {
    try {
      await invoke("save_profiles", { profiles: JSON.stringify(newProfiles) });
    } catch (e) {
      console.error("Failed to save profiles:", e);
    }
  };

  const handleAddProfile = async () => {
    if (
      !formData.name ||
      !formData.authToken ||
      !formData.model ||
      !formData.baseUrl
    )
      return;

    const newProfile: ConfigProfile = {
      id: Date.now().toString(),
      name: formData.name,
      authToken: formData.authToken,
      baseUrl: formData.baseUrl,
      model: formData.model,
      isActive: profiles.length === 0,
      createdAt: Date.now(),
    };

    const newProfiles = [...profiles, newProfile];
    setProfiles(newProfiles);
    await saveProfiles(newProfiles);
    resetForm();
    setShowAddModal(false);
  };

  const handleEditProfile = async () => {
    if (
      !editingProfile ||
      !formData.name ||
      !formData.authToken ||
      !formData.model ||
      !formData.baseUrl
    )
      return;

    const newProfiles = profiles.map((p) =>
      p.id === editingProfile.id
        ? {
            ...p,
            name: formData.name,
            authToken: formData.authToken,
            baseUrl: formData.baseUrl,
            model: formData.model,
          }
        : p,
    );

    setProfiles(newProfiles);
    await saveProfiles(newProfiles);
    resetForm();
    setEditingProfile(null);
  };

  const handleDeleteProfile = async (id: string) => {
    const newProfiles = profiles.filter((p) => p.id !== id);
    const activeProfile = profiles.find((p) => p.id === id);
    if (activeProfile?.isActive && newProfiles.length > 0) {
      newProfiles[0].isActive = true;
    }
    setProfiles(newProfiles);
    await saveProfiles(newProfiles);
  };

  const handleSetActive = async (profile: ConfigProfile) => {
    setSwitching(true);
    setSwitchResult(null);

    try {
      await invoke("apply_config", {
        authToken: profile.authToken,
        baseUrl: profile.baseUrl,
        model: profile.model,
      });

      const newProfiles = profiles.map((p) => ({
        ...p,
        isActive: p.id === profile.id,
      }));
      setProfiles(newProfiles);
      await saveProfiles(newProfiles);

      setSwitchResult({ success: true, message: "配置已切换成功！" });
    } catch (e) {
      setSwitchResult({ success: false, message: `切换失败: ${e}` });
    } finally {
      setSwitching(false);
      setTimeout(() => setSwitchResult(null), 3000);
    }
  };

  const handleCopyConfig = (profile: ConfigProfile, id: string) => {
    const configText = JSON.stringify(
      {
        ANTHROPIC_AUTH_TOKEN: profile.authToken,
        ANTHROPIC_BASE_URL: profile.baseUrl,
        ANTHROPIC_MODEL: profile.model,
      },
      null,
      2,
    );
    navigator.clipboard.writeText(configText);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  const openEditModal = (profile: ConfigProfile) => {
    setEditingProfile(profile);
    setFormData({
      name: profile.name,
      authToken: profile.authToken,
      baseUrl: profile.baseUrl,
      model: profile.model,
    });
  };

  const resetForm = () => {
    setFormData({
      name: "",
      authToken: "",
      baseUrl: "https://api.anthropic.com",
      model: "",
    });
    setConnectionResult(null);
  };

  const testConnection = async () => {
    if (!formData.authToken || !formData.baseUrl || !formData.model) return;

    setTestingConnection(true);
    setConnectionResult(null);

    try {
      const result = await invoke<ConnectionResult>("test_connection", {
        authToken: formData.authToken,
        baseUrl: formData.baseUrl,
        model: formData.model,
      });
      setConnectionResult(result);
    } catch (e) {
      setConnectionResult({ success: false, message: `测试失败: ${e}` });
    } finally {
      setTestingConnection(false);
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

  const activeProfile = profiles.find((p) => p.isActive);

  if (loading) {
    return (
      <div className="min-h-screen bg-bg-primary flex items-center justify-center">
        <div className="animate-pulse text-accent">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg-primary relative overflow-hidden">
      <div className="glow-blur top-[-200px] left-[-100px] animate-float" />
      <div
        className="glow-blur bottom-[-200px] right-[-100px] animate-float"
        style={{ animationDelay: "3s" }}
      />

      <div className="relative z-10 max-w-2xl mx-auto px-6 py-8">
        <header className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-accent to-purple-500 mb-4 shadow-glow">
            <KeyIcon />
          </div>
          <h1 className="text-3xl font-bold mb-2">
            claude-<span className="gradient-text">key-switch</span>
          </h1>
          <p className="text-gray-400 text-sm">
            快速切换 Claude 配置，适配不同 API 端点
          </p>
        </header>

        {/* Toolbar */}
        <div className="flex justify-end gap-2 mb-4">
          <button
            onClick={() => setShowSettings(true)}
            className="flex items-center gap-2 px-3 py-2 bg-bg-card border border-border rounded-lg text-sm hover:border-gray-500 transition-colors"
          >
            <SettingsIcon />
            设置
          </button>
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

        {activeProfile && (
          <section className="mb-6">
            <h2 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-3">
              当前使用
            </h2>
            <div className="bg-gradient-to-br from-bg-card to-bg-secondary rounded-2xl p-5 border border-accent/30 card-hover relative overflow-hidden shadow-glow">
              <div className="absolute top-0 right-0 w-24 h-24 bg-accent/10 rounded-full blur-3xl" />
              <div className="relative">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-accent/20 flex items-center justify-center active-indicator">
                    <CheckIcon />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-white">
                      {activeProfile.name}
                    </h3>
                    <p className="text-gray-400 text-sm">
                      {activeProfile.model}
                    </p>
                  </div>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2 text-gray-400">
                    <LinkIcon />
                    <span className="truncate">{activeProfile.baseUrl}</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-500">
                    <KeyIcon />
                    <span className="font-mono text-xs">
                      {maskToken(activeProfile.authToken)}
                    </span>
                  </div>
                </div>
                <div className="mt-4 flex gap-2">
                  <button
                    onClick={() =>
                      handleCopyConfig(activeProfile, activeProfile.id)
                    }
                    className="flex items-center gap-2 px-3 py-2 bg-bg-primary rounded-lg border border-border hover:border-accent transition-colors text-sm"
                  >
                    {copied === activeProfile.id ? (
                      <CheckIcon />
                    ) : (
                      <CopyIcon />
                    )}
                    {copied === activeProfile.id ? "已复制" : "复制配置"}
                  </button>
                  <button
                    onClick={() => toggleTokenVisibility(activeProfile.id)}
                    className="flex items-center gap-2 px-3 py-2 bg-bg-primary rounded-lg border border-border hover:border-accent transition-colors text-sm"
                  >
                    {visibleTokens.has(activeProfile.id) ? (
                      <EyeOffIcon />
                    ) : (
                      <EyeIcon />
                    )}
                    {visibleTokens.has(activeProfile.id) ? "隐藏" : "显示"}
                  </button>
                  {visibleTokens.has(activeProfile.id) && (
                    <button
                      onClick={() =>
                        copyToken(activeProfile.authToken, "active-token")
                      }
                      className="flex items-center gap-2 px-3 py-2 bg-bg-primary rounded-lg border border-border hover:border-accent transition-colors text-sm"
                    >
                      {copied === "active-token" ? (
                        <CheckIcon />
                      ) : (
                        <CopyIcon />
                      )}
                      {copied === "active-token" ? "已复制" : "复制"}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </section>
        )}

        <section className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-medium text-gray-500 uppercase tracking-wider">
              配置方案 ({profiles.length})
            </h2>
            <button
              onClick={() => setShowAddModal(true)}
              className="flex items-center gap-2 px-3 py-2 bg-accent hover:bg-accent-hover rounded-lg text-white text-sm font-medium transition-all btn-primary"
            >
              <PlusIcon />
              添加方案
            </button>
          </div>

          {profiles.length === 0 ? (
            <div className="bg-bg-card rounded-2xl p-8 border border-border text-center">
              <div className="w-14 h-14 mx-auto mb-4 rounded-xl bg-bg-secondary flex items-center justify-center">
                <KeyIcon />
              </div>
              <h3 className="text-lg font-medium text-white mb-2">
                还没有配置方案
              </h3>
              <p className="text-gray-400 mb-6 text-sm">
                添加你的第一个 Claude 配置方案
              </p>
              <button
                onClick={() => setShowAddModal(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-accent hover:bg-accent-hover rounded-lg text-white font-medium transition-all btn-primary"
              >
                <PlusIcon />
                添加方案
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {profiles.map((profile) => (
                <div
                  key={profile.id}
                  className={`bg-bg-card rounded-xl p-4 border card-hover transition-all ${
                    profile.isActive
                      ? "border-accent/50"
                      : "border-border hover:border-gray-600"
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                      <button
                        onClick={() => handleSetActive(profile)}
                        disabled={switching || profile.isActive}
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all mt-1 flex-shrink-0 ${
                          profile.isActive
                            ? "border-accent bg-accent"
                            : "border-gray-600 hover:border-accent disabled:opacity-50"
                        }`}
                      >
                        {profile.isActive && (
                          <div className="w-1.5 h-1.5 rounded-full bg-white" />
                        )}
                      </button>
                      <div className="min-w-0 flex-1">
                        <h3 className="text-base font-medium text-white truncate">
                          {profile.name}
                        </h3>
                        <p className="text-gray-400 text-sm truncate flex items-center gap-1">
                          <ModelIcon />
                          {profile.model}
                        </p>
                        <p className="text-gray-500 text-xs truncate mt-1">
                          {profile.baseUrl}
                        </p>
                        {/* Token display */}
                        <div className="flex items-center gap-2 mt-2 text-gray-500 text-xs font-mono">
                          {visibleTokens.has(profile.id)
                            ? profile.authToken
                            : maskToken(profile.authToken)}
                          <button
                            onClick={() => toggleTokenVisibility(profile.id)}
                            className="p-1 hover:text-white transition-colors"
                            title={
                              visibleTokens.has(profile.id)
                                ? "隐藏 Token"
                                : "显示 Token"
                            }
                          >
                            {visibleTokens.has(profile.id) ? (
                              <EyeOffIcon />
                            ) : (
                              <EyeIcon />
                            )}
                          </button>
                          <button
                            onClick={() => copyToken(profile.authToken, profile.id)}
                            className="p-1 hover:text-white transition-colors"
                            title="复制 Token"
                          >
                            {copied === profile.id ? (
                              <CheckIcon />
                            ) : (
                              <CopyIcon />
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 ml-2">
                      <button
                        onClick={() => openEditModal(profile)}
                        className="p-2 text-gray-400 hover:text-white hover:bg-bg-secondary rounded-lg transition-colors"
                        title="编辑"
                      >
                        <EditIcon />
                      </button>
                      <button
                        onClick={() => handleDeleteProfile(profile.id)}
                        className="p-2 text-gray-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                        title="删除"
                      >
                        <TrashIcon />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <footer className="text-center text-gray-500 text-xs">
          <p>
            配置数据加密存储，切换后立即写入 ~/.claude/settings.json
          </p>
        </footer>
      </div>

      {/* Add/Edit Modal */}
      {(showAddModal || editingProfile) && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-bg-card rounded-2xl border border-border w-full max-w-md p-5 shadow-card max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-semibold mb-5">
              {editingProfile ? "编辑配置方案" : "添加新的配置方案"}
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm text-gray-400 mb-2">
                  方案名称
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  placeholder="例如：国内 Coding Plan"
                  className="input-field w-full"
                />
              </div>

              <div>
                <label className="block text-sm text-gray-400 mb-2">
                  ANTHROPIC_AUTH_TOKEN
                </label>
                <input
                  type="password"
                  value={formData.authToken}
                  onChange={(e) =>
                    setFormData({ ...formData, authToken: e.target.value })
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
                  value={formData.baseUrl}
                  onChange={(e) =>
                    setFormData({ ...formData, baseUrl: e.target.value })
                  }
                  placeholder="https://api.anthropic.com"
                  className="input-field w-full"
                />
                <p className="text-xs text-gray-500 mt-1">
                  常用：https://api.anthropic.com 或
                  https://coding.dashscope.aliyuncs.com/apps/anthropic
                </p>
              </div>

              <div>
                <label className="block text-sm text-gray-400 mb-2">
                  ANTHROPIC_MODEL
                </label>
                <input
                  type="text"
                  value={formData.model}
                  onChange={(e) =>
                    setFormData({ ...formData, model: e.target.value })
                  }
                  placeholder="例如：claude-sonnet-4-20250514 或 MiniMax-M2.5"
                  className="input-field w-full"
                />
              </div>

              {/* Test Connection Button */}
              <button
                onClick={testConnection}
                disabled={testingConnection || !formData.authToken || !formData.baseUrl || !formData.model}
                className="flex items-center justify-center gap-2 w-full px-4 py-2.5 bg-bg-secondary border border-border rounded-xl text-sm hover:border-gray-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <WifiIcon />
                {testingConnection ? "测试中..." : "测试连接"}
              </button>

              {connectionResult && (
                <div
                  className={`p-3 rounded-xl text-sm ${
                    connectionResult.success
                      ? "bg-green-500/10 text-green-400"
                      : "bg-red-500/10 text-red-400"
                  }`}
                >
                  {connectionResult.message}
                </div>
              )}
            </div>

            <div className="flex gap-3 mt-5">
              <button
                onClick={() => {
                  setShowAddModal(false);
                  setEditingProfile(null);
                  resetForm();
                }}
                className="flex-1 px-4 py-2.5 bg-bg-secondary border border-border rounded-xl text-white hover:bg-bg-primary transition-colors"
              >
                取消
              </button>
              <button
                onClick={editingProfile ? handleEditProfile : handleAddProfile}
                disabled={
                  !formData.name ||
                  !formData.authToken ||
                  !formData.model ||
                  !formData.baseUrl
                }
                className="flex-1 px-4 py-2.5 bg-accent hover:bg-accent-hover rounded-xl text-white font-medium transition-all btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {editingProfile ? "保存" : "添加"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Settings Modal */}
      {showSettings && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-bg-card rounded-2xl border border-border w-full max-w-md p-5 shadow-card">
            <h2 className="text-xl font-semibold mb-5">设置</h2>
            <div className="space-y-4">
              {/* Autostart Toggle */}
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

              {/* Info */}
              <div className="p-4 bg-bg-secondary rounded-xl">
                <h3 className="text-white font-medium mb-2">数据存储</h3>
                <p className="text-gray-400 text-sm">
                  配置数据使用 AES-256-GCM 加密存储在 ~/.config/claude-key-switch/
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