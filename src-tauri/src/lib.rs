use aes_gcm::{
    aead::{Aead, KeyInit},
    Aes256Gcm, Nonce,
};
use base64::{engine::general_purpose::STANDARD as BASE64, Engine};
use rand::Rng;
use reqwest::blocking::Client;
use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};
use std::fs;
use std::path::PathBuf;
use std::time::Duration;
use tauri::Manager;

fn get_config_dir() -> PathBuf {
    let config_dir = dirs::config_dir()
        .unwrap_or_else(|| PathBuf::from("."))
        .join("claude-key-switch");
    fs::create_dir_all(&config_dir).ok();
    config_dir
}

fn get_backup_dir() -> PathBuf {
    let backup_dir = get_config_dir().join("backups");
    fs::create_dir_all(&backup_dir).ok();
    backup_dir
}

fn get_config_path() -> PathBuf {
    get_config_dir().join("profiles.enc")
}

fn get_plain_config_path() -> PathBuf {
    get_config_dir().join("profiles.json")
}

fn get_claude_settings_path() -> Option<PathBuf> {
    dirs::home_dir().map(|h| h.join(".claude").join("settings.json"))
}

#[tauri::command]
fn get_claude_config_dir() -> Option<String> {
    dirs::home_dir().map(|h| h.join(".claude").to_string_lossy().to_string())
}

#[derive(Serialize, Deserialize, Clone, Debug, Default)]
struct CurrentConfig {
    auth_token: Option<String>,
    base_url: Option<String>,
    model: Option<String>,
}

#[derive(Serialize, Deserialize, Debug)]
struct GetCurrentConfigResult {
    exists: bool,
    config: Option<CurrentConfig>,
}

#[tauri::command]
fn get_current_config() -> Result<GetCurrentConfigResult, String> {
    let settings_path = get_claude_settings_path();

    match settings_path {
        Some(path) if path.exists() => {
            let content = fs::read_to_string(&path).map_err(|e| e.to_string())?;
            let settings: serde_json::Value = serde_json::from_str(&content).unwrap_or(serde_json::json!({}));

            let env = settings.get("env");
            let auth_token = env.and_then(|e| e.get("ANTHROPIC_AUTH_TOKEN")).and_then(|v| v.as_str()).map(|s| s.to_string());
            let base_url = env.and_then(|e| e.get("ANTHROPIC_BASE_URL")).and_then(|v| v.as_str()).map(|s| s.to_string());
            let model = env.and_then(|e| e.get("ANTHROPIC_MODEL")).and_then(|v| v.as_str()).map(|s| s.to_string());

            let has_config = auth_token.is_some() || base_url.is_some() || model.is_some();

            Ok(GetCurrentConfigResult {
                exists: has_config,
                config: Some(CurrentConfig {
                    auth_token,
                    base_url,
                    model,
                }),
            })
        }
        _ => Ok(GetCurrentConfigResult {
            exists: false,
            config: None,
        }),
    }
}

fn get_machine_key() -> Vec<u8> {
    // Generate a key from machine ID + salt
    let machine_id = machine_uid::get().unwrap_or_else(|_| "default-salt".to_string());
    let salt = "claude-key-switch-v1-salt";
    let mut hasher = Sha256::new();
    hasher.update(machine_id.as_bytes());
    hasher.update(salt.as_bytes());
    hasher.finalize().to_vec()
}

fn encrypt_data(data: &str) -> Result<String, String> {
    let key = get_machine_key();
    let key_array: [u8; 32] = key
        .try_into()
        .map_err(|_| "Failed to create key".to_string())?;

    let cipher = Aes256Gcm::new_from_slice(&key_array)
        .map_err(|e| format!("Failed to create cipher: {}", e))?;

    let mut rng = rand::thread_rng();
    let nonce_bytes: [u8; 12] = rng.gen();
    let nonce = Nonce::from_slice(&nonce_bytes);

    let ciphertext = cipher
        .encrypt(nonce, data.as_bytes())
        .map_err(|e| format!("Encryption failed: {}", e))?;

    // Format: base64(nonce + ciphertext)
    let mut combined = nonce_bytes.to_vec();
    combined.extend(ciphertext);

    Ok(BASE64.encode(combined))
}

