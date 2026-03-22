# CLAUDE.md

本文件用于指导 Claude Code 在本仓库内高质量、低风险地完成开发任务。

## 1) 项目定位

**claude-key-switch** 是一个基于 Tauri 2 的桌面应用，用于管理多套 Claude API 配置，并一键切换写入 Claude 配置文件。

核心能力：

- 管理多个配置方案（名称、Token、Base URL、Model、作用域）
- 一键切换配置到 Claude settings
- 支持全局配置与项目配置两种作用域
- 本地加密存储配置方案，保存前自动备份
- 托盘运行与开机自启动

## 2) 技术栈与目录

### 前端

- React 18 + TypeScript + Vite 6
- TailwindCSS 3 + PostCSS
- 主要文件：
  - `src/App.tsx`：核心 UI 与业务逻辑（单文件集中实现）
  - `src/main.tsx`：前端入口
  - `src/index.css`：样式与主题

### 后端

- Rust + Tauri 2
- 主要文件：
  - `src-tauri/src/lib.rs`：全部 Tauri 命令、加解密、文件读写、托盘与自启动
  - `src-tauri/src/main.rs`：入口，调用 `claude_key_switch_lib::run()`
  - `src-tauri/tauri.conf.json`：窗口、构建与应用配置
  - `src-tauri/capabilities/default.json`：能力权限声明

## 3) 本地开发与构建命令

```bash
# 前端开发（仅 Vite）
npm run dev

# Tauri 开发（推荐）
npm run tauri -- dev

# 前端构建（含 tsc）
npm run build

# Tauri 生产构建
npm run tauri -- build
```

补充说明：

- 当前 `package.json` 未提供独立 `lint` 脚本。
- `npm run build` 已包含 TypeScript 编译检查（`tsc && vite build`）。

## 4) 关键业务模型

前端 `ConfigProfile`（见 `src/App.tsx`）：

- `id: string`
- `name: string`
- `authToken: string`
- `baseUrl: string`
- `model: string`
- `isActive: boolean`
- `createdAt: number`
- `scope: "global" | "project"`

作用域行为：

- `global`：写入 `~/.claude/settings.json`
- `project`：写入用户选择目录下 `.claude/settings.json`

## 5) Tauri 命令契约（Rust <-> 前端）

以下命令由 `src-tauri/src/lib.rs` 暴露并在前端 `invoke()` 使用：

1. `load_profiles() -> Result<String, String>`
   - 返回配置方案 JSON 字符串
   - 优先读取加密文件，失败时回退明文文件

2. `save_profiles(profiles: String) -> Result<(), String>`
   - 先备份旧明文，再写入明文与密文

3. `get_current_config() -> Result<GetCurrentConfigResult, String>`
   - 从全局 `~/.claude/settings.json` 读取当前 `env` 中的三个关键变量

4. `get_claude_config_dir() -> Option<String>`
   - 返回 `~/.claude` 目录路径（用于前端“打开配置目录”）

5. `apply_config(auth_token, base_url, model, scope, project_path) -> Result<String, String>`
   - 根据作用域写入 settings.json 的 `env` 字段

6. `get_autostart_enabled(app) -> Result<bool, String>`

7. `set_autostart(app, enabled) -> Result<(), String>`

8. `test_connection(auth_token, base_url, model) -> Result<ConnectionTestResult, String>`
   - 当前后端已实现，但前端尚未接入按钮流程

9. `get_backup_list() -> Result<Vec<String>, String>`
10. `restore_backup(backup_name: String) -> Result<String, String>`

- 当前后端已实现，但前端尚未接入可视化入口

## 6) 存储、安全与权限

默认路径（macOS）：

- 配置目录：`~/.config/claude-key-switch/`
- 加密文件：`~/.config/claude-key-switch/profiles.enc`
- 明文文件：`~/.config/claude-key-switch/profiles.json`
- 备份目录：`~/.config/claude-key-switch/backups/`
- Claude 配置：`~/.claude/settings.json`（全局）或 `<project>/.claude/settings.json`（项目）

安全机制：

- 使用 `AES-256-GCM` 加密配置数据
- 密钥由 `machine_uid + 固定 salt` 经 `SHA-256` 生成
- 每次保存前自动备份，最多保留最近 5 份备份

权限范围：

- 见 `src-tauri/capabilities/default.json`
- FS 权限限定在 `$HOME/.config/claude-key-switch/**` 和 `$HOME/.claude/**`

## 7) 运行时行为

- 托盘图标：左键显示主窗口，右键菜单包含“显示窗口/退出”
- 关闭主窗口：拦截关闭事件并隐藏到托盘，不直接退出应用
- 开机启动：通过 `tauri-plugin-autostart`（macOS LaunchAgent）

## 8) 前端关键交互流程

1. 启动加载：
   - `load_profiles`
   - 若无本地配置，尝试 `get_current_config` 并自动初始化“当前配置”

2. 添加/编辑/删除方案：
   - 在前端状态修改后统一 `save_profiles`

3. 切换方案：
   - 若 `project`，先弹目录选择
   - 调用 `apply_config`
   - 更新 `isActive` 并持久化

4. 设置：
   - 调用 `get_autostart_enabled` / `set_autostart`

## 9) Claude Code 开发约定

后续使用 Claude Code 时，遵循以下规则：

1. **优先保持现有架构**
   - 前端业务主要集中在 `src/App.tsx`
   - 后端命令集中在 `src-tauri/src/lib.rs`
   - 若新增命令，务必同步：
     - Rust `#[tauri::command]`
     - `invoke_handler![]`
     - 前端 `invoke()` 调用与类型

2. **修改配置写入逻辑时，保持兼容**
   - 仅更新 `settings.json` 的 `env` 字段
   - 不破坏已有其他 JSON 字段

3. **处理敏感数据时，避免泄漏**
   - 不在日志打印完整 Token
   - UI 展示默认掩码，复制操作显式触发

4. **涉及文件路径与权限的改动**
   - 同步检查 `capabilities/default.json` 是否需要更新
   - 避免扩大不必要的文件系统访问范围

5. **验证策略**
   - 最少执行：`npm run build`
   - 若修改 Rust/Tauri 逻辑，补充执行：`npm run tauri -- dev` 进行交互验证

## 10) 当前实现中的注意点

- `test_connection`、`get_backup_list`、`restore_backup` 在后端已实现，但前端未接入完整功能入口。
- `lib.rs` 中存在未被使用的类型（如 `ClaudeSettings`、`ConfigScope`），重构时可按需清理。
