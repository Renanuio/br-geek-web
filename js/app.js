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
      if (typeof UserProfile !== "undefined") this.pages.profile = UserProfile;
      if (typeof FavoritesPage !== "undefined") this.pages.favorites = FavoritesPage;
      if (typeof CreatePage !== "undefined") this.pages.create = CreatePage;
      if (typeof CommunityPage !== "undefined") this.pages.community = CommunityPage;
      if (typeof MessagesPage !== "undefined") this.pages.messages = MessagesPage;
      if (typeof SettingsPage !== "undefined") this.pages.settings = SettingsPage;
      if (typeof ShopPage !== "undefined") this.pages.shop = ShopPage;
      if (typeof AdminDashboard !== "undefined") this.pages.admin = AdminDashboard;
      if (typeof FeedPage !== "undefined") this.pages.feed = FeedPage;
      if (typeof FramesPage !== "undefined") this.pages.frames = FramesPage;
      if (typeof WorkDetailPage !== "undefined") this.pages.work = WorkDetailPage;
      if (typeof RoomsPage !== "undefined") this.pages.rooms = RoomsPage;
if (typeof RoomViewPage !== "undefined") this.pages.room = RoomViewPage;
            if (typeof Notifications !== "undefined") {
        var bellContainer = document.getElementById("notif-bell-container");
        if (bellContainer) {
          bellContainer.innerHTML = Notifications.renderBellHTML();
          console.log("[NOTIF] Sino injetado na topbar ✓");
        } else {
          console.warn("[NOTIF] Elemento notif-bell-container não encontrado!");
        }
        Notifications.init();
      }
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
            <a href="#/favorites" class="nav-item"><i class="ph ph-heart"></i><span>Favoritos</span></a>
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
    // As cores de cada tema vivem só no themes.css; aqui basta marcar qual está ativo.
    var temas = ["dark","light","sepia","sakura","cosmic","ocean","forest","dragon","neon","lavender"];
    if (temas.indexOf(key) < 0) key = "dark";

    document.documentElement.setAttribute("data-theme", key);
    if (document.body) document.body.setAttribute("data-theme", key);

    ["brgeek-theme-style", "brgeek-particles"].forEach(function(id) {
      var el = document.getElementById(id);
      if (el) el.remove();
    });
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

            // Sala individual
      if (page === "room" && param) {
        if (!this.isLoggedIn()) { window.location.hash = "#/login"; return; }
        this.handleAuthAndRender("room", false);
        this.renderNav();
        var container = document.getElementById("page-container");
        if (container && typeof RoomViewPage !== "undefined") {
          container.style.opacity = "0";
          setTimeout(function() {
            container.innerHTML = RoomViewPage.render(param);
            RoomViewPage.init(param);
            container.style.opacity = "1";
            container.style.transform = "translateY(0)";
          }, 150);
        }
        this.currentPage = "room";
        return;
      }

      // Lista de salas
      if (page === "rooms") {
        if (!this.isLoggedIn()) { window.location.hash = "#/login"; return; }
        this.handleAuthAndRender("rooms", false);
        this.renderNav();
        var container = document.getElementById("page-container");
        if (container && typeof RoomsPage !== "undefined") {
          container.style.opacity = "0";
          setTimeout(function() {
            container.innerHTML = RoomsPage.render();
            RoomsPage.init();
            container.style.opacity = "1";
            container.style.transform = "translateY(0)";
            window.scrollTo({ top: 0, behavior: "smooth" });
          }, 150);
        }
        this.currentPage = "rooms";
        return;
      }

      // Favoritos
      if (page === "favorites") {
        if (!this.isLoggedIn()) { window.location.hash = "#/login"; return; }
        this.handleAuthAndRender("favorites", false);
        this.renderNav();
        var container = document.getElementById("page-container");
        if (container && typeof FavoritesPage !== "undefined") {
          container.style.opacity = "0";
          container.style.transform = "translateY(20px)";
          setTimeout(function() {
            container.innerHTML = FavoritesPage.render();
            FavoritesPage.init();
            container.style.opacity = "1";
            container.style.transform = "translateY(0)";
            window.scrollTo({ top: 0, behavior: "smooth" });
          }, 150);
        } else if (container) {
          container.innerHTML = '<div style="text-align:center;padding:60px;"><h2>Página de favoritos não carregou</h2><p>Verifique se favorites.js está incluído no index.html</p></div>';
          container.style.opacity = "1";
          container.style.transform = "translateY(0)";
        }
        this.currentPage = "favorites";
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
            // Perfil próprio — usa UserProfile
      if (page === "profile") {
        if (!this.isLoggedIn()) { window.location.hash = "#/login"; return; }
        this.handleAuthAndRender("profile", false);
        this.renderNav();
        var container = document.getElementById("page-container");
        if (container && typeof UserProfile !== "undefined") {
          container.style.opacity = "0";
          container.style.transform = "translateY(20px)";
          setTimeout(function() {
            UserProfile.render(localStorage.getItem("brgeek_user_id") || "");
            container.style.opacity = "1";
            container.style.transform = "translateY(0)";
            window.scrollTo({ top: 0, behavior: "smooth" });
          }, 150);
        }
        this.currentPage = "profile";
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
      container.innerHTML = '<div style="text-align:center;padding:60px;"><i class="ph ph-wrench" style="font-size:32px;"></i><h2 style="margin:16px 0 8px;">Modo fallback</h2><p style="color:#888;margin-bottom:20px;">Alguns scripts nao carregaram.</p><a href="#/home" class="btn btn-primary">Tentar novamente</a></div>';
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

   updateTopbarAvatar: async function() {
    var userId = localStorage.getItem("brgeek_user_id");
    if (!userId) return;

    try {
      // SEMPRE busca do banco
      var profile = await Api.getProfile(userId);
      if (!profile) return;

            // Salva flag de admin no localStorage
      if (profile.is_admin) {
        localStorage.setItem("brgeek_is_admin", "true");
      } else {
        localStorage.removeItem("brgeek_is_admin");
      }

      var avatarUrl = profile.avatar || "";
      var name = profile.name || "";
      var bannerUrl = profile.banner || "";

      // Atualiza localStorage com dados FRESCOS do banco
      localStorage.setItem("brgeek_user_name", name);
      localStorage.setItem("brgeek_user_avatar", avatarUrl);
      localStorage.setItem("brgeek_user_banner", bannerUrl);

      // Atualiza avatar na topbar
      var avatarEl = document.getElementById("user-avatar");
      if (avatarEl && avatarUrl) {
        if (typeof renderFramedAvatar === "function") {
          var frame = profile.equipped_frame || "";
          avatarEl.innerHTML = renderFramedAvatar(
            typeof Utils !== "undefined" ? Utils.safeImage(avatarUrl) : avatarUrl,
            frame,
            36
          );
        } else {
          avatarEl.innerHTML = '<img src="' + avatarUrl + '" style="width:100%;height:100%;object-fit:cover;border-radius:50%;">';
        }
      }

      console.log("[APP] Avatar atualizado do banco:", name);
    } catch (e) {
      console.error("[APP] Erro ao atualizar avatar:", e);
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
        <div class="flex items-center justify-between gap-3 mb-5">
          <h3 class="text-lg font-bold">${titleOrContent}</h3>
          <button type="button" class="btn btn-ghost btn-sm btn-icon" onclick="App.closeModal()" aria-label="Fechar"><i class="ph ph-x"></i></button>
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