fn decrypt_data(encrypted: &str) -> Result<String, String> {
    let key = get_machine_key();
    let key_array: [u8; 32] = key
        .try_into()
        .map_err(|_| "Failed to create key".to_string())?;

    let cipher = Aes256Gcm::new_from_slice(&key_array)
        .map_err(|e| format!("Failed to create cipher: {}", e))?;

    let combined = BASE64
        .decode(encrypted)
        .map_err(|e| format!("Base64 decode failed: {}", e))?;

    if combined.len() < 12 {
        return Err("Invalid encrypted data".to_string());
    }

    let (nonce_bytes, ciphertext) = combined.split_at(12);
    let nonce = Nonce::from_slice(nonce_bytes);

    let plaintext = cipher
        .decrypt(nonce, ciphertext)
        .map_err(|e| format!("Decryption failed: {}", e))?;

    String::from_utf8(plaintext).map_err(|e| format!("UTF-8 decode failed: {}", e))
}

fn create_backup() -> Result<(), String> {
    let plain_path = get_plain_config_path();
    if !plain_path.exists() {
        return Ok(());
    }

    let backup_dir = get_backup_dir();
    let timestamp = chrono_lite_timestamp();
    let backup_path = backup_dir.join(format!("profiles_backup_{}.json", timestamp));

    // Copy current plain config to backup
    if plain_path.exists() {
        fs::copy(&plain_path, &backup_path).map_err(|e| format!("Backup failed: {}", e))?;
    }

    // Keep only 5 most recent backups
    let mut backups: Vec<_> = fs::read_dir(&backup_dir)
        .map_err(|e| e.to_string())?
        .filter_map(|e| e.ok())
        .filter(|e| {
            e.file_name()
                .to_string_lossy()
                .starts_with("profiles_backup_")
        })
        .collect();

    backups.sort_by_key(|e| e.path());
    backups.reverse();

    for backup in backups.iter().skip(5) {
        let _ = fs::remove_file(backup.path());
    }

    Ok(())
}

fn chrono_lite_timestamp() -> String {
    use std::time::{SystemTime, UNIX_EPOCH};
    let duration = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap_or_default();
    format!("{}", duration.as_secs())
}

#[derive(Serialize, Deserialize, Clone, Debug)]
struct ClaudeSettings {
    #[serde(rename = "env", default)]
    env: Option<EnvConfig>,
    #[serde(flatten)]
    other: serde_json::Value,
}

#[derive(Serialize, Deserialize, Clone, Debug, Default)]
struct EnvConfig {
    #[serde(rename = "ANTHROPIC_AUTH_TOKEN", default)]
    auth_token: Option<String>,
    #[serde(rename = "ANTHROPIC_BASE_URL", default)]
    base_url: Option<String>,
    #[serde(rename = "ANTHROPIC_MODEL", default)]
    model: Option<String>,
}

#[derive(Serialize, Deserialize, Debug, Clone, PartialEq)]
#[serde(rename_all = "lowercase")]
enum ConfigScope {
    Global,
    Project,
}

#[derive(Serialize, Deserialize, Debug)]
struct ConnectionTestResult {
    success: bool,
    message: String,
}

#[tauri::command]
fn load_profiles() -> Result<String, String> {
    let path = get_config_path();
    let plain_path = get_plain_config_path();

    // Try encrypted file first
    if path.exists() {
        let encrypted = fs::read_to_string(&path).map_err(|e| e.to_string())?;
        if !encrypted.is_empty() {
            match decrypt_data(&encrypted) {
                Ok(decrypted) => {
                    // Also save plain text for backup
                    let _ = fs::write(&plain_path, &decrypted);
                    return Ok(decrypted);
                }
                Err(_) => {
                    // Fall through to try plain file
                }
            }
        }
    }

    // Fall back to plain file
    if plain_path.exists() {
        let content = fs::read_to_string(&plain_path).map_err(|e| e.to_string())?;
        if !content.is_empty() {
            // Encrypt and save
            if let Ok(encrypted) = encrypt_data(&content) {
                let _ = fs::write(&path, encrypted);
            }
            return Ok(content);
        }
    }

    Ok("[]".to_string())
}

