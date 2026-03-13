# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is **claude-key-switch**, a Tauri desktop application for quickly switching between different Claude API configurations. It allows users to manage multiple API profiles (different endpoints, tokens, models) and apply them to Claude's settings file with one click.

## Commands

```bash
# Development
npm run dev          # Start Vite dev server
npm run tauri dev    # Run Tauri app in development mode

# Build
npm run build        # Build frontend (TypeScript + Vite)
npm run tauri build  # Build production Tauri app
```

## Architecture

### Frontend (React + TypeScript + TailwindCSS)
- **src/App.tsx** - Main React component containing all UI logic
- Uses `invoke()` from `@tauri-apps/api/core` to communicate with Rust backend
- State management via React useState hooks

### Backend (Rust/Tauri 2)
- **src-tauri/src/lib.rs** - Main Rust backend with all Tauri commands
- **src-tauri/src/main.rs** - Entry point that calls the lib

### Key Tauri Commands (Rust → JS)
| Command | Description |
|---------|-------------|
| `load_profiles` | Load encrypted profiles from config dir |
| `save_profiles` | Save profiles (creates backup first) |
| `export_profiles` | Export profiles as JSON |
| `import_profiles` | Import profiles (supports merge mode) |
| `test_connection` | Test API connection with provided credentials |
| `apply_config` | Apply selected profile to ~/.claude/settings.json |
| `get_autostart_enabled` | Check if autostart is enabled |
| `set_autostart` | Enable/disable autostart |

## Storage & Security

- **Config location**: `~/.config/claude-key-switch/` (macOS)
- **Encrypted profiles**: `~/.config/claude-key-switch/profiles.enc` (AES-256-GCM)
- **Plaintext backup**: `~/.config/claude-key-switch/profiles.json`
- **Claude settings**: `~/.claude/settings.json`
- **Encryption key**: Derived from machine ID + salt using SHA-256

The app uses AES-256-GCM encryption with a machine-specific key. The encryption key is derived from the machine's unique ID, making the encrypted profiles only accessible on the same machine.

## System Integration

- **System tray**: Click to show window, right-click for menu (显示窗口/退出)
- **Window close**: Minimizes to tray instead of quitting
- **Autostart**: Uses tauri-plugin-autostart (MacOS LaunchAgent)

## File Structure

```
dex-desktop/
├── src/                    # React frontend
│   ├── App.tsx            # Main UI component (~1000 lines)
│   ├── index.css          # TailwindCSS + custom styles
│   └── main.tsx           # React entry point
├── src-tauri/             # Rust backend
│   ├── src/
│   │   ├── lib.rs        # All Tauri commands
│   │   └── main.rs       # Entry point
│   ├── Cargo.toml        # Rust dependencies
│   ├── tauri.conf.json   # Tauri configuration
│   └── capabilities/     # Tauri permissions
├── tailwind.config.js     # TailwindCSS config
├── vite.config.ts         # Vite config
└── tsconfig.json          # TypeScript config
```

## Dependencies

### Frontend
- React 18, React DOM 18
- @tauri-apps/api, @tauri-apps/plugin-dialog, @tauri-apps/plugin-fs
- TailwindCSS 3, PostCSS, Autoprefixer
- Vite 6, TypeScript 5.6

### Backend (Rust)
- tauri 2 (with tray-icon feature)
- tauri-plugin-shell, tauri-plugin-dialog, tauri-plugin-fs, tauri-plugin-autostart
- aes-gcm (encryption), sha2, base64
- reqwest (HTTP client for connection testing)
- dirs, machine-uid

## 设计系统

开发 UI 组件时，使用 dex-design-system skill 提供的设计系统和组件规范。