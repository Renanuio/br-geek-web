// ═══════════════════════════════════════════
//  BR-GEEK — APP (limpo e funcionando)
// ═══════════════════════════════════════════

// ═══ PROTEÇÃO GLOBAL CONTRA ERROS ═══
window.addEventListener("error", function(e) {
  console.error("[GLOBAL ERROR]", e.message);
  console.error("[ARQUIVO]", e.filename);
  console.error("[LINHA]", e.lineno);
  console.error("[STACK]", e.error?.stack);
});

const App = {
  currentPage: null,
  pages: {},

 async init() {
    console.log("[BR-GEEK] Iniciando...");
     if (typeof AuthRecovery !== "undefined") {
      var isRecovery = await AuthRecovery.detectRecoveryFromURL();
      if (isRecovery) {
        console.log("[APP] Modo recovery detectado, não inicializa o app normal");
        return; // NÃO continua o init normal
      }
    }

    setTimeout(function() {
      var ls = document.getElementById("loading-screen");
      if (ls) ls.classList.add("hidden");
      var app = document.getElementById("app");
      if (app) app.classList.add("loaded");
    }, 1500);

    try {
      // ═══ REGISTRA TODAS AS PÁGINAS ═══
      this.pages = {};

      if (typeof HomePage !== "undefined") this.pages.home = HomePage;
      if (typeof LibraryPage !== "undefined") this.pages.library = LibraryPage;
      if (typeof ReaderPage !== "undefined") this.pages.reader = ReaderPage;
      if (typeof ProfilePage !== "undefined") this.pages.profile = ProfilePage;
      if (typeof SearchPage !== "undefined") this.pages.search = SearchPage;
      if (typeof AuthPage !== "undefined") {
        this.pages.login = AuthPage;
        this.pages.register = AuthPage;
        this.pages.recover = AuthPage;
      }
      if (typeof CreatePage !== "undefined") this.pages.create = CreatePage;
      if (typeof CommunityPage !== "undefined") this.pages.community = CommunityPage;
      if (typeof MessagesPage !== "undefined") this.pages.messages = MessagesPage;
      if (typeof SettingsPage !== "undefined") this.pages.settings = SettingsPage;
      if (typeof ShopPage !== "undefined") this.pages.shop = ShopPage;
      if (typeof AdminDashboard !== "undefined") this.pages.admin = AdminDashboard;
      if (typeof FeedPage !== "undefined") this.pages.feed = FeedPage;
      if (typeof FramesPage !== "undefined") this.pages.frames = FramesPage;
      if (typeof WorkDetailPage !== "undefined") this.pages.work = WorkDetailPage;
      if (typeof ChapterManager !== "undefined") this.pages.chapters = ChapterManager;
      if (typeof EditProfilePage !== "undefined") this.pages["edit-profile"] = EditProfilePage;

      // Escuta chamadas recebidas
      if (typeof Calls !== "undefined") {
        Calls.listenForIncomingCalls();
      }

      // ═══ RESTAURA TEMA ═══
      App.restoreTheme();

      // ═══ RENDERIZA NAV ═══
      App.renderNav();
            // ═══ NOTIFICAÇÕES ═══
      if (typeof Notifications !== "undefined") {
        var bellContainer = document.getElementById("notif-bell-container");
        if (bellContainer) {
         // Deve estar assim:
var bellHTML = Notifications.renderBellHTML();
// E depois injeta no DOM onde quer que o sino apareça
        }
        Notifications.init();
      }

      console.log("[BR-GEEK] Páginas registradas:", Object.keys(this.pages));

      // ═══ ROUTER ═══
      window.addEventListener("hashchange", function() { App.route(); });
      this.route();

      // ═══ GLOBAL LISTENERS ═══
      this.initGlobalListeners();

    } catch (e) {
      console.error("[BR-GEEK] Erro no init:", e);
      this.showFallback();
    }
  },

  // ═══════════════════════════════════════
  //  RENDER NAV
  // ═══════════════════════════════════════
  renderNav() {
    try {
      const user = Api.getCurrentUser ? Api.getCurrentUser() : JSON.parse(localStorage.getItem("brgeek_user") || "null");

      if (!user) {
        const nav = document.getElementById("app-nav");
        if (nav) {
          nav.innerHTML = `
            <a href="#/home" class="nav-item active"><i class="ph ph-house"></i><span>Início</span></a>
            <a href="#/search" class="nav-item"><i class="ph ph-magnifying-glass"></i><span>Buscar</span></a>
            <a href="#/community" class="nav-item"><i class="ph ph-users"></i><span>Comunidade</span></a>
            <a href="#/shop" class="nav-item"><i class="ph ph-shopping-cart"></i><span>Loja</span></a>
            <a href="#/profile" class="nav-item"><i class="ph ph-user"></i><span>Perfil</span></a>
          `;
        }
        return;
      }

      const isAdmin = user.is_admin || user.role === "admin";
      const nav = document.getElementById("app-nav");
      if (!nav) return;

      nav.innerHTML = `
        <a href="#/home" class="nav-item active"><i class="ph ph-house"></i><span>Início</span></a>
        <a href="#/search" class="nav-item"><i class="ph ph-magnifying-glass"></i><span>Buscar</span></a>
        <a href="#/community" class="nav-item"><i class="ph ph-users"></i><span>Comunidade</span></a>
        <a href="#/shop" class="nav-item"><i class="ph ph-shopping-cart"></i><span>Loja</span></a>
        ${isAdmin ? `<a href="#/admin" class="nav-item"><i class="ph ph-shield-check"></i><span>Admin</span></a>` : ""}
        <a href="#/profile" class="nav-item"><i class="ph ph-user"></i><span>Perfil</span></a>
      `;
    } catch (e) {
      console.error("[NAV] Erro:", e);
    }
  },

  // ═══════════════════════════════════════
  //  RENDER IN MAIN
  // ═══════════════════════════════════════
  renderInMain(html) {
    var container = document.getElementById("page-container");
    if (!container) container = document.getElementById("main-content") || document.body;
    container.style.opacity = "0";
    container.style.transform = "translateY(20px)";

    setTimeout(function() {
      container.innerHTML = html;
      container.style.opacity = "1";
      container.style.transform = "translateY(0)";
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, 150);
  },

  // ═══════════════════════════════════════
  //  RESTAURA TEMA
  // ═══════════════════════════════════════
  restoreTheme() {
    try {
      var savedTheme = localStorage.getItem("brgeek_theme") || "dark";
      if (typeof SettingsPage !== "undefined" && SettingsPage.applyTheme) {
        SettingsPage.applyTheme(savedTheme);
        return;
      }
      App.injectThemeCSS(savedTheme);
    } catch(e) {
      console.error("[THEME] Erro:", e);
    }
  },

  // ═══════════════════════════════════════
  //  INJETA CSS DO TEMA
  // ═══════════════════════════════════════
  injectThemeCSS(key) {
    var T = {
      dark: {
        bg:"#14213D", bg2:"#0f1a30", text:"#F4EDE0", text2:"rgba(244,237,224,0.65)", text3:"rgba(244,237,224,0.35)",
        accent:"#FF5C4D", surface:"rgba(244,237,224,0.05)", border:"rgba(244,237,224,0.08)",
        inputBg:"rgba(244,237,224,0.04)", sidebarBg:"rgba(15,26,48,0.95)", topbarBg:"rgba(20,33,61,0.85)",
        cardBg:"rgba(244,237,224,0.03)", glass:"rgba(15,26,48,0.9)", green:"#2ECC71"
      },
      light: {
        bg:"#F4EDE0", bg2:"#E8DFD0", text:"#14213D", text2:"rgba(20,33,61,0.65)", text3:"rgba(20,33,61,0.35)",
        accent:"#FF5C4D", surface:"rgba(20,33,61,0.05)", border:"rgba(20,33,61,0.1)",
        inputBg:"rgba(20,33,61,0.04)", sidebarBg:"rgba(244,237,224,0.97)", topbarBg:"rgba(244,237,224,0.9)",
        cardBg:"rgba(20,33,61,0.03)", glass:"rgba(244,237,224,0.95)", green:"#27AE60"
      },
      sepia: {
        bg:"#2C2216", bg2:"#231A10", text:"#F5E6D3", text2:"rgba(245,230,211,0.65)", text3:"rgba(245,230,211,0.35)",
        accent:"#D4A574", surface:"rgba(212,165,116,0.08)", border:"rgba(212,165,116,0.12)",
        inputBg:"rgba(212,165,116,0.06)", sidebarBg:"rgba(44,34,22,0.95)", topbarBg:"rgba(44,34,22,0.85)",
        cardBg:"rgba(212,165,116,0.05)", glass:"rgba(44,34,22,0.9)", green:"#8BC34A"
      },
      sakura: {
        bg:"#1A0E1E", bg2:"#120918", text:"#FFE4EC", text2:"rgba(255,228,236,0.65)", text3:"rgba(255,228,236,0.35)",
        accent:"#FF8FAB", surface:"rgba(255,182,193,0.06)", border:"rgba(255,143,171,0.1)",
        inputBg:"rgba(255,143,171,0.05)", sidebarBg:"rgba(26,14,30,0.95)", topbarBg:"rgba(26,14,30,0.85)",
        cardBg:"rgba(255,143,171,0.04)", glass:"rgba(26,14,30,0.9)", green:"#69DB7C"
      },
      cosmic: {
        bg:"#0B0620", bg2:"#080418", text:"#E8E0FF", text2:"rgba(232,224,255,0.65)", text3:"rgba(232,224,255,0.35)",
        accent:"#A78BFA", surface:"rgba(167,139,250,0.06)", border:"rgba(167,139,250,0.1)",
        inputBg:"rgba(167,139,250,0.05)", sidebarBg:"rgba(11,6,32,0.95)", topbarBg:"rgba(11,6,32,0.85)",
        cardBg:"rgba(167,139,250,0.04)", glass:"rgba(11,6,32,0.9)", green:"#69DB7C"
      },
      ocean: {
        bg:"#0A1628", bg2:"#071020", text:"#E0F2FE", text2:"rgba(224,242,254,0.65)", text3:"rgba(224,242,254,0.35)",
        accent:"#38BDF8", surface:"rgba(56,189,248,0.06)", border:"rgba(56,189,248,0.1)",
        inputBg:"rgba(56,189,248,0.05)", sidebarBg:"rgba(10,22,40,0.95)", topbarBg:"rgba(10,22,40,0.85)",
        cardBg:"rgba(56,189,248,0.04)", glass:"rgba(10,22,40,0.9)", green:"#69DB7C"
      },
      forest: {
        bg:"#0A1A0F", bg2:"#07140B", text:"#E8F5E9", text2:"rgba(232,245,233,0.65)", text3:"rgba(232,245,233,0.35)",
        accent:"#4ADE80", surface:"rgba(74,222,128,0.06)", border:"rgba(74,222,128,0.1)",
        inputBg:"rgba(74,222,128,0.05)", sidebarBg:"rgba(10,26,15,0.95)", topbarBg:"rgba(10,26,15,0.85)",
        cardBg:"rgba(74,222,128,0.04)", glass:"rgba(10,26,15,0.9)", green:"#4ADE80"
      },
      dragon: {
        bg:"#1A0F05", bg2:"#140A03", text:"#FFF8E1", text2:"rgba(255,248,225,0.65)", text3:"rgba(255,248,225,0.35)",
        accent:"#FBBF24", surface:"rgba(251,191,36,0.06)", border:"rgba(251,191,36,0.1)",
        inputBg:"rgba(251,191,36,0.05)", sidebarBg:"rgba(26,15,5,0.95)", topbarBg:"rgba(26,15,5,0.85)",
        cardBg:"rgba(251,191,36,0.04)", glass:"rgba(26,15,5,0.9)", green:"#69DB7C"
      },
      neon: {
        bg:"#0D0D1A", bg2:"#080814", text:"#E0FFE8", text2:"rgba(224,255,232,0.65)", text3:"rgba(224,255,232,0.35)",
        accent:"#00FF88", surface:"rgba(0,255,136,0.05)", border:"rgba(0,255,136,0.1)",
        inputBg:"rgba(0,255,136,0.05)", sidebarBg:"rgba(13,13,26,0.95)", topbarBg:"rgba(13,13,26,0.85)",
        cardBg:"rgba(0,255,136,0.04)", glass:"rgba(13,13,26,0.9)", green:"#00FF88"
      },
      lavender: {
        bg:"#150F20", bg2:"#0F0A18", text:"#F3E8FF", text2:"rgba(243,232,255,0.65)", text3:"rgba(243,232,255,0.35)",
        accent:"#C084FC", surface:"rgba(192,132,252,0.06)", border:"rgba(192,132,252,0.1)",
        inputBg:"rgba(192,132,252,0.05)", sidebarBg:"rgba(21,15,32,0.95)", topbarBg:"rgba(21,15,32,0.85)",
        cardBg:"rgba(192,132,252,0.04)", glass:"rgba(21,15,32,0.9)", green:"#69DB7C"
      }
    };

    var t = T[key] || T.dark;

    document.documentElement.setAttribute("data-theme", key);
    if (document.body) document.body.setAttribute("data-theme", key);

    var oldStyle = document.getElementById("brgeek-theme-style");
    if (oldStyle) oldStyle.remove();

    var s = document.createElement("style");
    s.id = "brgeek-theme-style";
    s.textContent = [
      "body{background:"+t.bg+" !important;background-image:none !important;color:"+t.text+" !important;}",
      ".sidebar{background:"+t.sidebarBg+" !important;border-right-color:"+t.border+" !important;}",
      ".sidebar .nav-item{color:"+t.text3+" !important;}",
      ".sidebar .nav-item:hover{background:"+t.surface+" !important;color:"+t.text+" !important;}",
      ".sidebar .nav-item.active{background:"+t.accent+"1a !important;color:"+t.accent+" !important;}",
      ".logo-geek{color:"+t.text+" !important;}",
      ".logo-br{color:"+t.accent+" !important;}",
      ".topbar{background:"+t.topbarBg+" !important;border-bottom-color:"+t.border+" !important;}",
      ".topbar-search{background:"+t.inputBg+" !important;border-color:"+t.border+" !important;}",
      ".topbar-search input{color:"+t.text+" !important;}",
      ".topbar-search input::placeholder{color:"+t.text3+" !important;}",
      ".topbar-btn{background:"+t.surface+" !important;border-color:"+t.border+" !important;color:"+t.text3+" !important;}",
      ".bottom-nav{background:"+t.glass+" !important;border-top-color:"+t.border+" !important;}",
      ".bottom-nav-item{color:"+t.text3+" !important;}",
      ".bottom-nav-item.active{color:"+t.accent+" !important;}",
      ".card{background:"+t.cardBg+" !important;border-color:"+t.border+" !important;}",
      ".input,input[type=text],input[type=email],input[type=password],input[type=tel],input[type=date],textarea,select{background:"+t.inputBg+" !important;border-color:"+t.border+" !important;color:"+t.text+" !important;}",
      ".input::placeholder,input::placeholder,textarea::placeholder{color:"+t.text3+" !important;}",
      "h1,h2,h3,h4,h5,h6{color:"+t.text+" !important;}",
      ".btn-primary{background:"+t.accent+" !important;}",
      ".btn-secondary{background:"+t.surface+" !important;border-color:"+t.border+" !important;color:"+t.text+" !important;}",
      ".modal-overlay{background:"+t.bg+"d9 !important;}",
      ".modal-content{background:"+t.glass+" !important;border-color:"+t.border+" !important;color:"+t.text+" !important;}",
      ".toast{background:"+t.glass+" !important;border-color:"+t.border+" !important;}",
      ".toast-title{color:"+t.text+" !important;}",
      ".post-card{background:"+t.cardBg+" !important;border-color:"+t.border+" !important;}",
      ".post-content{color:"+t.text2+" !important;}",
      ".skeleton{background:"+t.surface+" !important;}",
      ".community-card{background:"+t.cardBg+" !important;border-color:"+t.border+" !important;}",
      ".auth-form-container{background:"+t.bg2+" !important;border:1px solid "+t.border+" !important;}",
      ".auth-input-wrap{background:"+t.inputBg+" !important;border-color:"+t.border+" !important;}",
      ".auth-input-wrap input{color:"+t.text+" !important;}",
      ".auth-submit{background:"+t.accent+" !important;}",
      ".auth-hero-title{color:"+t.text+" !important;}",
      ".auth-hero-title span{color:"+t.accent+" !important;}",
      "::selection{background:"+t.accent+" !important;color:"+t.bg+" !important;}",
      "::-webkit-scrollbar-thumb{background:"+t.text+"1a !important;}",
      ".brgeek-particles{position:fixed;inset:0;z-index:1;pointer-events:none;overflow:hidden;}",
      ".brgeek-particle{position:absolute;opacity:0;user-select:none;will-change:transform,opacity;}",
      "@keyframes bkp1{0%{opacity:0;transform:translateY(110vh) rotate(0deg) scale(.5)}10%{opacity:var(--po,.3)}90%{opacity:var(--po,.3)}100%{opacity:0;transform:translateY(-10vh) rotate(var(--pr,360deg)) scale(1)}}",
      "@keyframes bkp2{0%{opacity:0;transform:translate(0,0) rotate(0deg) scale(.3)}20%{opacity:var(--po,.3)}80%{opacity:var(--po,.3)}100%{opacity:0;transform:translate(var(--pdx,200px),var(--pdy,-300px)) rotate(var(--pr,360deg)) scale(1.2)}}",
      "@keyframes bkp3{0%{opacity:0;transform:translateY(110vh) scale(.3);filter:blur(4px)}20%{opacity:var(--po,.4);filter:blur(0)}50%{filter:blur(2px) brightness(1.5)}80%{opacity:var(--po,.4);filter:blur(0)}100%{opacity:0;transform:translateY(-10vh) scale(1);filter:blur(4px)}}",
      "@keyframes bkp4{0%{opacity:0;transform:translateX(-10vw) translateY(var(--py,50vh)) rotate(0deg)}15%{opacity:var(--po,.25)}85%{opacity:var(--po,.25)}100%{opacity:0;transform:translateX(110vw) translateY(var(--py,50vh)) rotate(var(--pr,720deg))}}"
    ].join("\n");

    document.head.appendChild(s);

    // Partículas
    var oldP = document.getElementById("brgeek-particles");
    if (oldP) oldP.remove();

    var container = document.createElement("div");
    container.id = "brgeek-particles";
    container.className = "brgeek-particles";
    document.body.appendChild(container);

    var PC = {
      dark:    { p:["✦","·","✧","⋆","˚"], c:["#F4EDE0","#FF5C4D","#F4EDE0","#F4EDE0","#FF7A6B"], n:25, spd:25 },
      light:   { p:["✦","·","✧","⋆","◦"], c:["#14213D","#FF5C4D","#14213D","#14213D","#FF7A6B"], n:20, spd:28 },
      sepia:   { p:["✦","·","✧","🍂","⋆"], c:["#D4A574","#F5E6D3","#D4A574","#C4956A","#F5E6D3"], n:20, spd:28 },
      sakura:  { p:["🌸","💮","✿","❀","🩷","✨"], c:["#FF8FAB","#FFB6C1","#FF8FAB","#FFC0CB","#FF69B4"], n:35, spd:18 },
      cosmic:  { p:["⭐","✦","✧","💫","🌟","🔮"], c:["#A78BFA","#C4B5FD","#A78BFA","#8B5CF6","#DDD6FE"], n:40, spd:28 },
      ocean:   { p:["🫧","💧","🌊","✨","🩵","·"], c:["#38BDF8","#7DD3FC","#38BDF8","#0EA5E9","#BAE6FD"], n:30, spd:20 },
      forest:  { p:["🍃","🌿","☘️","🍀","✨","🌱"], c:["#4ADE80","#86EFAC","#4ADE80","#22C55E","#BBF7D0"], n:30, spd:20 },
      dragon:  { p:["🔥","⚡","✦","💥","🐉","✨"], c:["#FBBF24","#FCD34D","#FBBF24","#F59E0B","#FDE68A"], n:30, spd:14 },
      neon:    { p:["⚡","◆","▲","●","■","✦"], c:["#00FF88","#00E5FF","#FF0080","#00FF88","#00E5FF"], n:35, spd:12 },
      lavender:{ p:["💜","✿","✧","⋆","✨","🪻"], c:["#C084FC","#D8B4FE","#C084FC","#A855F7","#E9D5FF"], n:30, spd:24 }
    };

    var pc = PC[key] || PC.dark;
    var isMobile = window.innerWidth <= 768;
    var count = isMobile ? Math.floor(pc.n * 0.5) : pc.n;
    var anims = ["bkp1","bkp1","bkp2","bkp3","bkp4"];

    for (var i = 0; i < count; i++) {
      var el = document.createElement("div");
      el.className = "brgeek-particle";
      el.textContent = pc.p[i % pc.p.length];
      el.style.color = pc.c[i % pc.c.length];
      el.style.left = (Math.random() * 100) + "%";
      el.style.fontSize = (12 + Math.random() * 22) + "px";
      el.style.setProperty("--po", (0.15 + Math.random() * 0.25));

      var anim = anims[Math.floor(Math.random() * anims.length)];
      var dur = pc.spd * (0.6 + Math.random() * 0.8);
      el.style.animation = anim + " " + dur + "s linear " + (Math.random() * dur * 0.8) + "s infinite";

      el.style.setProperty("--pr", (Math.random() * 720 - 360) + "deg");
      el.style.setProperty("--pdx", (Math.random() * 400 - 200) + "px");
      el.style.setProperty("--pdy", (Math.random() * -400 - 100) + "px");
      el.style.setProperty("--py", (Math.random() * 80 + 10) + "vh");

      if (Math.random() > 0.7) {
        el.style.filter = "blur(" + (1 + Math.random() * 2) + "px)";
      }

      container.appendChild(el);
    }

    console.log("[THEME] Tema '" + key + "' aplicado");
  },

  // ═══════════════════════════════════════
  //  ROUTER — FLUXO LIMPO
  // ═══════════════════════════════════════
  route() {
    try {
      var hash = window.location.hash || "#/home";
      var parts = hash.replace("#/", "").split("/");
      var page = parts[0] || "home";
      var param = parts[1] || "";

      console.log("[BR-GEEK] Route:", page, param);

      // ═══ ROTAS ESPECIAIS ═══

      // Admin
      if (page === "admin") {
        if (!this.isLoggedIn()) { window.location.hash = "#/login"; return; }
        if (typeof AdminPanel !== "undefined") AdminPanel.open();
        return;
      }
      
            // Notificações
      if (page === "notifications") {
        if (!this.isLoggedIn()) { window.location.hash = "#/login"; return; }
        this.handleAuthAndRender("notifications", false);
        this.renderNav();
        var container = document.getElementById("page-container");
        if (container && typeof NotificationsPage !== "undefined") {
          container.style.opacity = "0";
          container.style.transform = "translateY(20px)";
          setTimeout(function() {
            container.innerHTML = NotificationsPage.render();
            NotificationsPage.init();
            container.style.opacity = "1";
            container.style.transform = "translateY(0)";
            window.scrollTo({ top: 0, behavior: "smooth" });
          }, 150);
        }
        this.currentPage = "notifications";
        return;
      }
      // Perfil de outro usuário
      if (page === "user") {
        if (!this.isLoggedIn()) { window.location.hash = "#/login"; return; }
        this.handleAuthAndRender("user", false);
        if (typeof UserProfile !== "undefined") UserProfile.render(param);
        this.currentPage = "user";
        return;
      }

      // Salas de leitura
      if (page === "reading-rooms" || page === "rooms" || page === "salas") {
        if (!this.isLoggedIn()) { window.location.hash = "#/login"; return; }
        this.handleAuthAndRender("reading-rooms", false);
        if (typeof ReadingRooms !== "undefined") ReadingRooms.render();
        this.currentPage = "reading-rooms";
        return;
      }

      // Reset password
      if (hash === "#/reset-password") {
        if (typeof AuthRecovery !== "undefined") AuthRecovery.renderResetPasswordPage();
        return;
      }

      // Pagamentos / Premium
      if (page === "premium" || page === "plans" || page === "payments") {
        if (!this.isLoggedIn()) { window.location.hash = "#/login"; return; }
        this.handleAuthAndRender("premium", false);
        if (typeof Payments !== "undefined") Payments.render();
        this.currentPage = "premium";
        return;
      }

      // Edit profile — precisa estar logado
      if (page === "edit-profile") {
        if (!this.isLoggedIn()) { window.location.hash = "#/login"; return; }
        this.handleAuthAndRender("edit-profile", false);
        this.renderNav();
        var container = document.getElementById("page-container");
        if (container && typeof EditProfilePage !== "undefined") {
          container.style.opacity = "0";
          container.style.transform = "translateY(20px)";
          setTimeout(function() {
            container.innerHTML = EditProfilePage.render();
            EditProfilePage.init();
            container.style.opacity = "1";
            container.style.transform = "translateY(0)";
            window.scrollTo({ top: 0, behavior: "smooth" });
          }, 150);
        }
        this.currentPage = "edit-profile";
        return;
      }

      // Comunidades
      if (typeof Communities !== "undefined") {
        if (page === "communities") {
          this.handleAuthAndRender(page, false);
          Communities.render();
          this.currentPage = "communities";
          return;
        }
        if (page === "community") {
          if (param === "create") {
            this.handleAuthAndRender(page, false);
            Communities.renderCreate();
          } else if (param) {
            this.handleAuthAndRender(page, false);
            Communities.renderDetail(param);
          } else {
            window.location.hash = "#/communities";
            return;
          }
          this.currentPage = "community";
          return;
        }
      }

      // ═══ ROTAS NORMAIS ═══

      var publicPages = ["login", "register", "recover"];
      var isPublic = publicPages.indexOf(page) >= 0;

      if (!isPublic && !this.isLoggedIn()) {
        console.log("[BR-GEEK] Nao logado → login");
        window.location.hash = "#/login";
        return;
      }

      this.handleAuthAndRender(page, isPublic);
      this.renderNav();

      var container = document.getElementById("page-container");
      if (!container) {
        console.error("[BR-GEEK] page-container nao encontrado!");
        return;
      }

      container.style.opacity = "0";
      container.style.transform = "translateY(20px)";

      var self = this;

      setTimeout(function() {
        try {
          // ═══ ROTAS COM PARAM ═══
          if (page === "work" && param && typeof WorkDetailPage !== "undefined") {
            container.innerHTML = WorkDetailPage.render(param);
            if (WorkDetailPage.init) WorkDetailPage.init(param);
          }
          else if (page === "reader" && param && typeof ReaderPage !== "undefined") {
            container.innerHTML = ReaderPage.render(param);
            if (ReaderPage.init) ReaderPage.init(param);
          }
          else if (page === "chapters" && param && typeof ChapterManager !== "undefined") {
            container.innerHTML = ChapterManager.render(param);
            if (ChapterManager.init) ChapterManager.init(param);
          }
          else if (page === "episodes" && param && typeof EpisodesManager !== "undefined") {
            // EpisodesManager.render() já cuida do próprio rendering via App.renderInMain()
            container.innerHTML = '<div style="text-align:center;padding:60px;"><div style="width:28px;height:28px;border:3px solid rgba(255,255,255,0.08);border-top-color:#FF5C4D;border-radius:50%;margin:0 auto 12px;animation:spin 0.8s linear infinite;"></div><div style="color:rgba(255,255,255,0.3);font-size:13px;">Carregando...</div></div>';
            EpisodesManager.render(param);
          }

          // ═══ PÁGINAS NORMAIS ═══
          else {
            var pageHandler = App.pages[page] || App.pages.home;

            if (!pageHandler) {
              container.innerHTML = '<div style="text-align:center;padding:60px;"><h2>Pagina nao encontrada</h2></div>';
              container.style.opacity = "1";
              container.style.transform = "translateY(0)";
              return;
            }

            if (page === "login" || page === "register" || page === "recover") {
              if (typeof AuthPage !== "undefined" && AuthPage.generateStars) {
                AuthPage.generateStars();
              }
            }

            container.innerHTML = pageHandler.render(param || "");
            if (pageHandler.init) pageHandler.init(param || "");
          }

          container.style.opacity = "1";
          container.style.transform = "translateY(0)";
          window.scrollTo({ top: 0, behavior: "smooth" });

        } catch (renderErr) {
          console.error("[BR-GEEK] Erro ao renderizar:", renderErr);
          container.innerHTML = '<div style="text-align:center;padding:60px;"><h2>Erro</h2><p>' + renderErr.message + '</p><a href="#/home">Voltar</a></div>';
          container.style.opacity = "1";
          container.style.transform = "translateY(0)";
        }
      }, 150);

      this.currentPage = page;

    } catch (e) {
      console.error("[BR-GEEK] Erro no route:", e);
      this.showFallback();
    }
  },

  // ═══════════════════════════════════════
  //  HELPER: auth + UI
  // ═══════════════════════════════════════
  handleAuthAndRender(page, isPublic) {
    if (!isPublic && !this.isLoggedIn()) {
      window.location.hash = "#/login";
      return false;
    }

    var sidebar = document.getElementById("sidebar");
    var topbar = document.querySelector(".topbar");
    var bottomNav = document.getElementById("bottom-nav");

    if (sidebar) sidebar.style.display = isPublic ? "none" : "flex";
    if (topbar) topbar.style.display = isPublic ? "none" : "flex";
    if (bottomNav) bottomNav.style.display = isPublic ? "none" : "";

    var mainContent = document.getElementById("main-content");
    if (mainContent) mainContent.style.marginLeft = isPublic ? "0" : "";

    var navItems = document.querySelectorAll(".nav-item, .bottom-nav-item");
    for (var i = 0; i < navItems.length; i++) {
      navItems[i].classList.toggle("active", navItems[i].dataset.page === page);
    }

    return true;
  },

  isLoggedIn() {
    try {
      return !!localStorage.getItem("brgeek_user_id");
    } catch (e) {
      return false;
    }
  },

  showFallback() {
    var container = document.getElementById("page-container");
    if (container) {
      container.innerHTML = '<div style="text-align:center;padding:60px;"><div style="font-size:48px;">🔧</div><h2 style="margin:16px 0 8px;">Modo fallback</h2><p style="color:#888;margin-bottom:20px;">Alguns scripts nao carregaram.</p><a href="#/home" class="btn btn-primary">Tentar novamente</a></div>';
      container.style.opacity = "1";
    }
    var ls = document.getElementById("loading-screen");
    if (ls) ls.classList.add("hidden");
    var app = document.getElementById("app");
    if (app) app.classList.add("loaded");
  },

    syncEquippedItems: async function(userId) {
    if (!userId || typeof _sb === "undefined") return;
    try {
      // Só sincroniza MOLDURA e ITENS DA LOJA — NUNCA toca em avatar/banner
      var frameResult = await _sb.from("user_frames").select("frame_id").eq("user_id", userId).eq("is_equipped", true).maybeSingle();
      if (frameResult.data && frameResult.data.frame_id) {
        var frameInfo = await _sb.from("avatar_frames").select("css_class").eq("id", frameResult.data.frame_id).maybeSingle();
        if (frameInfo.data && frameInfo.data.css_class) {
          localStorage.setItem("brgeek_equipped_frame", frameInfo.data.css_class);
        } else {
          localStorage.setItem("brgeek_equipped_frame", frameResult.data.frame_id);
        }
      }

      var equippedResult = await _sb.from("user_equipped").select("*").eq("user_id", userId).maybeSingle();
      if (equippedResult.data) {
        var eq = equippedResult.data;
        if (eq.frame_id) localStorage.setItem("brgeek_equipped_shop_frame", eq.frame_id);
        if (eq.effect_id) localStorage.setItem("brgeek_equipped_effect", eq.effect_id);
        if (eq.pet_id) localStorage.setItem("brgeek_equipped_pet", eq.pet_id);
        if (eq.badge_id) localStorage.setItem("brgeek_equipped_badge", eq.badge_id);
        if (eq.theme_id) localStorage.setItem("brgeek_equipped_theme", eq.theme_id);
      }

      if (App.updateTopbarAvatar) App.updateTopbarAvatar();
      console.log("[SYNC] Itens sincronizados! ✅");
    } catch (e) {
      console.error("[SYNC] Erro:", e);
    }
  },

  // ═══════════════════════════════════════
  //  GLOBAL LISTENERS
  // ═══════════════════════════════════════
  initGlobalListeners() {
    try {
      var menuBtn = document.getElementById("menu-toggle");
      if (menuBtn) {
        menuBtn.addEventListener("click", function() {
          var sidebar = document.getElementById("sidebar");
          if (sidebar) sidebar.classList.toggle("open");
        });
      }

      var searchInput = document.getElementById("global-search");
      if (searchInput) {
        searchInput.addEventListener("keydown", function(e) {
          if (e.key === "Enter") {
            e.preventDefault();
            if (typeof Security !== "undefined" && !Security.checkRateLimit("search", 10, 60000)) {
              App.toast("warning", "Calma ai!", "Muitas buscas. Aguarde.");
              return;
            }
            var q = searchInput.value.trim();
            if (!q) return;
            if (typeof Security !== "undefined") {
              if (Security.isSQLInjection(q)) { App.toast("error", "Busca bloqueada", "Caracteres nao permitidos"); searchInput.value = ""; return; }
              if (/<[^>]*>/.test(q)) { App.toast("error", "Busca bloqueada", "HTML nao permitido"); searchInput.value = ""; return; }
              var result = Security.validateSearch(q);
              if (!result.valid) { App.toast("error", "Busca invalida", result.message); return; }
              q = result.query;
            }
            if (q.length > 100) { App.toast("error", "Busca muito longa", "Maximo 100 caracteres"); return; }
            var sanitized = (typeof Security !== "undefined") ? Security.sanitize(q) : q;
            sessionStorage.setItem("bg_search_query", sanitized);
            window.location.hash = "#/search";
          }
        });
        searchInput.addEventListener("input", function() {
          if (searchInput.value.length > 100) searchInput.value = searchInput.value.substring(0, 100);
          searchInput.value = searchInput.value.replace(/[<>]/g, "");
        });
      }

      document.addEventListener("keydown", function(e) {
        if ((e.ctrlKey || e.metaKey) && e.key === "k") {
          e.preventDefault();
          var si = document.getElementById("global-search");
          if (si) si.focus();
        }
      });

      var overlay = document.getElementById("modal-overlay");
      if (overlay) {
        overlay.addEventListener("click", function(e) {
          if (e.target.id === "modal-overlay") App.closeModal();
        });
      }

      document.addEventListener("keydown", function(e) {
        if (e.key === "Escape") App.closeModal();
      });

      document.addEventListener("dragover", function(e) { e.preventDefault(); });
      document.addEventListener("drop", function(e) {
        e.preventDefault();
        if (e.target.closest && e.target.closest('[id$="-dropzone"]')) return;
        App.toast("warning", "Upload bloqueado", "Use os botoes de upload oficiais");
      });
    } catch (e) {
      console.error("[BR-GEEK] Erro listeners:", e);
    }
  },

  // ═══════════════════════════════════════
  //  TOAST
  // ═══════════════════════════════════════
  toast(type, title, message) {
    try {
      var container = document.getElementById("toast-container");
      if (!container) return;
      var icons = { success: "ph-check-circle", error: "ph-x-circle", warning: "ph-warning", info: "ph-info" };
      var toast = document.createElement("div");
      toast.className = "toast toast-" + type;
      toast.innerHTML =
        '<div class="toast-icon"><i class="ph ' + (icons[type] || "ph-info") + '"></i></div>' +
        '<div><div class="toast-title">' + title + '</div>' +
        (message ? '<div class="toast-message">' + message + '</div>' : '') + '</div>' +
        '<div class="toast-close" onclick="this.parentElement.remove()"><i class="ph ph-x"></i></div>';
      container.appendChild(toast);
      setTimeout(function() {
        toast.style.opacity = "0";
        toast.style.transform = "translateX(100px)";
        setTimeout(function() { toast.remove(); }, 300);
      }, 4000);
    } catch (e) {
      console.log("[TOAST]", type, title, message);
    }
  },

  updateTopbarAvatar: function() {
    var container = document.getElementById("user-avatar");
    if (!container) return;
    var avatar = localStorage.getItem("brgeek_user_avatar") || "https://api.dicebear.com/9.x/adventurer/svg?seed=geek";
    var frameClass = (typeof getEquippedFrame === "function") ? getEquippedFrame() : "";
    if (frameClass && typeof renderFramedAvatar === "function") {
      container.innerHTML = renderFramedAvatar(avatar, frameClass, 36);
    } else {
      container.innerHTML = '<img src="' + avatar + '" alt="Avatar" style="width:36px;height:36px;border-radius:50%;object-fit:cover;border:2px solid rgba(255,92,77,0.4);" onerror="this.src=\'https://api.dicebear.com/9.x/adventurer/svg?seed=geek\'">';
    }
  },

  // ═══════════════════════════════════════
  //  MODAL
  // ═══════════════════════════════════════
  openModal(titleOrContent, content) {
    var overlay = document.getElementById("modal-overlay");
    var modalContent = document.getElementById("modal-content");
    if (!modalContent) return;
    if (content !== undefined) {
      modalContent.innerHTML = `
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px;">
          <div style="font-size: 18px; font-weight: 800; color: #fff;">${titleOrContent}</div>
          <button onclick="App.closeModal()" style="width: 36px; height: 36px; border-radius: 10px; border: none; background: rgba(255,255,255,0.06); color: rgba(255,255,255,0.5); cursor: pointer; display: flex; align-items: center; justify-content: center;"><i class="ph ph-x" style="font-size: 18px;"></i></button>
        </div>
        ${content}
      `;
    } else {
      modalContent.innerHTML = titleOrContent;
    }
    if (overlay) overlay.classList.remove("hidden");
  },

  closeModal() {
    var overlay = document.getElementById("modal-overlay");
    if (overlay) overlay.classList.add("hidden");
  },
};

// Função global de sincronização
function syncEquippedItems(userId) {
  if (typeof App !== "undefined" && App.syncEquippedItems) {
    App.syncEquippedItems(userId);
  }
}

// Sincroniza automaticamente ao carregar a página
document.addEventListener("DOMContentLoaded", function() {
  var userId = localStorage.getItem("brgeek_user_id");
  if (userId) {
    setTimeout(function() { syncEquippedItems(userId); }, 500);
  }
});

// Sincroniza quando volta pra aba
document.addEventListener("visibilitychange", function() {
  if (!document.hidden) {
    var userId = localStorage.getItem("brgeek_user_id");
    if (userId) { syncEquippedItems(userId); }
  }
});

// ═══ START ═══
document.addEventListener("DOMContentLoaded", function() {
  console.log("[BR-GEEK] DOM Ready");
  App.updateTopbarAvatar();
  App.init();
});