#[tauri::command]
fn save_profiles(profiles: String) -> Result<(), String> {
    // Create backup before saving
    create_backup()?;

    let path = get_config_path();
    let plain_path = get_plain_config_path();

    // Save plain text for backup
    fs::write(&plain_path, &profiles).map_err(|e| e.to_string())?;

    // Encrypt and save
    let encrypted = encrypt_data(&profiles)?;
    fs::write(&path, &encrypted).map_err(|e| e.to_string())
}

#[tauri::command]
fn test_connection(auth_token: String, base_url: String, model: String) -> Result<ConnectionTestResult, String> {
    let client = Client::builder()
        .timeout(Duration::from_secs(10))
        .build()
        .map_err(|e| format!("Failed to create HTTP client: {}", e))?;

    // Trim trailing slash
    let base_url = base_url.trim_end_matches('/');

    // Use /v1/messages API to test connection (works with Alibaba Cloud and other providers)
    let url = format!("{}/v1/messages", base_url);

    let request_body = serde_json::json!({
        "model": model,
        "max_tokens": 1,
        "messages": [
            {"role": "user", "content": "Hi"}
        ]
    });

    let response = client
        .post(&url)
        .header("Authorization", format!("Bearer {}", auth_token))
        .header("anthropic-version", "2023-06-01")
        .header("Content-Type", "application/json")
        .json(&request_body)
        .send();

    match response {
        Ok(resp) => {
            let status = resp.status();
            let body = resp.text().unwrap_or_default();

            if status.is_success() {
                Ok(ConnectionTestResult {
                    success: true,
                    message: "连接成功!".to_string(),
                })
            } else if status.as_u16() == 401 || status.as_u16() == 403 {
                // Auth errors - connection works but credentials may be wrong
                Ok(ConnectionTestResult {
                    success: false,
                    message: format!("认证失败，请检查 Token: HTTP {}", status),
                })
            } else if status.as_u16() == 405 {
                Ok(ConnectionTestResult {
                    success: false,
                    message: "API 不支持此接口，请检查 Base URL 是否正确".to_string(),
                })
            } else {
                // Other errors - connection works but something else is wrong
                let msg = if body.len() > 200 {
                    format!("HTTP {}: {}", status, &body[..200])
                } else {
                    format!("HTTP {}: {}", status, body)
                };
                Ok(ConnectionTestResult {
                    success: false,
                    message: msg,
                })
            }
        }
        Err(e) => Ok(ConnectionTestResult {
            success: false,
            message: format!("连接失败: {}", e),
        }),
    }
}

#[tauri::command]
fn apply_config(auth_token: String, base_url: String, model: String, scope: String, project_path: Option<String>) -> Result<String, String> {
    let settings_path = if scope == "project" {
        // For project scope, use user-selected directory or current directory
        let project_dir = project_path
            .map(PathBuf::from)
            .or_else(|| std::env::current_dir().ok())
            .ok_or_else(|| "Cannot determine project directory".to_string())?;

        project_dir.join(".claude").join("settings.json")
    } else {
        // Global scope
        get_claude_settings_path()
            .ok_or_else(|| "Cannot find home directory".to_string())?
    };

    // Read existing settings or create new
    let settings: serde_json::Value = if settings_path.exists() {
        let content = fs::read_to_string(&settings_path)
            .map_err(|e| format!("Failed to read settings: {}", e))?;
        serde_json::from_str(&content).unwrap_or(serde_json::json!({}))
    } else {
        // Ensure .claude directory exists
        if let Some(parent) = settings_path.parent() {
            fs::create_dir_all(parent).ok();
        }
        serde_json::json!({})
    };

    // Update env section
    let mut settings = settings;
    let mut env = settings.get("env").cloned().unwrap_or(serde_json::json!({}));

    if let Some(obj) = env.as_object_mut() {
        obj.insert("ANTHROPIC_AUTH_TOKEN".to_string(), serde_json::json!(auth_token));
        obj.insert("ANTHROPIC_BASE_URL".to_string(), serde_json::json!(base_url));
        obj.insert("ANTHROPIC_MODEL".to_string(), serde_json::json!(model));
    } else {
        env = serde_json::json!({
            "ANTHROPIC_AUTH_TOKEN": auth_token,
            "ANTHROPIC_BASE_URL": base_url,
            "ANTHROPIC_MODEL": model
        });
    }

    settings["env"] = env;

    // Write back
    let json = serde_json::to_string_pretty(&settings)
        .map_err(|e| format!("Failed to serialize: {}", e))?;

    fs::write(&settings_path, json)
        .map_err(|e| format!("Failed to write settings: {}", e))?;

    let scope_label = if scope == "project" { "项目" } else { "全局" };
    Ok(format!("配置已应用到{} {:?}", scope_label, settings_path))
}

