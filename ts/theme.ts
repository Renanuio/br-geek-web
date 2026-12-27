// ═══════════════════════════════════════════
//  BR-GEEK — theme (TypeScript)
//  Convertido automaticamente de theme.js
// ═══════════════════════════════════════════
/// <reference path="./types/global.d.ts" />

// ═══════════════════════════════════════════
//  BR-GEEK — THEME ENGINE (tudo em 1 arquivo!)
//  Injeta CSS + partículas via JavaScript
// ═══════════════════════════════════════════

var ThemeEngine = {
  currentTheme: "dark",

  themes: {
    dark: {
      name: "Escuro", icon: "🌙",
      bg: "#14213D", bg2: "#0f1a30",
      text: "#F4EDE0", text2: "rgba(244,237,224,0.65)", text3: "rgba(244,237,224,0.35)",
      accent: "#FF5C4D", accent2: "#FF7A6B",
      surface: "rgba(244,237,224,0.05)", border: "rgba(244,237,224,0.08)",
      inputBg: "rgba(244,237,224,0.04)", sidebarBg: "rgba(15,26,48,0.9)",
      topbarBg: "rgba(20,33,61,0.75)", cardBg: "rgba(244,237,224,0.03)",
      glass: "rgba(15,26,48,0.85)", green: "#2ECC71",
      particles: ["✦","·","✧","⋆","˚"],
      colors: ["#F4EDE0","#FF5C4D","#F4EDE0","#F4EDE0","#FF7A6B"],
      count: 25, speed: "slow", opacity: 0.25,
    },
    light: {
      name: "Claro", icon: "☀️",
      bg: "#F4EDE0", bg2: "#E8DFD0",
      text: "#14213D", text2: "rgba(20,33,61,0.65)", text3: "rgba(20,33,61,0.35)",
      accent: "#FF5C4D", accent2: "#FF7A6B",
      surface: "rgba(20,33,61,0.05)", border: "rgba(20,33,61,0.1)",
      inputBg: "rgba(20,33,61,0.04)", sidebarBg: "rgba(244,237,224,0.95)",
      topbarBg: "rgba(244,237,224,0.85)", cardBg: "rgba(20,33,61,0.03)",
      glass: "rgba(244,237,224,0.9)", green: "#27AE60",
      particles: ["✦","·","✧","⋆","◦"],
      colors: ["#14213D","#FF5C4D","#14213D","#14213D","#FF7A6B"],
      count: 20, speed: "slow", opacity: 0.15,
    },
    sepia: {
      name: "Sépia", icon: "📜",
      bg: "#2C2216", bg2: "#231A10",
      text: "#F5E6D3", text2: "rgba(245,230,211,0.65)", text3: "rgba(245,230,211,0.35)",
      accent: "#D4A574", accent2: "#E0B88A",
      surface: "rgba(212,165,116,0.08)", border: "rgba(212,165,116,0.12)",
      inputBg: "rgba(212,165,116,0.06)", sidebarBg: "rgba(44,34,22,0.9)",
      topbarBg: "rgba(44,34,22,0.8)", cardBg: "rgba(212,165,116,0.05)",
      glass: "rgba(44,34,22,0.85)", green: "#8BC34A",
      particles: ["✦","·","✧","🍂","⋆"],
      colors: ["#D4A574","#F5E6D3","#D4A574","#C4956A","#F5E6D3"],
      count: 20, speed: "slow", opacity: 0.2,
    },
    sakura: {
      name: "Sakura", icon: "🌸",
      bg: "#1A0E1E", bg2: "#120918",
      text: "#FFE4EC", text2: "rgba(255,228,236,0.65)", text3: "rgba(255,228,236,0.35)",
      accent: "#FF8FAB", accent2: "#FFB6C1",
      surface: "rgba(255,182,193,0.06)", border: "rgba(255,143,171,0.1)",
      inputBg: "rgba(255,143,171,0.05)", sidebarBg: "rgba(26,14,30,0.9)",
      topbarBg: "rgba(26,14,30,0.8)", cardBg: "rgba(255,143,171,0.04)",
      glass: "rgba(26,14,30,0.85)", green: "#69DB7C",
      particles: ["🌸","💮","✿","❀","🩷","✨"],
      colors: ["#FF8FAB","#FFB6C1","#FF8FAB","#FFC0CB","#FF69B4","#FFE4EC"],
      count: 35, speed: "medium", opacity: 0.35,
    },
    cosmic: {
      name: "Cósmico", icon: "🌌",
      bg: "#0B0620", bg2: "#080418",
      text: "#E8E0FF", text2: "rgba(232,224,255,0.65)", text3: "rgba(232,224,255,0.35)",
      accent: "#A78BFA", accent2: "#C4B5FD",
      surface: "rgba(167,139,250,0.06)", border: "rgba(167,139,250,0.1)",
      inputBg: "rgba(167,139,250,0.05)", sidebarBg: "rgba(11,6,32,0.9)",
      topbarBg: "rgba(11,6,32,0.8)", cardBg: "rgba(167,139,250,0.04)",
      glass: "rgba(11,6,32,0.85)", green: "#69DB7C",
      particles: ["⭐","✦","✧","💫","🌟","🔮"],
      colors: ["#A78BFA","#C4B5FD","#A78BFA","#8B5CF6","#DDD6FE","#A78BFA"],
      count: 40, speed: "slow", opacity: 0.35,
    },
    ocean: {
      name: "Oceano", icon: "🌊",
      bg: "#0A1628", bg2: "#071020",
      text: "#E0F2FE", text2: "rgba(224,242,254,0.65)", text3: "rgba(224,242,254,0.35)",
      accent: "#38BDF8", accent2: "#7DD3FC",
      surface: "rgba(56,189,248,0.06)", border: "rgba(56,189,248,0.1)",
      inputBg: "rgba(56,189,248,0.05)", sidebarBg: "rgba(10,22,40,0.9)",
      topbarBg: "rgba(10,22,40,0.8)", cardBg: "rgba(56,189,248,0.04)",
      glass: "rgba(10,22,40,0.85)", green: "#69DB7C",
      particles: ["🫧","💧","🌊","✨","🩵","·"],
      colors: ["#38BDF8","#7DD3FC","#38BDF8","#0EA5E9","#BAE6FD","#38BDF8"],
      count: 30, speed: "medium", opacity: 0.3,
    },
    forest: {
      name: "Floresta", icon: "🌿",
      bg: "#0A1A0F", bg2: "#07140B",
      text: "#E8F5E9", text2: "rgba(232,245,233,0.65)", text3: "rgba(232,245,233,0.35)",
      accent: "#4ADE80", accent2: "#86EFAC",
      surface: "rgba(74,222,128,0.06)", border: "rgba(74,222,128,0.1)",
      inputBg: "rgba(74,222,128,0.05)", sidebarBg: "rgba(10,26,15,0.9)",
      topbarBg: "rgba(10,26,15,0.8)", cardBg: "rgba(74,222,128,0.04)",
      glass: "rgba(10,26,15,0.85)", green: "#4ADE80",
      particles: ["🍃","🌿","☘️","🍀","✨","🌱"],
      colors: ["#4ADE80","#86EFAC","#4ADE80","#22C55E","#BBF7D0","#4ADE80"],
      count: 30, speed: "medium", opacity: 0.3,
    },
    dragon: {
      name: "Dragão", icon: "🐉",
      bg: "#1A0F05", bg2: "#140A03",
      text: "#FFF8E1", text2: "rgba(255,248,225,0.65)", text3: "rgba(255,248,225,0.35)",
      accent: "#FBBF24", accent2: "#FCD34D",
      surface: "rgba(251,191,36,0.06)", border: "rgba(251,191,36,0.1)",
      inputBg: "rgba(251,191,36,0.05)", sidebarBg: "rgba(26,15,5,0.9)",
      topbarBg: "rgba(26,15,5,0.8)", cardBg: "rgba(251,191,36,0.04)",
      glass: "rgba(26,15,5,0.85)", green: "#69DB7C",
      particles: ["🔥","⚡","✦","💥","🐉","✨"],
      colors: ["#FBBF24","#FCD34D","#FBBF24","#F59E0B","#FDE68A","#FB923C"],
      count: 30, speed: "fast", opacity: 0.3,
    },
    neon: {
      name: "Neon", icon: "🎮",
      bg: "#0D0D1A", bg2: "#080814",
      text: "#E0FFE8", text2: "rgba(224,255,232,0.65)", text3: "rgba(224,255,232,0.35)",
      accent: "#00FF88", accent2: "#00E5FF",
      surface: "rgba(0,255,136,0.05)", border: "rgba(0,255,136,0.1)",
      inputBg: "rgba(0,255,136,0.05)", sidebarBg: "rgba(13,13,26,0.9)",
      topbarBg: "rgba(13,13,26,0.8)", cardBg: "rgba(0,255,136,0.04)",
      glass: "rgba(13,13,26,0.85)", green: "#00FF88",
      particles: ["⚡","◆","▲","●","■","✦"],
      colors: ["#00FF88","#00E5FF","#FF0080","#00FF88","#00E5FF","#FF0080"],
      count: 35, speed: "fast", opacity: 0.25,
    },
    lavender: {
      name: "Lavanda", icon: "💜",
      bg: "#150F20", bg2: "#0F0A18",
      text: "#F3E8FF", text2: "rgba(243,232,255,0.65)", text3: "rgba(243,232,255,0.35)",
      accent: "#C084FC", accent2: "#D8B4FE",
      surface: "rgba(192,132,252,0.06)", border: "rgba(192,132,252,0.1)",
      inputBg: "rgba(192,132,252,0.05)", sidebarBg: "rgba(21,15,32,0.9)",
      topbarBg: "rgba(21,15,32,0.8)", cardBg: "rgba(192,132,252,0.04)",
      glass: "rgba(21,15,32,0.85)", green: "#69DB7C",
      particles: ["💜","✿","✧","⋆","✨","🪻"],
      colors: ["#C084FC","#D8B4FE","#C084FC","#A855F7","#E9D5FF","#C084FC"],
      count: 30, speed: "slow", opacity: 0.3,
    },
  },

  // ═══ INIT ═══
  init() {
    console.log("[THEME] Iniciando...");
    var saved = localStorage.getItem("brgeek_theme") || "dark";
    this.apply(saved, false);
  },

  // ═══ APPLY THEME (injeta CSS + partículas) ═══
  apply(themeKey, animate) {
    var theme = this.themes[themeKey];
    if (!theme) {
      console.error("[THEME] Tema não encontrado:", themeKey);
      return;
    }

    console.log("[THEME] Aplicando:", themeKey);
    this.currentTheme = themeKey;
    localStorage.setItem("brgeek_theme", themeKey);

    // Aplica data-theme
    document.documentElement.setAttribute("data-theme", themeKey);
    document.body.setAttribute("data-theme", themeKey);

    // Injeta CSS
    this.injectCSS(theme, themeKey);

    // Cria partículas
    this.createParticles(theme);

    if (animate && typeof App !== "undefined" && App.toast) {
      App.toast("success", theme.icon + " Tema " + theme.name, "Tema aplicado!");
    }
  },

  // ═══ SET THEME (alias) ═══
  setTheme(themeKey, animate) {
    this.apply(themeKey, animate !== false);
  },

  // ═══ INJECT CSS ═══
  injectCSS(theme, key) {
    // Remove style antigo
    var old = document.getElementById("theme-style");
    if (old) old.remove();

    var style = document.createElement("style");
    style.id = "theme-style";

    var accent = theme.accent;
    var accent2 = theme.accent2;

    style.textContent = "/* === THEME: " + key + " === */" +
      "body, body.fallback {" +
        "background: " + theme.bg + " !important;" +
        "background-image: none !important;" +
        "color: " + theme.text + " !important;" +
      "}" +
      "body::before {" +
        "background:" +
          "radial-gradient(ellipse at 20% 20%, " + theme.accent + "0d 0%, transparent 50%)," +
          "radial-gradient(ellipse at 80% 80%, " + theme.accent + "08 0%, transparent 50%) !important;" +
      "}" +

      /* Sidebar */
      ".sidebar {" +
        "background: " + theme.sidebarBg + " !important;" +
        "border-right-color: " + theme.border + " !important;" +
      "}" +
      ".sidebar .nav-item { color: " + theme.text3 + " !important; }" +
      ".sidebar .nav-item:hover { background: " + theme.surface + " !important; color: " + theme.text + " !important; }" +
      ".sidebar .nav-item.active { background: " + accent + "1a !important; color: " + accent + " !important; }" +
      ".sidebar .nav-item.active::before { background: " + accent + " !important; }" +
      ".logo-geek { color: " + theme.text + " !important; }" +
      ".logo-br { color: " + accent + " !important; }" +
      ".logo-dash { color: " + theme.text + "26 !important; }" +

      /* Topbar */
      ".topbar { background: " + theme.topbarBg + " !important; border-bottom-color: " + theme.border + " !important; }" +
      ".topbar-search { background: " + theme.inputBg + " !important; border-color: " + theme.border + " !important; }" +
      ".topbar-search input { color: " + theme.text + " !important; }" +
      ".topbar-search input::placeholder { color: " + theme.text3 + " !important; }" +
      ".topbar-search i { color: " + theme.text3 + " !important; }" +
      ".topbar-btn { background: " + theme.surface + " !important; border-color: " + theme.border + " !important; color: " + theme.text3 + " !important; }" +
      ".topbar-btn:hover { background: " + theme.surface + " !important; color: " + theme.text + " !important; }" +

      /* Bottom nav */
      ".bottom-nav { background: " + theme.glass + " !important; border-top-color: " + theme.border + " !important; }" +
      ".bottom-nav-item { color: " + theme.text3 + " !important; }" +
      ".bottom-nav-item.active { color: " + accent + " !important; }" +
      ".bottom-nav-create { background: " + accent + " !important; }" +

      /* Cards */
      ".card { background: " + theme.cardBg + " !important; border-color: " + theme.border + " !important; }" +

      /* Inputs */
      ".input, input[type=text], input[type=email], input[type=password], input[type=tel], input[type=date], textarea, select {" +
        "background: " + theme.inputBg + " !important;" +
        "border-color: " + theme.border + " !important;" +
        "color: " + theme.text + " !important;" +
      "}" +
      ".input::placeholder, input::placeholder, textarea::placeholder { color: " + theme.text3 + " !important; }" +

      /* Textos */
      "h1, h2, h3, h4, h5, h6 { color: " + theme.text + " !important; }" +
      "p { color: inherit; }" +

      /* Botões */
      ".btn-primary { background: " + accent + " !important; }" +
      ".btn-secondary { background: " + theme.surface + " !important; border-color: " + theme.border + " !important; color: " + theme.text + " !important; }" +

      /* Modal */
      ".modal-overlay { background: " + theme.bg + "d9 !important; }" +
      ".modal-content { background: " + theme.glass + " !important; border-color: " + theme.border + " !important; color: " + theme.text + " !important; }" +

      /* Toast */
      ".toast { background: " + theme.glass + " !important; border-color: " + theme.border + " !important; }" +
      ".toast-title { color: " + theme.text + " !important; }" +
      ".toast-message { color: " + theme.text3 + " !important; }" +

      /* Posts */
      ".post-card { background: " + theme.cardBg + " !important; border-color: " + theme.border + " !important; }" +
      ".post-content { color: " + theme.text2 + " !important; }" +
      ".post-action-btn { color: " + theme.text3 + " !important; }" +
      ".post-action-btn:hover { background: " + theme.surface + " !important; color: " + theme.text + " !important; }" +
      ".post-action-btn.liked { color: " + accent + " !important; }" +

      /* Chat */
      ".chat-search input { color: " + theme.text + " !important; }" +
      ".chat-input { background: " + theme.inputBg + " !important; border-color: " + theme.border + " !important; color: " + theme.text + " !important; }" +
      ".chat-item-name { color: " + theme.text + " !important; }" +
      ".chat-item-preview { color: " + theme.text3 + " !important; }" +
      ".chat-bubble.sent { background: " + accent + " !important; color: " + theme.bg + " !important; }" +
      ".chat-bubble.received { background: " + theme.surface + " !important; color: " + theme.text + " !important; }" +
      ".chat-send-btn { background: " + accent + " !important; }" +

      /* Skeleton */
      ".skeleton { background: " + theme.surface + " !important; }" +

      /* Scrollbar */
      "::-webkit-scrollbar-thumb { background: " + theme.text + "1a !important; }" +
      "::-webkit-scrollbar-thumb:hover { background: " + theme.text + "33 !important; }" +

      /* Selection */
      "::selection { background: " + accent + " !important; color: " + theme.bg + " !important; }" +

      /* Focus */
      "*:focus-visible { outline-color: " + accent + " !important; }" +

      /* Particles */
      ".theme-particles { position: fixed; inset: 0; z-index: 1; pointer-events: none; overflow: hidden; }" +
      ".theme-particle { position: absolute; opacity: 0; user-select: none; will-change: transform, opacity; }" +
      "@keyframes tf1 { 0%{opacity:0;transform:translateY(110vh) rotate(0deg) scale(.5)} 10%{opacity:var(--po,.3)} 90%{opacity:var(--po,.3)} 100%{opacity:0;transform:translateY(-10vh) rotate(var(--pr,360deg)) scale(1)} }" +
      "@keyframes tf2 { 0%{opacity:0;transform:translate(0,0) rotate(0deg) scale(.3)} 20%{opacity:var(--po,.3)} 80%{opacity:var(--po,.3)} 100%{opacity:0;transform:translate(var(--pdx,200px),var(--pdy,-300px)) rotate(var(--pr,360deg)) scale(1.2)} }" +
      "@keyframes tf3 { 0%{opacity:0;transform:translateY(110vh) scale(.3);filter:blur(4px)} 20%{opacity:var(--po,.4);filter:blur(0)} 50%{filter:blur(2px) brightness(1.5)} 80%{opacity:var(--po,.4);filter:blur(0)} 100%{opacity:0;transform:translateY(-10vh) scale(1);filter:blur(4px)} }" +
      "@keyframes tf4 { 0%{opacity:0;transform:translateX(-10vw) translateY(var(--py,50vh)) rotate(0deg)} 15%{opacity:var(--po,.25)} 85%{opacity:var(--po,.25)} 100%{opacity:0;transform:translateX(110vw) translateY(var(--py,50vh)) rotate(var(--pr,720deg))} }" +

      /* Settings specific */
      "#settings-content { color: " + theme.text + " !important; }" +
      "#settings-content * { color: inherit; }" +
      "#settings-content h3 { color: " + theme.text + " !important; }" +

      /* Auth page */
      ".auth-form-container { background: " + theme.bg2 + " !important; border: 1px solid " + theme.border + " !important; }" +
      ".auth-form-title { color: " + theme.text + " !important; }" +
      ".auth-form-subtitle { color: " + theme.text3 + " !important; }" +
      ".auth-input-wrap { background: " + theme.inputBg + " !important; border-color: " + theme.border + " !important; }" +
      ".auth-input-wrap input { color: " + theme.text + " !important; }" +
      ".auth-submit { background: " + accent + " !important; color: " + theme.bg + " !important; }" +
      ".auth-footer { color: " + theme.text3 + " !important; }" +
      ".auth-footer a { color: " + accent + " !important; }" +
      ".auth-hero-title { color: " + theme.text + " !important; }" +
      ".auth-hero-title span { color: " + accent + " !important; }" +
      ".auth-hero-subtitle { color: " + theme.text2 + " !important; }" +
      ".auth-hero-stat-value { color: " + theme.text + " !important; }" +
      ".auth-hero-stat-label { color: " + theme.text3 + " !important; }" +
      ".auth-hero-stat { background: " + theme.surface + " !important; border-color: " + theme.border + " !important; }";

    document.head.appendChild(style);
  },

  // ═══ CREATE PARTICLES ═══
  createParticles(theme) {
    var old = document.getElementById("theme-particles");
    if (old) old.remove();

    var container = document.createElement("div");
    container.id = "theme-particles";
    container.className = "theme-particles";
    document.body.appendChild(container);

    var isMobile = window.innerWidth <= 768;
    var count = isMobile ? Math.floor(theme.count * 0.5) : theme.count;

    var anims = ["tf1", "tf1", "tf2", "tf3", "tf4"];
    var speeds = { slow: [15, 30], medium: [10, 22], fast: [6, 15] };
    var speedRange = speeds[theme.speed] || speeds.medium;

    for (var i = 0; i < count; i++) {
      var el = document.createElement("div");
      el.className = "theme-particle";

      var symbol = theme.particles[i % theme.particles.length];
      var color = theme.colors[i % theme.colors.length];

      el.textContent = symbol;
      (el as HTMLElement).style.color = color;
      (el as HTMLElement).style.left = (Math.random() * 100) + "%";
      (el as HTMLElement).style.fontSize = (12 + Math.random() * 22) + "px";

      var opacity = theme.opacity * (0.6 + Math.random() * 0.4);
      el.style.setProperty("--po", opacity);

      var duration = speedRange[0] + Math.random() * (speedRange[1] - speedRange[0]);
      var anim = anims[Math.floor(Math.random() * anims.length)];

      (el as HTMLElement).style.animation = anim + " " + duration + "s linear " + (Math.random() * duration * 0.8) + "s infinite";

      el.style.setProperty("--pr", (Math.random() * 720 - 360) + "deg");
      el.style.setProperty("--pdx", (Math.random() * 400 - 200) + "px");
      el.style.setProperty("--pdy", (Math.random() * -400 - 100) + "px");
      el.style.setProperty("--py", (Math.random() * 80 + 10) + "vh");

      if (Math.random() > 0.7) {
        (el as HTMLElement).style.filter = "blur(" + (1 + Math.random() * 2) + "px)";
      }

      container.appendChild(el);
    }

    console.log("[THEME] " + count + " partículas criadas");
  },

  // ═══ CLEANUP ═══
  destroy() {
    var c = document.getElementById("theme-particles");
    if (c) c.remove();
    var s = document.getElementById("theme-style");
    if (s) s.remove();
  },
};