// ═══════════════════════════════════════════
//  BR-GEEK — admin-panel (TypeScript)
//  Convertido automaticamente de admin-panel.js
// ═══════════════════════════════════════════
/// <reference path="./types/global.d.ts" />

// ═══════════════════════════════════════════════════════════
//  BR-GEEK — ADMIN PANEL (totalmente separado do app)
//  Tela cheia com sidebar própria
// ═══════════════════════════════════════════════════════════

// @ts-check
const AdminPanel: Record<string, any> = {

  activeSection: "dashboard",
  isAdmin: false,

  uid: function() {
    return "id-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8);
  },

  getUser: function() {
    return {
      id: localStorage.getItem("brgeek_user_id") || "",
      name: localStorage.getItem("brgeek_user_name") || "",
      email: localStorage.getItem("brgeek_user_email") || "",
      avatar: localStorage.getItem("brgeek_user_avatar") || "https://api.dicebear.com/9.x/adventurer/svg?seed=geek1"
    };
  },

  timeAgo: function(dateStr) {
    if (!dateStr) return "";
    var diff = Date.now() - new Date(dateStr).getTime();
    if (diff < 60000) return "agora";
    if (diff < 3600000) return Math.floor(diff / 60000) + "min";
    if (diff < 86400000) return Math.floor(diff / 3600000) + "h";
    return new Date(dateStr).toLocaleDateString("pt-BR");
  },

  // ═══════════════════════════════════════
  //  CHECK ADMIN + OPEN PANEL
  // ═══════════════════════════════════════

  open: function() {
    var self = this;
    var user = this.getUser();

    _sb.from("profiles").select("is_admin").eq("id", user.id).maybeSingle().then(function(result) {
      if (!result.data || !result.data.is_admin) {
        App.toast("error", "Acesso negado", "Você não tem permissão de administrador");
        return;
      }

      self.isAdmin = true;
      self.render();
    });
  },

  // ═══════════════════════════════════════
  //  RENDER — tela cheia separada
  // ═══════════════════════════════════════

  render: function() {
    var self = this;
    var user = this.getUser();

    // Esconde o app principal completamente
    var mainEl = document.getElementById("app-main") || document.getElementById("main") || document.querySelector("main");
    if (mainEl) (mainEl as HTMLElement).style.display = "none";

    // Esconde sidebar do app
    var sidebarEl = document.getElementById("sidebar") || document.querySelector("aside");
    if (sidebarEl) (sidebarEl as HTMLElement).style.display = "none";

    // Esconde navbar do app
    var navbarEl = document.getElementById("navbar") || document.querySelector("header");
    if (navbarEl) (navbarEl as HTMLElement).style.display = "none";

    // Remove admin panel anterior se existir
    var oldPanel = document.getElementById("admin-panel-root");
    if (oldPanel) oldPanel.remove();

    // Cria o painel como overlay total
    var panel = document.createElement("div");
    panel.id = "admin-panel-root";
    (panel as HTMLElement).style.cssText = "position: fixed; inset: 0; z-index: 99999; background: #0A0C14; overflow: hidden; display: flex; font-family: 'Inter', -apple-system, sans-serif;";

    panel.innerHTML = `
      <!-- ═══════════════════════════════════
           SIDBAR DO ADMIN
           ═══════════════════════════════════ -->
      <div id="admin-sidebar" style="
        width: 260px; min-width: 260px; height: 100vh;
        background: rgba(255,255,255,0.02);
        border-right: 1px solid rgba(255,255,255,0.06);
        display: flex; flex-direction: column;
        overflow-y: auto;
      ">
        <!-- Logo + Voltar -->
        <div style="padding: 24px 20px; border-bottom: 1px solid rgba(255,255,255,0.06);">
          <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 16px;">
            <div style="width: 36px; height: 36px; border-radius: 12px; background: rgba(255,92,77,0.15); display: flex; align-items: center; justify-content: center;">
              <i class="ph ph-shield-check" style="font-size: 18px; color: #FF5C4D;"></i>
            </div>
            <div>
              <div style="font-size: 15px; font-weight: 900; color: #fff;">Admin Panel</div>
              <div style="font-size: 10px; color: rgba(255,255,255,0.25); text-transform: uppercase; letter-spacing: 1px;">BR-GEEK</div>
            </div>
          </div>

          <!-- Botão voltar pro app -->
          <button onclick="AdminPanel.close()" style="
            width: 100%; padding: 12px 16px; border: none; border-radius: 12px;
            background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.08);
            color: rgba(255,255,255,0.5); font-size: 13px; font-weight: 700;
            cursor: pointer; display: flex; align-items: center; gap: 8px;
            transition: all 0.2s;
          " onmouseover="(this as HTMLElement).style.background ='rgba(255,92,77,0.12)'; (this as HTMLElement).style.color ='#FF5C4D'; (this as HTMLElement).style.borderColor ='rgba(255,92,77,0.2)'"
             onmouseout="(this as HTMLElement).style.background ='rgba(255,255,255,0.06)'; (this as HTMLElement).style.color ='rgba(255,255,255,0.5)'; (this as HTMLElement).style.borderColor ='rgba(255,255,255,0.08)'">
            <i class="ph ph-arrow-left" style="font-size: 16px;"></i>
            Voltar pro App
          </button>
        </div>

        <!-- Menu -->
        <div style="flex: 1; padding: 16px 12px; overflow-y: auto;">
          <div style="font-size: 10px; font-weight: 800; color: rgba(255,255,255,0.15); text-transform: uppercase; letter-spacing: 1.5px; margin: 0 8px 10px;">
            Geral
          </div>
          ${this.renderMenuItems()}

          <div style="font-size: 10px; font-weight: 800; color: rgba(255,255,255,0.15); text-transform: uppercase; letter-spacing: 1.5px; margin: 20px 8px 10px;">
            Sistema
          </div>
          ${this.renderMenuItems(true)}
        </div>

        <!-- Perfil do admin -->
        <div style="padding: 16px 20px; border-top: 1px solid rgba(255,255,255,0.06);">
          <div style="display: flex; align-items: center; gap: 10px;">
            <div style="width: 36px; height: 36px; border-radius: 10px; overflow: hidden; flex-shrink: 0;">
              <img src="${user.avatar}" style="width:100%;height:100%;object-fit:cover;">
            </div>
            <div style="flex: 1; min-width: 0;">
              <div style="font-size: 12px; font-weight: 700; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${user.name || "Admin"}</div>
              <div style="font-size: 10px; color: rgba(255,255,255,0.2);">${user.email || ""}</div>
            </div>
            <div style="width: 8px; height: 8px; border-radius: 50%; background: #2ECC71;"></div>
          </div>
        </div>
      </div>

      <!-- ═══════════════════════════════════
           CONTEÚDO PRINCIPAL
           ═══════════════════════════════════ -->
      <div id="admin-content" style="
        flex: 1; height: 100vh;
        overflow-y: auto;
        background: #0D0F18;
      ">
        <!-- Topbar -->
        <div id="admin-topbar" style="
          position: sticky; top: 0; z-index: 10;
          padding: 20px 32px;
          background: rgba(13,15,24,0.9); backdrop-filter: blur(20px);
          border-bottom: 1px solid rgba(255,255,255,0.04);
          display: flex; align-items: center; justify-content: space-between;
        ">
          <div>
            <div id="admin-page-title" style="font-size: 22px; font-weight: 900; color: #fff;">Dashboard</div>
            <div id="admin-page-subtitle" style="font-size: 13px; color: rgba(255,255,255,0.25); margin-top: 2px;">Visão geral do BR-GEEK</div>
          </div>
          <div style="display: flex; align-items: center; gap: 10px;">
            <button onclick="AdminPanel.close()" style="
              padding: 10px 20px; border: 1px solid rgba(255,92,77,0.2);
              border-radius: 12px; background: rgba(255,92,77,0.08);
              color: #FF5C4D; font-size: 13px; font-weight: 700;
              cursor: pointer; display: flex; align-items: center; gap: 6px;
              transition: all 0.2s;
            " onmouseover="(this as HTMLElement).style.background ='rgba(255,92,77,0.15)'"
               onmouseout="(this as HTMLElement).style.background ='rgba(255,92,77,0.08)'">
              <i class="ph ph-arrow-left" style="font-size: 16px;"></i>
              Voltar pro App
            </button>
          </div>
        </div>

        <!-- Conteúdo -->
        <div id="admin-main" style="padding: 28px 32px;">
          <div style="text-align: center; padding: 60px; color: rgba(255,255,255,0.15);">
            <div class="spin" style="width: 28px; height: 28px; border: 3px solid rgba(255,255,255,0.08); border-top-color: #FF5C4D; border-radius: 50%; margin: 0 auto 12px;"></div>
            Carregando...
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(panel);

    // Carrega dashboard
    setTimeout(function() {
      self.loadSection("dashboard");
    }, 300);
  },

  // ═══════════════════════════════════════
  //  MENU ITEMS
  // ═══════════════════════════════════════

  renderMenuItems: function(isSystem) {
    var items = isSystem ? [
      { id: "settings",  label: "Configurações", icon: "gear",        color: "#8B5CF6" },
      { id: "logs",      label: "Logs do Sistema", icon: "file-text", color: "#6B7280" },
    ] : [
      { id: "dashboard", label: "Dashboard",     icon: "squares-four", color: "#FF5C4D" },
      { id: "users",     label: "Usuários",      icon: "users",        color: "#3B82F6" },
      { id: "content",   label: "Conteúdo",      icon: "books",        color: "#A855F7" },
      { id: "reports",   label: "Denúncias",     icon: "warning",      color: "#FFB84D" },
      { id: "communities", label: "Comunidades",  icon: "users-three",  color: "#FF8FAB" },
      { id: "broadcast", label: "Notificar Todos", icon: "megaphone",   color: "#2ECC71" },
    ];

    return items.map(function(item) {
      var active = AdminPanel.activeSection === item.id;
      return `
        <div onclick="AdminPanel.loadSection('${item.id}')" class="admin-menu-item" data-section="${item.id}" style="
          display: flex; align-items: center; gap: 10px;
          padding: 11px 14px; border-radius: 12px;
          cursor: pointer; margin-bottom: 2px;
          background: ${active ? item.color + "15" : "transparent"};
          border: 1px solid ${active ? item.color + "25" : "transparent"};
          transition: all 0.2s;
        " onmouseover="if(!this.classList.contains('active')) (this as HTMLElement).style.background ='rgba(255,255,255,0.04)'"
           onmouseout="if(!this.classList.contains('active')) (this as HTMLElement).style.background ='transparent'">
          <i class="ph ph-${item.icon}" style="font-size: 18px; color: ${active ? item.color : "rgba(255,255,255,0.3)"};"></i>
          <span style="font-size: 13px; font-weight: ${active ? "800" : "600"}; color: ${active ? item.color : "rgba(255,255,255,0.35)"};">${item.label}</span>
          ${active ? `<div style="margin-left: auto; width: 6px; height: 6px; border-radius: 50%; background: ${item.color};"></div>` : ""}
        </div>
      `;
    }).join("");
  },

  // ═══════════════════════════════════════
  //  CLOSE — volta pro app
  // ═══════════════════════════════════════

  close: function() {
    // Remove o painel
    var panel = document.getElementById("admin-panel-root");
    if (panel) panel.remove();

    // Mostra o app de volta
    var mainEl = document.getElementById("app-main") || document.getElementById("main") || document.querySelector("main");
    if (mainEl) (mainEl as HTMLElement).style.display = "";

    var sidebarEl = document.getElementById("sidebar") || document.querySelector("aside");
    if (sidebarEl) (sidebarEl as HTMLElement).style.display = "";

    var navbarEl = document.getElementById("navbar") || document.querySelector("header");
    if (navbarEl) (navbarEl as HTMLElement).style.display = "";

    // Volta pra home
    window.location.hash = "#/home";
  },

  // ═══════════════════════════════════════
  //  LOAD SECTION
  // ═══════════════════════════════════════

  loadSection: function(section) {
    this.activeSection = section;

    // Atualiza menu ativo
    document.querySelectorAll(".admin-menu-item").forEach(function(item) {
      var isActive = item.getAttribute("data-section") === section;
      var colors = {
        dashboard: "#FF5C4D", users: "#3B82F6", content: "#A855F7",
        reports: "#FFB84D", communities: "#FF8FAB", broadcast: "#2ECC71",
        settings: "#8B5CF6", logs: "#6B7280"
      };
      var color = colors[item.getAttribute("data-section")] || "#FF5C4D";

      (item as HTMLElement).style.background = isActive ? color + "15" : "transparent";
      (item as HTMLElement).style.border = isActive ? "1px solid " + color + "25" : "1px solid transparent";

      var icon = item.querySelector("i");
      if (icon) (icon as HTMLElement).style.color = isActive ? color : "rgba(255,255,255,0.3)";

      var span = item.querySelector("span");
      if (span) {
        (span as HTMLElement).style.color = isActive ? color : "rgba(255,255,255,0.35)";
        (span as HTMLElement).style.fontWeight = isActive ? "800" : "600";
      }
    });

    // Atualiza título
    var titles = {
      dashboard: { title: "Dashboard", sub: "Visão geral do BR-GEEK" },
      users: { title: "Gerenciar Usuários", sub: "Banir, deletar e moderar contas" },
      content: { title: "Gerenciar Conteúdo", sub: "Obras, posts e uploads" },
      reports: { title: "Denúncias", sub: "Conteúdo reportado por usuários" },
      communities: { title: "Gerenciar Comunidades", sub: "Aprovar, editar e moderar" },
      broadcast: { title: "Notificar Todos", sub: "Enviar notificação em massa" },
      settings: { title: "Configurações", sub: "Configurações gerais do sistema" },
      logs: { title: "Logs do Sistema", sub: "Atividade e auditoria" },
    };

    var t = titles[section] || { title: "Admin", sub: "" };
    var titleEl = document.getElementById("admin-page-title");
    var subEl = document.getElementById("admin-page-subtitle");
    if (titleEl) titleEl.textContent = t.title;
    if (subEl) subEl.textContent = t.sub;

    // Carrega conteúdo
    var main = document.getElementById("admin-main");
    if (!main) return;

    main.innerHTML = '<div style="text-align: center; padding: 60px; color: rgba(255,255,255,0.15);"><div class="spin" style="width: 28px; height: 28px; border: 3px solid rgba(255,255,255,0.08); border-top-color: #FF5C4D; border-radius: 50%; margin: 0 auto 12px;"></div>Carregando...</div>';

    switch (section) {
      case "dashboard":   this.loadDashboard(); break;
      case "users":       this.loadUsers(); break;
      case "content":     this.loadContent(); break;
      case "reports":     this.loadReports(); break;
      case "communities": this.loadCommunities(); break;
      case "broadcast":   this.loadBroadcast(); break;
      case "settings":    this.loadSettings(); break;
      case "logs":        this.loadLogs(); break;
    }
  },

  // ═══════════════════════════════════════
  //  DASHBOARD
  // ═══════════════════════════════════════

  loadDashboard: function() {
    var self = this;

    Promise.all([
      _sb.from("profiles").select("id", { count: "exact", head: true }),
      _sb.from("works").select("id", { count: "exact", head: true }),
      _sb.from("communities").select("id", { count: "exact", head: true }),
      _sb.from("posts").select("id", { count: "exact", head: true }),
      _sb.from("profiles").select("*").order("created_at", { ascending: false }).limit(5),
      _sb.from("works").select("*").order("created_at", { ascending: false }).limit(5),
    ]).then(function(results) {
      var main = document.getElementById("admin-main");
      if (!main) return;

      var totalUsers = results[0].count || 0;
      var totalWorks = results[1].count || 0;
      var totalCommunities = results[2].count || 0;
      var totalPosts = results[3].count || 0;
      var recentUsers = results[4].data || [];
      var recentWorks = results[5].data || [];

      main.innerHTML = `
        <!-- Stats Cards -->
        <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 28px;">
          ${[
            { label: "Usuários", value: totalUsers, icon: "users", color: "#3B82F6", bg: "rgba(59,130,246,0.08)" },
            { label: "Obras", value: totalWorks, icon: "books", color: "#A855F7", bg: "rgba(168,85,247,0.08)" },
            { label: "Comunidades", value: totalCommunities, icon: "users-three", color: "#FF8FAB", bg: "rgba(255,143,171,0.08)" },
            { label: "Posts", value: totalPosts, icon: "chat-circle-text", color: "#2ECC71", bg: "rgba(46,204,113,0.08)" },
          ].map(function(s) {
            return `
              <div style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.05); border-radius: 20px; padding: 24px;">
                <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px;">
                  <div style="width: 48px; height: 48px; border-radius: 14px; background: ${s.bg}; display: flex; align-items: center; justify-content: center;">
                    <i class="ph ph-${s.icon}" style="font-size: 22px; color: ${s.color};"></i>
                  </div>
                  <div style="padding: 4px 10px; border-radius: 8px; background: rgba(46,204,113,0.1); color: #2ECC71; font-size: 10px; font-weight: 800;">
                    <i class="ph ph-trend-up" style="margin-right: 2px;"></i>Ativo
                  </div>
                </div>
                <div style="font-size: 36px; font-weight: 900; color: #fff; line-height: 1;">${s.value}</div>
                <div style="font-size: 13px; color: rgba(255,255,255,0.3); margin-top: 6px;">${s.label}</div>
              </div>
            `;
          }).join("")}
        </div>

        <!-- Últimos usuários + Obras -->
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
          <!-- Últimos usuários -->
          <div style="background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.05); border-radius: 20px; padding: 24px;">
            <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 18px;">
              <div style="font-size: 16px; font-weight: 800; color: #fff;">Novos Usuários</div>
              <button onclick="AdminPanel.loadSection('users')" style="padding: 6px 14px; border: none; border-radius: 10px; background: rgba(59,130,246,0.1); color: #3B82F6; font-size: 11px; font-weight: 700; cursor: pointer;">
                Ver todos
              </button>
            </div>
            ${recentUsers.length === 0 ? `
              <div style="text-align: center; padding: 20px; color: rgba(255,255,255,0.15);">Nenhum usuário ainda</div>
            ` : recentUsers.map(function(u) {
              return `
                <div style="display: flex; align-items: center; gap: 12px; padding: 10px 0; border-bottom: 1px solid rgba(255,255,255,0.03);">
                  <div style="width: 36px; height: 36px; border-radius: 10px; overflow: hidden; flex-shrink: 0;">
                    <img src="${u.avatar || "https://api.dicebear.com/9.x/adventurer/svg?seed=" + encodeURIComponent(u.name || "user")}" style="width:100%;height:100%;object-fit:cover;">
                  </div>
                  <div style="flex: 1; min-width: 0;">
                    <div style="font-size: 13px; font-weight: 700; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${u.name || "—"}</div>
                    <div style="font-size: 11px; color: rgba(255,255,255,0.2);">@${u.username || ""}</div>
                  </div>
                  <div style="font-size: 10px; color: rgba(255,255,255,0.15);">${AdminPanel.timeAgo(u.created_at)}</div>
                </div>
              `;
            }).join("")}
          </div>

          <!-- Últimas obras -->
          <div style="background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.05); border-radius: 20px; padding: 24px;">
            <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 18px;">
              <div style="font-size: 16px; font-weight: 800; color: #fff;">Últimas Obras</div>
              <button onclick="AdminPanel.loadSection('content')" style="padding: 6px 14px; border: none; border-radius: 10px; background: rgba(168,85,247,0.1); color: #A855F7; font-size: 11px; font-weight: 700; cursor: pointer;">
                Ver todas
              </button>
            </div>
            ${recentWorks.length === 0 ? `
              <div style="text-align: center; padding: 20px; color: rgba(255,255,255,0.15);">Nenhuma obra ainda</div>
            ` : recentWorks.map(function(w) {
              return `
                <div style="display: flex; align-items: center; gap: 12px; padding: 10px 0; border-bottom: 1px solid rgba(255,255,255,0.03);">
                  <div style="width: 36px; height: 36px; border-radius: 10px; overflow: hidden; background: rgba(255,255,255,0.04); flex-shrink: 0;">
                    ${w.cover ? `<img src="${w.cover}" style="width:100%;height:100%;object-fit:cover;">` : `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;"><i class="ph ph-book" style="font-size:14px;color:rgba(255,255,255,0.1);"></i></div>`}
                  </div>
                  <div style="flex: 1; min-width: 0;">
                    <div style="font-size: 13px; font-weight: 700; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${w.title || "—"}</div>
                    <div style="font-size: 11px; color: rgba(255,255,255,0.2);">${w.content_type || ""}</div>
                  </div>
                  <div style="font-size: 10px; color: rgba(255,255,255,0.15);">${AdminPanel.timeAgo(w.created_at)}</div>
                </div>
              `;
            }).join("")}
          </div>
        </div>
      `;
    });
  },

  // ═══════════════════════════════════════
  //  USERS
  // ═══════════════════════════════════════

  loadUsers: function() {
    var self = this;

    _sb.from("profiles").select("*").order("created_at", { ascending: false }).limit(50).then(function(result) {
      var main = document.getElementById("admin-main");
      if (!main) return;

      var users = result.data || [];

      main.innerHTML = `
        <!-- Busca -->
        <div style="margin-bottom: 20px; display: flex; gap: 12px;">
          <div style="flex: 1; position: relative;">
            <i class="ph ph-magnifying-glass" style="position: absolute; left: 16px; top: 50%; transform: translateY(-50%); font-size: 18px; color: rgba(255,255,255,0.2);"></i>
            <input id="admin-search-users" placeholder="Buscar usuário por nome ou email..." oninput="AdminPanel.filterUsers(this.value)" style="
              width: 100%; padding: 14px 14px 14px 48px;
              background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.06);
              border-radius: 14px; color: #fff; font-size: 14px; outline: none;
            ">
          </div>
          <div style="padding: 14px 20px; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.06); border-radius: 14px; display: flex; align-items: center; gap: 8px;">
            <i class="ph ph-users" style="font-size: 18px; color: #3B82F6;"></i>
            <span style="font-size: 14px; font-weight: 700; color: #fff;">${users.length}</span>
            <span style="font-size: 12px; color: rgba(255,255,255,0.3);">usuários</span>
          </div>
        </div>

        <!-- Lista de usuários -->
        <div id="admin-users-list" style="background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.05); border-radius: 20px; overflow: hidden;">
          <!-- Header -->
          <div style="display: grid; grid-template-columns: 2fr 1fr 1fr 1fr 120px; gap: 12px; padding: 14px 20px; background: rgba(255,255,255,0.03); border-bottom: 1px solid rgba(255,255,255,0.05);">
            <div style="font-size: 11px; font-weight: 800; color: rgba(255,255,255,0.3); text-transform: uppercase; letter-spacing: 0.5px;">Usuário</div>
            <div style="font-size: 11px; font-weight: 800; color: rgba(255,255,255,0.3); text-transform: uppercase; letter-spacing: 0.5px;">Status</div>
            <div style="font-size: 11px; font-weight: 800; color: rgba(255,255,255,0.3); text-transform: uppercase; letter-spacing: 0.5px;">Criado</div>
            <div style="font-size: 11px; font-weight: 800; color: rgba(255,255,255,0.3); text-transform: uppercase; letter-spacing: 0.5px;">Nível</div>
            <div style="font-size: 11px; font-weight: 800; color: rgba(255,255,255,0.3); text-transform: uppercase; letter-spacing: 0.5px; text-align: right;">Ações</div>
          </div>

          ${users.map(function(u) {
            var defaultAvatar = "https://api.dicebear.com/9.x/adventurer/svg?seed=" + encodeURIComponent(u.name || "user");
            return `
              <div class="admin-user-row" data-search="${(u.name || "").toLowerCase()} ${(u.email || "").toLowerCase()} ${(u.username || "").toLowerCase()}" style="
                display: grid; grid-template-columns: 2fr 1fr 1fr 1fr 120px; gap: 12px;
                padding: 14px 20px; border-bottom: 1px solid rgba(255,255,255,0.03);
                align-items: center; transition: background 0.2s;
              " onmouseover="(this as HTMLElement).style.background ='rgba(255,255,255,0.02)'"
                 onmouseout="(this as HTMLElement).style.background ='transparent'">
                <!-- User -->
                <div style="display: flex; align-items: center; gap: 10px; min-width: 0;">
                  <div style="width: 36px; height: 36px; border-radius: 10px; overflow: hidden; flex-shrink: 0;">
                    <img src="${u.avatar || defaultAvatar}" style="width:100%;height:100%;object-fit:cover;">
                  </div>
                  <div style="min-width: 0;">
                    <div style="font-size: 13px; font-weight: 700; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${u.name || "—"}</div>
                    <div style="font-size: 11px; color: rgba(255,255,255,0.2);">${u.email || "@" + (u.username || "")}</div>
                  </div>
                </div>
                <!-- Status -->
                <div>
                  ${u.is_banned ? `
                    <span style="padding: 4px 12px; border-radius: 8px; background: rgba(255,82,82,0.12); color: #FF5252; font-size: 11px; font-weight: 700;">Banido</span>
                  ` : u.is_admin ? `
                    <span style="padding: 4px 12px; border-radius: 8px; background: rgba(255,92,77,0.12); color: #FF5C4D; font-size: 11px; font-weight: 700;">Admin</span>
                  ` : `
                    <span style="padding: 4px 12px; border-radius: 8px; background: rgba(46,204,113,0.12); color: #2ECC71; font-size: 11px; font-weight: 700;">Ativo</span>
                  `}
                </div>
                <!-- Data -->
                <div style="font-size: 12px; color: rgba(255,255,255,0.3);">${u.created_at ? new Date(u.created_at).toLocaleDateString("pt-BR") : "—"}</div>
                <!-- Nível -->
                <div style="font-size: 13px; color: rgba(255,255,255,0.5); font-weight: 700;">Nv ${u.level || 1}</div>
                <!-- Ações -->
                <div style="display: flex; gap: 6px; justify-content: flex-end;">
                  <button onclick="AdminPanel.toggleAdmin('${u.id}')" title="${u.is_admin ? "Remover admin" : "Tornar admin"}" style="
                    width: 32px; height: 32px; border-radius: 8px; border: none;
                    background: rgba(255,92,77,0.1); color: #FF5C4D; cursor: pointer;
                    display: flex; align-items: center; justify-content: center;
                  ">
                    <i class="ph ph-shield-check" style="font-size: 14px;"></i>
                  </button>
                  <button onclick="AdminPanel.toggleBan('${u.id}')" title="${u.is_banned ? "Desbanir" : "Banir"}" style="
                    width: 32px; height: 32px; border-radius: 8px; border: none;
                    background: ${u.is_banned ? "rgba(46,204,113,0.1)" : "rgba(255,82,82,0.1)"};
                    color: ${u.is_banned ? "#2ECC71" : "#FF5252"}; cursor: pointer;
                    display: flex; align-items: center; justify-content: center;
                  ">
                    <i class="ph ph-${u.is_banned ? "lock-open" : "lock"}" style="font-size: 14px;"></i>
                  </button>
                  <button onclick="AdminPanel.deleteUser('${u.id}')" title="Deletar" style="
                    width: 32px; height: 32px; border-radius: 8px; border: none;
                    background: rgba(255,82,82,0.06); color: rgba(255,82,82,0.5); cursor: pointer;
                    display: flex; align-items: center; justify-content: center;
                  ">
                    <i class="ph ph-trash" style="font-size: 14px;"></i>
                  </button>
                </div>
              </div>
            `;
          }).join("")}
        </div>
      `;
    });
  },

  filterUsers: function(query) {
    query = query.toLowerCase();
    document.querySelectorAll(".admin-user-row").forEach(function(row) {
      var searchData = row.getAttribute("data-search") || "";
      (row as HTMLElement).style.display = searchData.includes(query) ? "grid" : "none";
    });
  },

  toggleAdmin: function(userId) {
    var self = this;
    _sb.from("profiles").select("is_admin, name").eq("id", userId).maybeSingle().then(function(result) {
      var current = result.data ? result.data.is_admin : false;
      var name = result.data ? result.data.name : "";

      _sb.from("profiles").update({ is_admin: !current }).eq("id", userId).then(function() {
        App.toast("success", current ? "Admin removido" : "Promovido a admin", name || "Usuário");
        self.loadUsers();
      });
    });
  },

  toggleBan: function(userId) {
    var self = this;
    _sb.from("profiles").select("is_banned, name").eq("id", userId).maybeSingle().then(function(result) {
      var current = result.data ? result.data.is_banned : false;
      var name = result.data ? result.data.name : "";

      _sb.from("profiles").update({ is_banned: !current }).eq("id", userId).then(function() {
        App.toast("success", current ? "Usuário desbanido" : "Usuário banido", name || "Usuário");
        self.loadUsers();
      });
    });
  },

  deleteUser: function(userId) {
    var self = this;
    if (!confirm("Deletar este usuário PERMANENTEMENTE?")) return;

    _sb.from("profiles").delete().eq("id", userId).then(function() {
      App.toast("success", "Usuário deletado", "Conta removida permanentemente");
      self.loadUsers();
    });
  },

  // ═══════════════════════════════════════
  //  CONTENT
  // ═══════════════════════════════════════

  loadContent: function() {
    var self = this;

    _sb.from("works").select("*").order("created_at", { ascending: false }).limit(50).then(function(result) {
      var main = document.getElementById("admin-main");
      if (!main) return;

      var works = result.data || [];

      main.innerHTML = `
        <div style="margin-bottom: 20px; display: flex; align-items: center; gap: 12px;">
          <div style="padding: 14px 20px; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.06); border-radius: 14px; display: flex; align-items: center; gap: 8px;">
            <i class="ph ph-books" style="font-size: 18px; color: #A855F7;"></i>
            <span style="font-size: 14px; font-weight: 700; color: #fff;">${works.length}</span>
            <span style="font-size: 12px; color: rgba(255,255,255,0.3);">obras</span>
          </div>
        </div>

        <div style="background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.05); border-radius: 20px; overflow: hidden;">
          <div style="display: grid; grid-template-columns: 3fr 1fr 1fr 1fr 100px; gap: 12px; padding: 14px 20px; background: rgba(255,255,255,0.03); border-bottom: 1px solid rgba(255,255,255,0.05);">
            <div style="font-size: 11px; font-weight: 800; color: rgba(255,255,255,0.3); text-transform: uppercase; letter-spacing: 0.5px;">Obra</div>
            <div style="font-size: 11px; font-weight: 800; color: rgba(255,255,255,0.3); text-transform: uppercase; letter-spacing: 0.5px;">Tipo</div>
            <div style="font-size: 11px; font-weight: 800; color: rgba(255,255,255,0.3); text-transform: uppercase; letter-spacing: 0.5px;">Status</div>
            <div style="font-size: 11px; font-weight: 800; color: rgba(255,255,255,0.3); text-transform: uppercase; letter-spacing: 0.5px;">Criado</div>
            <div style="font-size: 11px; font-weight: 800; color: rgba(255,255,255,0.3); text-transform: uppercase; letter-spacing: 0.5px; text-align: right;">Ações</div>
          </div>

          ${works.length === 0 ? `
            <div style="text-align: center; padding: 40px; color: rgba(255,255,255,0.15);">Nenhuma obra</div>
          ` : works.map(function(w) {
            return `
              <div style="display: grid; grid-template-columns: 3fr 1fr 1fr 1fr 100px; gap: 12px; padding: 14px 20px; border-bottom: 1px solid rgba(255,255,255,0.03); align-items: center;">
                <div style="display: flex; align-items: center; gap: 10px; min-width: 0;">
                  <div style="width: 36px; height: 36px; border-radius: 8px; overflow: hidden; background: rgba(255,255,255,0.04); flex-shrink: 0;">
                    ${w.cover ? `<img src="${w.cover}" style="width:100%;height:100%;object-fit:cover;">` : `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;"><i class="ph ph-book" style="font-size:14px;color:rgba(255,255,255,0.1);"></i></div>`}
                  </div>
                  <div style="min-width: 0;">
                    <div style="font-size: 13px; font-weight: 700; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${w.title || "—"}</div>
                    <div style="font-size: 11px; color: rgba(255,255,255,0.2);">${w.author_name || ""}</div>
                  </div>
                </div>
                <div style="font-size: 12px; color: rgba(255,255,255,0.4);">${w.content_type || w.type || "—"}</div>
                <div>
                  <span style="padding: 4px 10px; border-radius: 8px; background: rgba(46,204,113,0.1); color: #2ECC71; font-size: 10px; font-weight: 700;">${w.status || "Publicado"}</span>
                </div>
                <div style="font-size: 12px; color: rgba(255,255,255,0.3);">${w.created_at ? new Date(w.created_at).toLocaleDateString("pt-BR") : "—"}</div>
                <div style="display: flex; gap: 6px; justify-content: flex-end;">
                  <a href="#/work/${w.id}" style="width: 32px; height: 32px; border-radius: 8px; background: rgba(59,130,246,0.1); color: #3B82F6; display: flex; align-items: center; justify-content: center; text-decoration: none;">
                    <i class="ph ph-eye" style="font-size: 14px;"></i>
                  </a>
                  <button onclick="AdminPanel.deleteContent('${w.id}')" style="width: 32px; height: 32px; border-radius: 8px; border: none; background: rgba(255,82,82,0.1); color: #FF5252; cursor: pointer; display: flex; align-items: center; justify-content: center;">
                    <i class="ph ph-trash" style="font-size: 14px;"></i>
                  </button>
                </div>
              </div>
            `;
          }).join("")}
        </div>
      `;
    });
  },

  deleteContent: function(workId) {
    var self = this;
    if (!confirm("Deletar esta obra permanentemente?")) return;
    _sb.from("works").delete().eq("id", workId).then(function() {
      App.toast("success", "Obra deletada", "Conteúdo removido");
      self.loadContent();
    });
  },

  // ═══════════════════════════════════════
  //  REPORTS
  // ═══════════════════════════════════════

  loadReports: function() {
    var main = document.getElementById("admin-main");
    if (!main) return;

    main.innerHTML = `
      <div style="text-align: center; padding: 60px;">
        <div style="width: 80px; height: 80px; border-radius: 24px; background: rgba(255,184,77,0.08); display: flex; align-items: center; justify-content: center; margin: 0 auto 16px;">
          <i class="ph ph-shield-check" style="font-size: 40px; color: rgba(255,184,77,0.25);"></i>
        </div>
        <div style="font-size: 18px; font-weight: 800; color: rgba(255,255,255,0.3); margin-bottom: 8px;">Nenhuma denúncia</div>
        <div style="font-size: 14px; color: rgba(255,255,255,0.15);">Quando usuários denunciarem conteúdo, aparece aqui</div>
      </div>
    `;
  },

  // ═══════════════════════════════════════
  //  COMMUNITIES
  // ═══════════════════════════════════════

  loadCommunities: function() {
    var self = this;

    _sb.from("communities").select("*").order("created_at", { ascending: false }).limit(50).then(function(result) {
      var main = document.getElementById("admin-main");
      if (!main) return;

      var communities = result.data || [];

      main.innerHTML = `
        <div style="margin-bottom: 20px; display: flex; align-items: center; gap: 12px;">
          <div style="padding: 14px 20px; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.06); border-radius: 14px; display: flex; align-items: center; gap: 8px;">
            <i class="ph ph-users-three" style="font-size: 18px; color: #FF8FAB;"></i>
            <span style="font-size: 14px; font-weight: 700; color: #fff;">${communities.length}</span>
            <span style="font-size: 12px; color: rgba(255,255,255,0.3);">comunidades</span>
          </div>
        </div>

        <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 16px;">
          ${communities.length === 0 ? `
            <div style="grid-column: 1/-1; text-align: center; padding: 40px; color: rgba(255,255,255,0.15);">Nenhuma comunidade</div>
          ` : communities.map(function(c) {
            return `
              <div style="background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.05); border-radius: 18px; overflow: hidden;">
                <div style="height: 60px; background: ${c.cover ? "url(" + c.cover + ") center/cover" : "linear-gradient(135deg, rgba(255,92,77,0.1), rgba(168,85,247,0.1))"};"></div>
                <div style="padding: 16px; display: flex; align-items: center; gap: 12px;">
                  <div style="width: 40px; height: 40px; border-radius: 12px; overflow: hidden; margin-top: -28px; border: 3px solid #0D0F18; background: rgba(255,255,255,0.05);">
                    ${c.icon ? `<img src="${c.icon}" style="width:100%;height:100%;object-fit:cover;">` : `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;"><i class="ph ph-users-three" style="font-size:16px;color:#FF8FAB;"></i></div>`}
                  </div>
                  <div style="flex: 1; min-width: 0;">
                    <div style="font-size: 14px; font-weight: 700; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${c.name || "—"}</div>
                    <div style="font-size: 11px; color: rgba(255,255,255,0.2);">${c.category || ""} · ${c.member_count || c.members_count || 0} membros · ${c.is_public ? "Pública" : "Privada"}</div>
                  </div>
                  <button onclick="AdminPanel.deleteCommunity('${c.id}')" style="width: 32px; height: 32px; border-radius: 8px; border: none; background: rgba(255,82,82,0.1); color: #FF5252; cursor: pointer; display: flex; align-items: center; justify-content: center;">
                    <i class="ph ph-trash" style="font-size: 14px;"></i>
                  </button>
                </div>
              </div>
            `;
          }).join("")}
        </div>
      `;
    });
  },

  deleteCommunity: function(id) {
    var self = this;
    if (!confirm("Deletar esta comunidade permanentemente?")) return;
    _sb.from("communities").delete().eq("id", id).then(function() {
      App.toast("success", "Comunidade deletada", "Removida permanentemente");
      self.loadCommunities();
    });
  },

  // ═══════════════════════════════════════
  //  BROADCAST — Notificar todos
  // ═══════════════════════════════════════

  loadBroadcast: function() {
    var main = document.getElementById("admin-main");
    if (!main) return;

    main.innerHTML = `
      <div style="max-width: 600px;">
        <div style="background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.05); border-radius: 20px; padding: 28px;">
          <div style="font-size: 18px; font-weight: 800; color: #fff; margin-bottom: 6px;">Enviar Notificação para Todos</div>
          <div style="font-size: 13px; color: rgba(255,255,255,0.3); margin-bottom: 24px;">Todos os usuários receberão essa notificação</div>

          <!-- Título -->
          <div style="margin-bottom: 16px;">
            <div style="font-size: 11px; font-weight: 700; color: rgba(255,255,255,0.4); margin-bottom: 6px;">TÍTULO</div>
            <input id="bc-title" placeholder="Ex: Nova atualização disponível!" style="
              width: 100%; padding: 14px; background: rgba(255,255,255,0.04);
              border: 1px solid rgba(255,255,255,0.06); border-radius: 12px;
              color: #fff; font-size: 15px; outline: none;
            ">
          </div>

          <!-- Mensagem -->
          <div style="margin-bottom: 16px;">
            <div style="font-size: 11px; font-weight: 700; color: rgba(255,255,255,0.4); margin-bottom: 6px;">MENSAGEM</div>
            <textarea id="bc-message" rows="4" placeholder="Escreva a mensagem..." style="
              width: 100%; padding: 14px; background: rgba(255,255,255,0.04);
              border: 1px solid rgba(255,255,255,0.06); border-radius: 12px;
              color: #fff; font-size: 14px; outline: none; resize: vertical;
            "></textarea>
          </div>

          <!-- Tipo -->
          <div style="margin-bottom: 24px;">
            <div style="font-size: 11px; font-weight: 700; color: rgba(255,255,255,0.4); margin-bottom: 8px;">TIPO</div>
            <div style="display: flex; gap: 8px;">
              ${[
                { id: "info", label: "Info", icon: "info", color: "#3B82F6" },
                { id: "update", label: "Atualização", icon: "sparkle", color: "#A855F7" },
                { id: "warning", label: "Aviso", icon: "warning", color: "#FFB84D" },
                { id: "event", label: "Evento", icon: "calendar", color: "#2ECC71" },
              ].map(function(t, i) {
                return `
                  <button onclick="AdminPanel.setBcType('${t.id}')" class="bc-type-btn" data-type="${t.id}" style="
                    flex: 1; padding: 12px; border-radius: 12px;
                    border: 1px solid ${i === 0 ? t.color + "30" : "rgba(255,255,255,0.06)"};
                    background: ${i === 0 ? t.color + "10" : "transparent"};
                    color: ${i === 0 ? t.color : "rgba(255,255,255,0.35)"};
                    font-size: 12px; font-weight: 700; cursor: pointer;
                    display: flex; align-items: center; justify-content: center; gap: 6px;
                  ">
                    <i class="ph ph-${t.icon}" style="font-size: 14px;"></i>${t.label}
                  </button>
                `;
              }).join("")}
            </div>
          </div>

          <button onclick="AdminPanel.sendBroadcast()" style="
            width: 100%; padding: 16px; border: none; border-radius: 14px;
            background: linear-gradient(135deg, #2ECC71, #27AE60);
            color: #fff; font-size: 16px; font-weight: 800; cursor: pointer;
            display: flex; align-items: center; justify-content: center; gap: 8px;
          ">
            <i class="ph ph-megaphone" style="font-size: 20px;"></i>
            Enviar para Todos
          </button>
        </div>
      </div>
    `;

    this._bcType = "info";
  },

  setBcType: function(type) {
    this._bcType = type;
    var colors = { info: "#3B82F6", update: "#A855F7", warning: "#FFB84D", event: "#2ECC71" };

    document.querySelectorAll(".bc-type-btn").forEach(function(btn) {
      var btnType = btn.getAttribute("data-type");
      var isActive = btnType === type;
      var color = colors[btnType];

      (btn as HTMLElement).style.borderColor = isActive ? color + "30" : "rgba(255,255,255,0.06)";
      (btn as HTMLElement).style.background = isActive ? color + "10" : "transparent";
      (btn as HTMLElement).style.color = isActive ? color : "rgba(255,255,255,0.35)";
    });
  },

  sendBroadcast: function() {
    var self = this;
    var title = (document.getElementById("bc-title") || {}).value || "";
    var message = (document.getElementById("bc-message") || {}).value || "";

    if (!title.trim() || !message.trim()) {
      App.toast("error", "Campos obrigatórios", "Preencha título e mensagem");
      return;
    }

    // Busca todos os usuários
    _sb.from("profiles").select("id").then(function(result) {
      var users = result.data || [];

      if (users.length === 0) {
        App.toast("error", "Nenhum usuário", "Não há usuários para notificar");
        return;
      }

      var notifs = users.map(function(u) {
        return {
          id: self.uid(),
          user_id: u.id,
          title: title.trim(),
          message: message.trim(),
          type: self._bcType || "info",
          read: false,
          from_user_id: "admin",
          from_user_name: "Administração BR-GEEK",
          from_user_avatar: "",
          body: message.trim(),
          created_at: new Date().toISOString()
        };
      });

      _sb.from("notifications").insert(notifs).then(function() {
        App.toast("success", "Enviado!", "Notificação enviada para " + users.length + " usuários");
        var bcTitle = document.getElementById("bc-title");
        var bcMessage = document.getElementById("bc-message");
        if (bcTitle) (bcTitle as HTMLInputElement).value = "";
        if (bcMessage) (bcMessage as HTMLInputElement).value = "";
      });
    });
  },

  // ═══════════════════════════════════════
  //  SETTINGS
  // ═══════════════════════════════════════

  loadSettings: function() {
    var main = document.getElementById("admin-main");
    if (!main) return;

    main.innerHTML = `
      <div style="max-width: 600px;">
        <div style="background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.05); border-radius: 20px; padding: 28px; margin-bottom: 16px;">
          <div style="font-size: 18px; font-weight: 800; color: #fff; margin-bottom: 20px;">Configurações do Site</div>

          <div style="display: flex; flex-direction: column; gap: 16px;">
            ${[
              { label: "Registro de novos usuários", desc: "Permitir novos cadastros", type: "toggle", value: true },
              { label: "Upload de imagens", desc: "Permitir upload de arquivos", type: "toggle", value: true },
              { label: "Comunidades públicas", desc: "Permitir criação de comunidades públicas", type: "toggle", value: true },
              { label: "Modo manutenção", desc: "Bloar o acesso ao app para usuários comuns", type: "toggle", value: false },
            ].map(function(s, i) {
              return `
                <div style="display: flex; align-items: center; justify-content: space-between; padding: 16px; background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.04); border-radius: 14px;">
                  <div>
                    <div style="font-size: 14px; font-weight: 700; color: #fff;">${s.label}</div>
                    <div style="font-size: 12px; color: rgba(255,255,255,0.25); margin-top: 2px;">${s.desc}</div>
                  </div>
                  <div onclick="this.querySelector('.toggle-dot').style.transform = this.querySelector('.toggle-dot').style.transform === 'translateX(22px)' ? 'translateX(0)' : 'translateX(22px)'" style="
                    width: 48px; height: 26px; border-radius: 99px; cursor: pointer;
                    background: ${s.value ? "#2ECC71" : "rgba(255,255,255,0.1)"};
                    position: relative; transition: background 0.2s;
                  ">
                    <div class="toggle-dot" style="
                      width: 22px; height: 22px; border-radius: 50%;
                      background: #fff; position: absolute; top: 2px;
                      left: ${s.value ? "22px" : "2px"};
                      transition: all 0.2s;
                    "></div>
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        </div>
      </div>
    `;
  },

  // ═══════════════════════════════════════
  //  LOGS
  // ═══════════════════════════════════════

  loadLogs: function() {
    var main = document.getElementById("admin-main");
    if (!main) return;

    main.innerHTML = `
      <div style="background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.05); border-radius: 20px; padding: 24px;">
        <div style="font-size: 18px; font-weight: 800; color: #fff; margin-bottom: 20px;">Logs do Sistema</div>
        <div style="text-align: center; padding: 40px;">
          <div style="width: 80px; height: 80px; border-radius: 24px; background: rgba(107,114,128,0.08); display: flex; align-items: center; justify-content: center; margin: 0 auto 16px;">
            <i class="ph ph-file-text" style="font-size: 40px; color: rgba(107,114,128,0.25);"></i>
          </div>
          <div style="font-size: 16px; font-weight: 700; color: rgba(255,255,255,0.2);">Logs aparecerão aqui</div>
          <div style="font-size: 13px; color: rgba(255,255,255,0.1); margin-top: 4px;">Atividade de admins, ações de moderação, erros</div>
        </div>
      </div>
    `;
  },
};