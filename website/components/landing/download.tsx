"use client";

const PLATFORMS = [
  {
    name: "macOS",
    subtext: "Apple Silicon & Intel",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z" />
      </svg>
    ),
    href: "https://github.com/nicemango/claude-key-switch/releases/latest/download/claude-key-switch_1.0.0_aarch64.dmg",
    ext: ".dmg",
  },
  {
    name: "Windows",
    subtext: "Windows 10/11 x64",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M0 3.449L9.75 2.1v9.451H0m10.949-9.602L24 0v11.4H10.949M0 12.6h9.75v9.451L0 20.699M10.949 12.6H24V24l-12.9-1.801" />
      </svg>
    ),
    href: "https://github.com/nicemango/claude-key-switch/releases/latest/download/claude-key-switch_1.0.0_x64-setup.exe",
    ext: ".exe",
  },
];

const STATS = [
  { value: "3", label: "核心概念" },
  { value: "0", label: "云依赖" },
  { value: "100%", label: "本地运行" },
  { value: "免费", label: "永久开源" },
];

export function Download() {
  return (
    <section
      id="download"
      className="px-6 pb-24 max-w-5xl mx-auto"
      aria-labelledby="download-heading"
    >
      {/* Divider */}
      <div
        className="w-full h-px mb-24"
        style={{
          background: "linear-gradient(90deg, transparent 0%, rgba(99,102,241,0.20) 50%, transparent 100%)",
        }}
        aria-hidden="true"
      />

      {/* CTA block */}
      <div
        className="relative overflow-hidden rounded-3xl p-10 md:p-16 text-center"
        style={{
          background: "linear-gradient(135deg, rgba(99,102,241,0.06) 0%, rgba(139,92,246,0.04) 50%, #ffffff 100%)",
          border: "1px solid rgba(99,102,241,0.14)",
          boxShadow: "0 2px 8px rgba(99,102,241,0.06), 0 8px 32px rgba(0,0,0,0.04)",
        }}
      >
        {/* Top glow */}
        <div
          className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-40 pointer-events-none"
          style={{
            background: "radial-gradient(ellipse at center top, rgba(99,102,241,0.12) 0%, transparent 70%)",
          }}
          aria-hidden="true"
        />

        <div className="relative z-10">
          <p
            className="text-sm font-medium mb-4 tracking-widest uppercase"
            style={{ color: "#6366f1" }}
          >
            立即下载
          </p>
          <h2
            id="download-heading"
            className="text-3xl md:text-4xl font-semibold tracking-tight text-balance mb-4"
            style={{ color: "#0f0f14" }}
          >
            告别配置混乱，从现在开始
          </h2>
          <p
            className="text-sm mb-10 max-w-md mx-auto leading-relaxed"
            style={{ color: "rgba(0,0,0,0.46)" }}
          >
            免费、开源、本地运行。支持 macOS、Windows，无需注册，下载即用。
          </p>

          {/* Platform download buttons */}
          <div className="flex flex-wrap justify-center gap-3 mb-12">
            {PLATFORMS.map((p) => (
              <a
                key={p.name}
                href={p.href}
                className="group flex items-center gap-3 px-5 py-3 rounded-xl transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
                style={{
                  background: "#ffffff",
                  border: "1px solid rgba(0,0,0,0.09)",
                  color: "#0f0f14",
                  boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
                }}
                aria-label={`下载 ${p.name} 版本 (${p.ext})`}
              >
                <span style={{ color: "rgba(0,0,0,0.38)" }} aria-hidden="true">
                  {p.icon}
                </span>
                <div className="text-left">
                  <div className="text-sm font-semibold leading-tight">{p.name}</div>
                  <div className="text-[11px] leading-tight" style={{ color: "rgba(0,0,0,0.38)" }}>
                    {p.subtext}
                  </div>
                </div>
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="rgba(99,102,241,0.50)"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="ml-2"
                  aria-hidden="true"
                >
                  <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
                  <polyline points="7 10 12 15 17 10" />
                  <line x1="12" y1="15" x2="12" y2="3" />
                </svg>
              </a>
            ))}
          </div>

          {/* Stats */}
          <div
            className="grid grid-cols-2 md:grid-cols-4 gap-px rounded-2xl overflow-hidden"
            style={{ background: "rgba(0,0,0,0.07)" }}
          >
            {STATS.map((s) => (
              <div
                key={s.label}
                className="flex flex-col items-center justify-center gap-1 py-5 px-4"
                style={{ background: "#fafafe" }}
              >
                <span
                  className="text-2xl font-bold tabular-nums"
                  style={{
                    background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    backgroundClip: "text",
                  }}
                >
                  {s.value}
                </span>
                <span className="text-xs" style={{ color: "rgba(0,0,0,0.40)" }}>
                  {s.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