#[tauri::command]
fn get_autostart_enabled(app: tauri::AppHandle) -> Result<bool, String> {
    use tauri_plugin_autostart::ManagerExt;
    let manager = app.autolaunch();
    manager.is_enabled().map_err(|e| e.to_string())
}

#[tauri::command]
fn set_autostart(app: tauri::AppHandle, enabled: bool) -> Result<(), String> {
    use tauri_plugin_autostart::ManagerExt;
    let manager = app.autolaunch();

    if enabled {
        manager.enable().map_err(|e| e.to_string())?;
    } else {
        manager.disable().map_err(|e| e.to_string())?;
    }
    Ok(())
}

#[tauri::command]
fn get_backup_list() -> Result<Vec<String>, String> {
    let backup_dir = get_backup_dir();

    let mut backups: Vec<String> = fs::read_dir(&backup_dir)
        .map_err(|e| e.to_string())?
        .filter_map(|e| e.ok())
        .filter(|e| {
            e.file_name()
                .to_string_lossy()
                .starts_with("profiles_backup_")
        })
        .map(|e| e.file_name().to_string_lossy().to_string())
        .collect();

    backups.sort_by(|a, b| b.cmp(a)); // Sort descending
    Ok(backups)
}

#[tauri::command]
fn restore_backup(backup_name: String) -> Result<String, String> {
    let backup_path = get_backup_dir().join(&backup_name);

    if !backup_path.exists() {
        return Err("Backup file not found".to_string());
    }

    let content = fs::read_to_string(&backup_path).map_err(|e| e.to_string())?;
    save_profiles(content.clone())?;
    Ok(content)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_autostart::init(
            tauri_plugin_autostart::MacosLauncher::LaunchAgent,
            None,
        ))
        .setup(|app| {
            // Setup system tray
            use tauri::{
                menu::{Menu, MenuItem},
                tray::TrayIconBuilder,
            };

            let show_item = MenuItem::with_id(app, "show", "显示窗口", true, None::<&str>)?;
            let quit_item = MenuItem::with_id(app, "quit", "退出", true, None::<&str>)?;

            let menu = Menu::with_items(app, &[&show_item, &quit_item])?;

            let _tray = TrayIconBuilder::new()
                .menu(&menu)
                .tooltip("claude-key-switch")
                .on_menu_event(|app, event| {
                    match event.id.as_ref() {
                        "show" => {
                            if let Some(window) = app.get_webview_window("main") {
                                let _ = window.show();
                                let _ = window.set_focus();
                            }
                        }
                        "quit" => {
                            app.exit(0);
                        }
                        _ => {}
                    }
                })
                .on_tray_icon_event(|tray, event| {
                    if let tauri::tray::TrayIconEvent::Click {
                        button: tauri::tray::MouseButton::Left,
                        button_state: tauri::tray::MouseButtonState::Up,
                        ..
                    } = event
                    {
                        let app = tray.app_handle();
                        if let Some(window) = app.get_webview_window("main") {
                            let _ = window.show();
                            let _ = window.set_focus();
                        }
                    }
                })
                .build(app)?;

            // Handle window close to minimize to tray
            if let Some(window) = app.get_webview_window("main") {
                let window_clone = window.clone();
                window.on_window_event(move |event| {
                    if let tauri::WindowEvent::CloseRequested { api, .. } = event {
                        api.prevent_close();
                        let _ = window_clone.hide();
                    }
                });
            }

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            load_profiles,
            save_profiles,
            get_current_config,
            get_claude_config_dir,
            test_connection,
            apply_config,
            get_autostart_enabled,
            set_autostart,
            get_backup_list,
            restore_backup
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}