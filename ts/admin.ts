// ═══════════════════════════════════════════
//  BR-GEEK — admin (TypeScript)
//  Convertido automaticamente de admin.js
// ═══════════════════════════════════════════
/// <reference path="./types/global.d.ts" />

// ═══════════════════════════════════════════════════════════
//  BR-GEEK — ADMIN DASHBOARD
//  Painel profissional para gerenciar todo o site
// ═══════════════════════════════════════════════════════════

// @ts-check
const AdminDashboard: Record<string, any> = {

  activeSection: "overview",
  isAdmin: false,
  stats: {},
  users: [],
  items: [],
  actions: [],
  analytics: [],

  // ═══ HELPERS ═══

  getUser: function() {
    return {
      id: localStorage.getItem("brgeek_user_id") || "",
      name: localStorage.getItem("brgeek_user_name") || "",
      avatar: localStorage.getItem("brgeek_user_avatar") || "https://api.dicebear.com/9.x/adventurer/svg?seed=geek1"
    };
  },

  uid: function() {
    return "id-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8);
  },

  timeAgo: function(dateStr) {
    if (!dateStr) return "";
    var diff = Date.now() - new Date(dateStr).getTime();
    if (diff < 60000) return "agora";
    if (diff < 3600000) return Math.floor(diff / 60000) + "min";
    if (diff < 86400000) return Math.floor(diff / 3600000) + "h";
    if (diff < 2592000000) return Math.floor(diff / 86400000) + "d";
    return new Date(dateStr).toLocaleDateString("pt-BR");
  },

  formatNum: function(n) {
    n = parseInt(n) || 0;
    if (n >= 1000000) return (n / 1000000).toFixed(1) + "M";
    if (n >= 1000) return (n / 1000).toFixed(1) + "K";
    return String(n);
  },

  formatPrice: function(cents) {
    return "R$ " + ((cents || 0) / 100).toFixed(2).replace(".", ",");
  },

  logAction: function(action, targetType, targetId, details) {
    var user = this.getUser();
    _sb.from("admin_actions").insert({
      id: this.uid(),
      admin_id: user.id,
      admin_name: user.name,
      action: action,
      target_type: targetType || "",
      target_id: targetId || "",
      details: details || "",
      created_at: new Date().toISOString()
    });
  },

  // ═══════════════════════════════════════
  //  CHECK ADMIN & RENDER
  // ═══════════════════════════════════════

  render: function() {
    var self = this;
    var user = this.getUser();

    // Verifica se é admin
    _sb.from("profiles").select("is_admin").eq("id", user.id).maybeSingle().then(function(result) {
      if (!result.data || !result.data.is_admin) {
        App.renderInMain(`
          <div style="text-align: center; padding: 80px 20px;">
            <i class="ph ph-shield-warning" style="font-size: 80px; color: rgba(255,82,82,0.15);"></i>
            <div style="font-size: 24px; font-weight: 800; color: rgba(255,255,255,0.5); margin-top: 20px;">Acesso Restrito</div>
            <div style="font-size: 14px; color: rgba(255,255,255,0.25); margin-top: 8px;">Apenas administradores podem acessar o painel</div>
            <a href="#/home" style="display: inline-block; margin-top: 24px; padding: 12px 28px; border-radius: 12px; background: rgba(255,92,77,0.15); color: #FF5C4D; text-decoration: none; font-weight: 700; font-size: 14px;">
              ← Voltar ao Início
            </a>
          </div>
        `);
        return;
      }

      self.isAdmin = true;
      localStorage.setItem("brgeek_is_admin", "true");
      self.renderLayout();
    });
  },

  renderLayout: function() {
    var self = this;
    var user = this.getUser();

    var sections = [
      { id: "overview",      label: "Visão Geral",    icon: "squares-four",    color: "#FF5C4D" },
      { id: "users",         label: "Usuários",       icon: "users",           color: "#3B82F6" },
      { id: "shop",          label: "Loja",           icon: "storefront",      color: "#2ECC71" },
      { id: "content",       label: "Conteúdo",       icon: "books",           color: "#A855F7" },
      { id: "communities",   label: "Comunidades",    icon: "users-three",     color: "#FF8FAB" },
      { id: "transactions",  label: "Transações",     icon: "receipt",         color: "#FFB84D" },
      { id: "analytics",     label: "Analytics",      icon: "chart-line-up",   color: "#38BDF8" },
      { id: "activity",      label: "Atividades",     icon: "pulse",           color: "#E879F9" },
      { id: "settings",      label: "Configurações",  icon: "gear",            color: "#69DB7C" },
    ];

    var html = `
    <div id="admin-layout" style="display: flex; min-height: 100vh; margin: -24px; background: #080C18;">

      <!-- ═══ SIDEBAR ═══ -->
      <div id="admin-sidebar" style="
        width: 260px; background: #0C1222; border-right: 1px solid rgba(255,255,255,0.06);
        display: flex; flex-direction: column; position: fixed; top: 0; bottom: 0; left: 0; z-index: 100;
        transition: transform 0.3s;
      ">
        <!-- Logo -->
        <div style="padding: 24px 20px; border-bottom: 1px solid rgba(255,255,255,0.06);">
          <div style="display: flex; align-items: center; gap: 12px;">
            <div style="width: 42px; height: 42px; border-radius: 12px; background: linear-gradient(135deg, #FF5C4D, #E04030); display: flex; align-items: center; justify-content: center;">
              <i class="ph ph-shield-check" style="font-size: 22px; color: #fff;"></i>
            </div>
            <div>
              <div style="font-size: 16px; font-weight: 900; color: #fff;">BR-GEEK</div>
              <div style="font-size: 10px; font-weight: 700; color: #FF5C4D; letter-spacing: 2px; text-transform: uppercase;">Admin Panel</div>
            </div>
          </div>
        </div>

        <!-- Nav -->
        <div style="flex: 1; overflow-y: auto; padding: 16px 12px;">
          <div style="font-size: 10px; font-weight: 700; color: rgba(255,255,255,0.2); letter-spacing: 1.5px; text-transform: uppercase; padding: 8px 12px; margin-bottom: 4px;">
            Menu Principal
          </div>
          ${sections.map(function(s) {
            var active = self.activeSection === s.id;
            return `
              <a href="#/admin/${s.id}" onclick="AdminDashboard.switchSection('${s.id}')" style="
                display: flex; align-items: center; gap: 12px; padding: 12px 14px;
                border-radius: 12px; margin-bottom: 4px; text-decoration: none;
                background: ${active ? s.color + "18" : "transparent"};
                color: ${active ? s.color : "rgba(255,255,255,0.45)"};
                font-size: 14px; font-weight: ${active ? "700" : "500"};
                border-left: 3px solid ${active ? s.color : "transparent"};
                transition: all 0.2s;
              " onmouseover="(this as HTMLElement).style.background ='rgba(255,255,255,0.04)'"
                 onmouseout="(this as HTMLElement).style.background ='${active ? s.color + "18" : "transparent"}'">
                <i class="ph ph-${s.icon}" style="font-size: 20px;"></i>
                ${s.label}
              </a>
            `;
          }).join("")}

          <div style="height: 20px;"></div>

          <div style="font-size: 10px; font-weight: 700; color: rgba(255,255,255,0.2); letter-spacing: 1.5px; text-transform: uppercase; padding: 8px 12px; margin-bottom: 4px;">
            Ações Rápidas
          </div>

          <a href="#/shop" onclick="window.location.hash='#/shop'" style="
            display: flex; align-items: center; gap: 12px; padding: 12px 14px;
            border-radius: 12px; margin-bottom: 4px; text-decoration: none;
            color: rgba(255,255,255,0.45); font-size: 14px; font-weight: 500; transition: all 0.2s;
          " onmouseover="(this as HTMLElement).style.background ='rgba(255,255,255,0.04)'"
             onmouseout="(this as HTMLElement).style.background ='transparent'">
            <i class="ph ph-storefront" style="font-size: 20px;"></i>
            Ver Loja
          </a>

          <a href="#/home" style="
            display: flex; align-items: center; gap: 12px; padding: 12px 14px;
            border-radius: 12px; text-decoration: none;
            color: rgba(255,255,255,0.45); font-size: 14px; font-weight: 500; transition: all 0.2s;
          " onmouseover="(this as HTMLElement).style.background ='rgba(255,255,255,0.04)'"
             onmouseout="(this as HTMLElement).style.background ='transparent'">
            <i class="ph ph-house" style="font-size: 20px;"></i>
            Site Principal
          </a>
        </div>

        <!-- User -->
        <div style="padding: 16px; border-top: 1px solid rgba(255,255,255,0.06);">
          <div style="display: flex; align-items: center; gap: 10px;">
            <div style="width: 38px; height: 38px; border-radius: 10px; overflow: hidden;">
              <img src="${user.avatar}" style="width:100%;height:100%;object-fit:cover;">
            </div>
            <div style="flex: 1; min-width: 0;">
              <div style="font-size: 13px; font-weight: 700; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${user.name}</div>
              <div style="font-size: 11px; color: #FF5C4D; font-weight: 600;">Administrador</div>
            </div>
            <button onclick="AdminDashboard.toggleMobileSidebar()" style="width: 32px; height: 32px; border-radius: 8px; border: none; background: rgba(255,255,255,0.06); color: rgba(255,255,255,0.4); cursor: pointer; display: flex; align-items: center; justify-content: center;">
              <i class="ph ph-x" style="font-size: 16px;"></i>
            </button>
          </div>
        </div>
      </div>

      <!-- ═══ MAIN CONTENT ═══ -->
      <div id="admin-main" style="
        flex: 1; margin-left: 260px; min-height: 100vh;
        background: #0A0F1E;
      ">
        <!-- Top Bar -->
        <div style="
          position: sticky; top: 0; z-index: 50;
          background: rgba(10,15,30,0.9); backdrop-filter: blur(20px);
          border-bottom: 1px solid rgba(255,255,255,0.06);
          padding: 16px 32px; display: flex; align-items: center; justify-content: space-between;
        ">
          <div style="display: flex; align-items: center; gap: 16px;">
            <button onclick="AdminDashboard.toggleMobileSidebar()" style="
              width: 40px; height: 40px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.08);
              background: transparent; color: rgba(255,255,255,0.5); cursor: pointer; display: none;
            " id="sidebar-toggle">
              <i class="ph ph-list" style="font-size: 20px;"></i>
            </button>
            <div>
              <div id="admin-page-title" style="font-size: 22px; font-weight: 800; color: #fff;">Visão Geral</div>
              <div style="font-size: 12px; color: rgba(255,255,255,0.3);">Bem-vindo ao painel administrativo</div>
            </div>
          </div>

          <div style="display: flex; align-items: center; gap: 12px;">
            <!-- Search -->
            <div style="position: relative;">
              <i class="ph ph-magnifying-glass" style="position: absolute; left: 12px; top: 50%; transform: translateY(-50%); font-size: 16px; color: rgba(255,255,255,0.2);"></i>
              <input placeholder="Buscar..." oninput="AdminDashboard.globalSearch(this.value)" style="
                padding: 10px 14px 10px 38px; background: rgba(255,255,255,0.05);
                border: 1px solid rgba(255,255,255,0.06); border-radius: 10px;
                color: #fff; font-size: 13px; outline: none; width: 200px;
              ">
            </div>

            <!-- Notifications -->
            <button onclick="AdminDashboard.loadActivity()" style="
              width: 40px; height: 40px; border-radius: 10px;
              border: 1px solid rgba(255,255,255,0.06); background: transparent;
              color: rgba(255,255,255,0.5); cursor: pointer; position: relative;
            ">
              <i class="ph ph-bell" style="font-size: 20px;"></i>
              <div style="position: absolute; top: 8px; right: 8px; width: 8px; height: 8px; border-radius: 50%; background: #FF5C4D;"></div>
            </button>
          </div>
        </div>

        <!-- Content -->
        <div id="admin-content" style="padding: 28px 32px;">
          <div style="text-align: center; padding: 60px 0; color: rgba(255,255,255,0.2);">
            <div class="spin" style="width: 32px; height: 32px; border: 3px solid rgba(255,255,255,0.1); border-top-color: #FF5C4D; border-radius: 50%; margin: 0 auto 12px;"></div>
            Carregando painel...
          </div>
        </div>
      </div>
    </div>`;

    App.renderInMain(html);
    this.loadSection(this.activeSection);
    this.applyResponsive();
  },

  applyResponsive: function() {
    var sidebar = document.getElementById("admin-sidebar");
    var main = document.getElementById("admin-main");
    var toggle = document.getElementById("sidebar-toggle");
    if (window.innerWidth < 1024) {
      if (sidebar) (sidebar as HTMLElement).style.transform = "translateX(-100%)";
      if (main) (main as HTMLElement).style.marginLeft = "0";
      if (toggle) (toggle as HTMLElement).style.display = "flex";
    }
  },

  toggleMobileSidebar: function() {
    var sidebar = document.getElementById("admin-sidebar");
    if (!sidebar) return;
    if ((sidebar as HTMLElement).style.transform === "translateX(0px)" || (sidebar as HTMLElement).style.transform === "translateX(0%)") {
      (sidebar as HTMLElement).style.transform = "translateX(-100%)";
    } else {
      (sidebar as HTMLElement).style.transform = "translateX(0)";
    }
  },

  switchSection: function(section) {
    this.activeSection = section;

    // Update nav active state
    var titles = {
      overview: "Visão Geral", users: "Usuários", shop: "Loja", content: "Conteúdo",
      communities: "Comunidades", transactions: "Transações", analytics: "Analytics",
      activity: "Atividades", settings: "Configurações"
    };

    var titleEl = document.getElementById("admin-page-title");
    if (titleEl) titleEl.textContent = titles[section] || section;

    // Close mobile sidebar
    var sidebar = document.getElementById("admin-sidebar");
    if (window.innerWidth < 1024 && sidebar) (sidebar as HTMLElement).style.transform = "translateX(-100%)";

    this.loadSection(section);
  },

  loadSection: function(section) {
    switch (section) {
      case "overview":     this.renderOverview(); break;
      case "users":        this.renderUsers(); break;
      case "shop":         this.renderShop(); break;
      case "content":      this.renderContent(); break;
      case "communities":  this.renderCommunities(); break;
      case "transactions": this.renderTransactions(); break;
      case "analytics":    this.renderAnalytics(); break;
      case "activity":     this.loadActivity(); break;
      case "settings":     this.renderSettings(); break;
      default:             this.renderOverview();
    }
  },

  // ═══════════════════════════════════════
  //  OVERVIEW — Dashboard principal
  // ═══════════════════════════════════════

  renderOverview: function() {
    var self = this;
    var container = document.getElementById("admin-content");
    if (!container) return;

    container.innerHTML = `
      <div id="admin-overview">
        <!-- Stats Cards -->
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; margin-bottom: 32px;">
          ${[
            { label: "Total Usuários", icon: "users", color: "#3B82F6", id: "stat-users" },
            { label: "Obras", icon: "books", color: "#A855F7", id: "stat-works" },
            { label: "Receita Total", icon: "currency-circle-dollar", color: "#2ECC71", id: "stat-revenue" },
            { label: "Membros VIP", icon: "crown", color: "#FFB84D", id: "stat-vip" },
            { label: "Comunidades", icon: "users-three", color: "#FF8FAB", id: "stat-communities" },
            { label: "Posts Hoje", icon: "chat-circle-text", color: "#38BDF8", id: "stat-posts" },
          ].map(function(s) {
            return `
              <div style="
                background: linear-gradient(135deg, rgba(255,255,255,0.03), rgba(255,255,255,0.01));
                border: 1px solid rgba(255,255,255,0.06); border-radius: 18px;
                padding: 22px; position: relative; overflow: hidden;
              ">
                <div style="position: absolute; top: -20px; right: -20px; width: 80px; height: 80px; border-radius: 50%; background: ${s.color}10;"></div>
                <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px;">
                  <div style="width: 42px; height: 42px; border-radius: 12px; background: ${s.color}15; display: flex; align-items: center; justify-content: center;">
                    <i class="ph ph-${s.icon}" style="font-size: 22px; color: ${s.color};"></i>
                  </div>
                  <div style="padding: 4px 10px; border-radius: 8px; background: ${s.color}10;">
                    <span style="font-size: 11px; font-weight: 700; color: ${s.color};">↑ 12%</span>
                  </div>
                </div>
                <div id="${s.id}" style="font-size: 28px; font-weight: 900; color: #fff; margin-bottom: 2px;">...</div>
                <div style="font-size: 12px; color: rgba(255,255,255,0.3);">${s.label}</div>
              </div>
            `;
          }).join("")}
        </div>

        <!-- Charts -->
        <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 16px; margin-bottom: 32px;">

          <!-- Bar Chart -->
          <div style="background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.06); border-radius: 18px; padding: 24px;">
            <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 24px;">
              <div>
                <div style="font-size: 18px; font-weight: 800; color: #fff;">Usuários por Mês</div>
                <div style="font-size: 12px; color: rgba(255,255,255,0.3); margin-top: 2px;">Novos cadastros nos últimos 6 meses</div>
              </div>
              <div style="padding: 6px 14px; border-radius: 8px; background: rgba(59,130,246,0.1);">
                <span style="font-size: 12px; font-weight: 700; color: #3B82F6;">Últimos 6 meses</span>
              </div>
            </div>
            <div id="chart-users" style="display: flex; align-items: flex-end; gap: 12px; height: 180px; padding-top: 20px;">
              ${["Jan", "Fev", "Mar", "Abr", "Mai", "Jun"].map(function(month, i) {
                var height = [35, 55, 45, 70, 60, 85][i];
                return `
                  <div style="flex: 1; display: flex; flex-direction: column; align-items: center; gap: 8px;">
                    <div style="width: 100%; height: ${height}%; background: linear-gradient(180deg, #3B82F6, #3B82F640); border-radius: 8px 8px 0 0; min-height: 20px; transition: height 0.5s;"></div>
                    <div style="font-size: 11px; color: rgba(255,255,255,0.3);">${month}</div>
                  </div>
                `;
              }).join("")}
            </div>
          </div>

          <!-- Donut Chart -->
          <div style="background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.06); border-radius: 18px; padding: 24px;">
            <div style="font-size: 18px; font-weight: 800; color: #fff; margin-bottom: 24px;">Tipos de Conteúdo</div>

            <div style="width: 160px; height: 160px; border-radius: 50%; margin: 0 auto 24px; position: relative;
              background: conic-gradient(
                #FF5C4D 0deg 90deg,
                #A855F7 90deg 162deg,
                #FFB84D 162deg 234deg,
                #2ECC71 234deg 288deg,
                #3B82F6 288deg 360deg
              );
            ">
              <div style="position: absolute; inset: 25px; border-radius: 50%; background: #0A0F1E; display: flex; align-items: center; justify-content: center; flex-direction: column;">
                <div style="font-size: 28px; font-weight: 900; color: #fff;">${self.formatNum(self.stats.totalWorks || 0)}</div>
                <div style="font-size: 11px; color: rgba(255,255,255,0.3);">Obras</div>
              </div>
            </div>

            <div style="display: flex; flex-direction: column; gap: 8px;">
              ${[
                { label: "Mangá", color: "#FF5C4D", pct: "25%" },
                { label: "Novel", color: "#A855F7", pct: "20%" },
                { label: "Anime", color: "#FFB84D", pct: "20%" },
                { label: "HQ", color: "#2ECC71", pct: "15%" },
                { label: "Outros", color: "#3B82F6", pct: "20%" },
              ].map(function(item) {
                return `
                  <div style="display: flex; align-items: center; gap: 10px;">
                    <div style="width: 10px; height: 10px; border-radius: 3px; background: ${item.color};"></div>
                    <div style="flex: 1; font-size: 13px; color: rgba(255,255,255,0.5);">${item.label}</div>
                    <div style="font-size: 13px; font-weight: 700; color: #fff;">${item.pct}</div>
                  </div>
                `;
              }).join("")}
            </div>
          </div>
        </div>

        <!-- Recent Activity + Top Items -->
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">

          <!-- Recent Activity -->
          <div style="background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.06); border-radius: 18px; padding: 24px;">
            <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px;">
              <div style="font-size: 18px; font-weight: 800; color: #fff;">Atividade Recente</div>
              <a href="#/admin/activity" onclick="AdminDashboard.switchSection('activity')" style="font-size: 13px; color: #FF5C4D; text-decoration: none; font-weight: 600;">Ver tudo →</a>
            </div>
            <div id="recent-activity">
              <div style="text-align: center; padding: 20px; color: rgba(255,255,255,0.2);">Carregando...</div>
            </div>
          </div>

          <!-- Top Shop Items -->
          <div style="background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.06); border-radius: 18px; padding: 24px;">
            <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px;">
              <div style="font-size: 18px; font-weight: 800; color: #fff;">Itens Mais Vendidos</div>
              <a href="#/admin/shop" onclick="AdminDashboard.switchSection('shop')" style="font-size: 13px; color: #FF5C4D; text-decoration: none; font-weight: 600;">Ver tudo →</a>
            </div>
            <div id="top-items">
              <div style="text-align: center; padding: 20px; color: rgba(255,255,255,0.2);">Carregando...</div>
            </div>
          </div>
        </div>
      </div>
    `;

    // Carrega dados reais
    this.loadStats();
    this.loadRecentActivity();
    this.loadTopItems();
  },

  loadStats: function() {
    var self = this;

    // Carrega tudo em paralelo
    Promise.all([
      _sb.from("profiles").select("id", { count: "exact", head: true }),
      _sb.from("works").select("id", { count: "exact", head: true }),
      _sb.from("transactions").select("amount", { count: "exact" }).eq("status", "approved"),
      _sb.from("vip_subscriptions").select("id", { count: "exact", head: true }).eq("status", "active"),
      _sb.from("communities").select("id", { count: "exact", head: true }),
    ]).then(function(results) {
      var totalRevenue = 0;
      (results[2].data || []).forEach(function(t) { totalRevenue += (t.amount || 0); });

      self.stats = {
        totalUsers: results[0].count || 0,
        totalWorks: results[1].count || 0,
        totalRevenue: totalRevenue,
        totalVip: results[3].count || 0,
        totalCommunities: results[4].count || 0,
        postsToday: 0
      };

      var updates = {
        "stat-users": self.formatNum(self.stats.totalUsers),
        "stat-works": self.formatNum(self.stats.totalWorks),
        "stat-revenue": self.formatPrice(self.stats.totalRevenue),
        "stat-vip": self.formatNum(self.stats.totalVip),
        "stat-communities": self.formatNum(self.stats.totalCommunities),
        "stat-posts": self.formatNum(self.stats.postsToday),
      };

      Object.keys(updates).forEach(function(id) {
        var el = document.getElementById(id);
        if (el) el.textContent = updates[id];
      });
    });
  },

  loadRecentActivity: function() {
    var container = document.getElementById("recent-activity");
    if (!container) return;

    _sb.from("admin_actions").select("*").order("created_at", { ascending: false }).limit(8).then(function(result) {
      var actions = result.data || [];
      if (actions.length === 0) {
        container.innerHTML = '<div style="text-align: center; padding: 20px; color: rgba(255,255,255,0.2);">Nenhuma atividade ainda</div>';
        return;
      }

      var iconMap = {
        create: { icon: "plus-circle", color: "#2ECC71" },
        update: { icon: "pencil-simple", color: "#3B82F6" },
        delete: { icon: "trash", color: "#FF5252" },
        login:  { icon: "sign-in", color: "#FFB84D" },
      };

      container.innerHTML = actions.map(function(a) {
        var m = iconMap[a.action] || { icon: "pulse", color: "#FF5C4D" };
        return `
          <div style="display: flex; align-items: center; gap: 12px; padding: 10px 0; border-bottom: 1px solid rgba(255,255,255,0.04);">
            <div style="width: 34px; height: 34px; border-radius: 10px; background: ${m.color}15; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
              <i class="ph ph-${m.icon}" style="font-size: 16px; color: ${m.color};"></i>
            </div>
            <div style="flex: 1; min-width: 0;">
              <div style="font-size: 13px; color: rgba(255,255,255,0.6);">${a.action} · ${a.target_type}</div>
              <div style="font-size: 11px; color: rgba(255,255,255,0.2);">${a.admin_name} · ${AdminDashboard.timeAgo(a.created_at)}</div>
            </div>
          </div>
        `;
      }).join("");
    });
  },

  loadTopItems: function() {
    var container = document.getElementById("top-items");
    if (!container) return;

    _sb.from("user_inventory").select("item_id, item_name, item_category, item_image").then(function(result) {
      var items = result.data || [];
      var counts = {};
      items.forEach(function(inv) {
        if (!counts[inv.item_id]) {
          counts[inv.item_id] = { name: inv.item_name, category: inv.item_category, image: inv.item_image, count: 0 };
        }
        counts[inv.item_id].count++;
      });

      var topItems = Object.keys(counts)
        .map(function(k) { return Object.assign({ id: k }, counts[k]); })
        .sort(function(a, b) { return b.count - a.count; })
        .slice(0, 5);

      if (topItems.length === 0) {
        container.innerHTML = '<div style="text-align: center; padding: 20px; color: rgba(255,255,255,0.2);">Nenhuma venda ainda</div>';
        return;
      }

      container.innerHTML = topItems.map(function(item, i) {
        var colors = ["#FFB84D", "#C0C0C0", "#CD7F32", "#3B82F6", "#A855F7"];
        return `
          <div style="display: flex; align-items: center; gap: 12px; padding: 10px 0; border-bottom: 1px solid rgba(255,255,255,0.04);">
            <div style="width: 28px; height: 28px; border-radius: 8px; background: ${colors[i]}20; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 900; color: ${colors[i]};">
              ${i + 1}
            </div>
            <div style="width: 38px; height: 38px; border-radius: 10px; overflow: hidden; background: rgba(255,255,255,0.05); flex-shrink: 0;">
              ${item.image
                ? `<img src="${item.image}" style="width:100%;height:100%;object-fit:cover;">`
                : `<i class="ph ph-gift" style="font-size: 16px; color: rgba(255,255,255,0.2); display: flex; align-items: center; justify-content: center; width: 100%; height: 100%;"></i>`
              }
            </div>
            <div style="flex: 1; min-width: 0;">
              <div style="font-size: 13px; font-weight: 700; color: #fff;">${item.name}</div>
              <div style="font-size: 11px; color: rgba(255,255,255,0.25);">${item.category}</div>
            </div>
            <div style="font-size: 14px; font-weight: 800; color: #FF5C4D;">${item.count}x</div>
          </div>
        `;
      }).join("");
    });
  },

  // ═══════════════════════════════════════
  //  USERS
  // ═══════════════════════════════════════

  renderUsers: function() {
    var self = this;
    var container = document.getElementById("admin-content");
    if (!container) return;

    container.innerHTML = `
      <div>
        <!-- Header -->
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 24px; flex-wrap: wrap; gap: 12px;">
          <div style="display: flex; gap: 8px;">
            <button onclick="AdminDashboard.filterUsers('all')" class="admin-user-filter" data-filter="all" style="padding: 8px 18px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.08); background: rgba(255,92,77,0.15); color: #FF5C4D; font-size: 13px; font-weight: 700; cursor: pointer;">Todos</button>
            <button onclick="AdminDashboard.filterUsers('admin')" class="admin-user-filter" data-filter="admin" style="padding: 8px 18px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.08); background: transparent; color: rgba(255,255,255,0.4); font-size: 13px; font-weight: 700; cursor: pointer;">Admins</button>
            <button onclick="AdminDashboard.filterUsers('vip')" class="admin-user-filter" data-filter="vip" style="padding: 8px 18px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.08); background: transparent; color: rgba(255,255,255,0.4); font-size: 13px; font-weight: 700; cursor: pointer;">VIP</button>
            <button onclick="AdminDashboard.filterUsers('banned')" class="admin-user-filter" data-filter="banned" style="padding: 8px 18px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.08); background: transparent; color: rgba(255,255,255,0.4); font-size: 13px; font-weight: 700; cursor: pointer;">Banidos</button>
          </div>
          <div style="position: relative;">
            <i class="ph ph-magnifying-glass" style="position: absolute; left: 12px; top: 50%; transform: translateY(-50%); font-size: 16px; color: rgba(255,255,255,0.2);"></i>
            <input placeholder="Buscar usuários..." oninput="AdminDashboard.searchUsers(this.value)" style="
              padding: 10px 14px 10px 38px; background: rgba(255,255,255,0.05);
              border: 1px solid rgba(255,255,255,0.06); border-radius: 10px;
              color: #fff; font-size: 13px; outline: none; width: 250px;
            ">
          </div>
        </div>

        <!-- Users Table -->
        <div style="background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.06); border-radius: 18px; overflow: hidden;">
          <!-- Table header -->
          <div style="display: grid; grid-template-columns: 2fr 1fr 1fr 1fr 1fr 120px; padding: 14px 20px; background: rgba(255,255,255,0.02); border-bottom: 1px solid rgba(255,255,255,0.06);">
            ${["Usuário", "Email", "Nível", "VIP", "Cadastro", "Ações"].map(function(h) {
              return `<div style="font-size: 11px; font-weight: 700; color: rgba(255,255,255,0.3); text-transform: uppercase; letter-spacing: 0.5px;">${h}</div>`;
            }).join("")}
          </div>
          <div id="users-table-body">
            <div style="text-align: center; padding: 40px; color: rgba(255,255,255,0.2);">Carregando usuários...</div>
          </div>
        </div>
      </div>
    `;

    this.loadUsers();
  },

  loadUsers: function(query) {
    var self = this;
    var container = document.getElementById("users-table-body");
    if (!container) return;

    var q = _sb.from("profiles").select("id, name, username, avatar, email, level, xp, is_admin, is_premium, is_banned, created_at").order("created_at", { ascending: false }).limit(50);

    if (query) {
      q = q.or("name.ilike.%" + query + "%,email.ilike.%" + query + "%");
    }

    q.then(function(result) {
      self.users = result.data || [];
      self.renderUsersTable(self.users);
    });
  },

  renderUsersTable: function(users) {
    var container = document.getElementById("users-table-body");
    if (!container) return;

    if (users.length === 0) {
      container.innerHTML = '<div style="text-align: center; padding: 40px; color: rgba(255,255,255,0.2);">Nenhum usuário encontrado</div>';
      return;
    }

    container.innerHTML = users.map(function(u) {
      return `
        <div style="display: grid; grid-template-columns: 2fr 1fr 1fr 1fr 1fr 120px; padding: 14px 20px; border-bottom: 1px solid rgba(255,255,255,0.03); align-items: center; transition: background 0.2s;"
             onmouseover="(this as HTMLElement).style.background ='rgba(255,255,255,0.02)'"
             onmouseout="(this as HTMLElement).style.background ='transparent'">

          <div style="display: flex; align-items: center; gap: 10px;">
            <div style="width: 36px; height: 36px; border-radius: 10px; overflow: hidden;">
              <img src="${u.avatar || "https://api.dicebear.com/9.x/adventurer/svg?seed=geek1"}" style="width:100%;height:100%;object-fit:cover;">
            </div>
            <div>
              <div style="font-size: 13px; font-weight: 700; color: #fff;">${u.name || "—"}</div>
              <div style="font-size: 11px; color: rgba(255,255,255,0.25);">@${u.username || ""}</div>
            </div>
          </div>

          <div style="font-size: 12px; color: rgba(255,255,255,0.4);">${u.email || "—"}</div>

          <div>
            <span style="padding: 3px 10px; border-radius: 6px; background: rgba(59,130,246,0.1); color: #3B82F6; font-size: 11px; font-weight: 700;">Nv ${u.level || 1}</span>
          </div>

          <div>
            ${u.is_premium
              ? '<span style="padding: 3px 10px; border-radius: 6px; background: rgba(255,184,77,0.12); color: #FFB84D; font-size: 11px; font-weight: 700;">VIP</span>'
              : '<span style="font-size: 11px; color: rgba(255,255,255,0.2);">—</span>'
            }
            ${u.is_admin
              ? '<span style="padding: 3px 8px; border-radius: 6px; background: rgba(255,92,77,0.12); color: #FF5C4D; font-size: 10px; font-weight: 700; margin-left: 4px;">ADMIN</span>'
              : ""
            }
          </div>

          <div style="font-size: 11px; color: rgba(255,255,255,0.25);">${u.created_at ? new Date(u.created_at).toLocaleDateString("pt-BR") : "—"}</div>

          <div style="display: flex; gap: 4px;">
            <button onclick="AdminDashboard.toggleUserVip('${u.id}', ${!u.is_premium})" title="${u.is_premium ? "Remover VIP" : "Dar VIP"}" style="
              width: 30px; height: 30px; border-radius: 8px; border: none;
              background: rgba(255,184,77,0.1); color: #FFB84D; cursor: pointer;
              display: flex; align-items: center; justify-content: center;
            "><i class="ph ph-crown" style="font-size: 14px;"></i></button>
            <button onclick="AdminDashboard.toggleUserAdmin('${u.id}', ${!u.is_admin})" title="${u.is_admin ? "Remover Admin" : "Tornar Admin"}" style="
              width: 30px; height: 30px; border-radius: 8px; border: none;
              background: rgba(255,92,77,0.1); color: #FF5C4D; cursor: pointer;
              display: flex; align-items: center; justify-content: center;
            "><i class="ph ph-shield" style="font-size: 14px;"></i></button>
            <button onclick="AdminDashboard.toggleUserBan('${u.id}', ${!u.is_banned})" title="${u.is_banned ? "Desbanir" : "Banir"}" style="
              width: 30px; height: 30px; border-radius: 8px; border: none;
              background: rgba(255,82,82,0.1); color: #FF5252; cursor: pointer;
              display: flex; align-items: center; justify-content: center;
            "><i class="ph ph-${u.is_banned ? "lock-open" : "lock"}" style="font-size: 14px;"></i></button>
          </div>
        </div>
      `;
    }).join("");
  },

  searchUsers: function(query) {
    clearTimeout(this._searchTimeout);
    var self = this;
    this._searchTimeout = setTimeout(function() { self.loadUsers(query); }, 300);
  },

  filterUsers: function(filter) {
    document.querySelectorAll(".admin-user-filter").forEach(function(btn) {
      var active = btn.getAttribute("data-filter") === filter;
      (btn as HTMLElement).style.background = active ? "rgba(255,92,77,0.15)" : "transparent";
      (btn as HTMLElement).style.color = active ? "#FF5C4D" : "rgba(255,255,255,0.4)";
    });

    var filtered = this.users;
    if (filter === "admin") filtered = this.users.filter(function(u) { return u.is_admin; });
    else if (filter === "vip") filtered = this.users.filter(function(u) { return u.is_premium; });
    else if (filter === "banned") filtered = this.users.filter(function(u) { return u.is_banned; });

    this.renderUsersTable(filtered);
  },

  toggleUserVip: function(userId, giveVip) {
    var self = this;
    _sb.from("profiles").update({ is_premium: giveVip }).eq("id", userId).then(function() {
      App.toast("success", giveVip ? "VIP ativado" : "VIP removido", giveVip ? "Usuário agora é VIP" : "VIP removido do usuário");
      self.logAction(giveVip ? "create" : "update", "user_vip", userId, giveVip ? "VIP granted" : "VIP removed");
      self.loadUsers();
    });
  },

  toggleUserAdmin: function(userId, makeAdmin) {
    var self = this;
    _sb.from("profiles").update({ is_admin: makeAdmin, is_premium: makeAdmin }).eq("id", userId).then(function() {
      App.toast("success", makeAdmin ? "Promovido a Admin" : "Admin removido", makeAdmin ? "Usuário agora é administrador" : "Permissões de admin removidas");
      self.logAction(makeAdmin ? "create" : "update", "user_admin", userId, makeAdmin ? "Admin granted" : "Admin removed");
      self.loadUsers();
    });
  },

  toggleUserBan: function(userId, doBan) {
    var self = this;
    if (doBan && !confirm("Tem certeza que deseja banir este usuário?")) return;
    _sb.from("profiles").update({ is_banned: doBan }).eq("id", userId).then(function() {
      App.toast("success", doBan ? "Usuário banido" : "Usuário desbanido", doBan ? "Usuário foi banido da plataforma" : "Banimento removido");
      self.logAction(doBan ? "delete" : "update", "user_ban", userId, doBan ? "User banned" : "User unbanned");
      self.loadUsers();
    });
  },

  // ═══════════════════════════════════════
  //  SHOP MANAGEMENT
  // ═══════════════════════════════════════

  renderShop: function() {
    var self = this;
    var container = document.getElementById("admin-content");
    if (!container) return;

    container.innerHTML = `
      <div>
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 24px; flex-wrap: wrap; gap: 12px;">
          <div>
            <div style="font-size: 18px; font-weight: 800; color: #fff;">Gerenciar Itens da Loja</div>
            <div style="font-size: 13px; color: rgba(255,255,255,0.3);">Adicione, edite ou remova itens da loja</div>
          </div>
          <button onclick="AdminDashboard.showAddItem()" style="
            padding: 12px 24px; border: none; border-radius: 12px;
            background: linear-gradient(135deg, #FF5C4D, #E04030);
            color: #fff; font-weight: 800; font-size: 14px; cursor: pointer;
            display: flex; align-items: center; gap: 8px;
          ">
            <i class="ph ph-plus-circle" style="font-size: 18px;"></i>
            Novo Item
          </button>
        </div>

        <!-- Filters -->
        <div style="display: flex; gap: 8px; margin-bottom: 20px; overflow-x: auto;">
          ${["all", "frame", "banner", "badge", "theme", "title", "effect", "pet", "accessory"].map(function(cat, i) {
            var labels = { all: "Tudo", frame: "Molduras", banner: "Banners", badge: "Badges", theme: "Temas", title: "Títulos", effect: "Efeitos", pet: "Mascotes", accessory: "Acessórios" };
            return `
              <button onclick="AdminDashboard.filterShopItems('${cat}')" class="admin-shop-filter" data-filter="${cat}" style="
                padding: 8px 16px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.08);
                background: ${i === 0 ? "rgba(255,92,77,0.15)" : "transparent"};
                color: ${i === 0 ? "#FF5C4D" : "rgba(255,255,255,0.4)"};
                font-size: 12px; font-weight: 700; cursor: pointer; white-space: nowrap;
              ">${labels[cat]}</button>
            `;
          }).join("")}
        </div>

        <!-- Items Grid -->
        <div id="admin-shop-grid" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 16px;">
          <div style="grid-column: 1/-1; text-align: center; padding: 40px; color: rgba(255,255,255,0.2);">Carregando itens...</div>
        </div>
      </div>
    `;

    this.loadShopItems();
  },

  loadShopItems: function() {
    var self = this;
    _sb.from("shop_items").select("*").order("created_at", { ascending: false }).then(function(result) {
      self.items = result.data || [];
      self.renderShopGrid(self.items);
    });
  },

  renderShopGrid: function(items) {
    var container = document.getElementById("admin-shop-grid");
    if (!container) return;

    var rarityColors = {
      common: { color: "#9CA3AF", bg: "rgba(156,163,175,0.1)" },
      rare: { color: "#3B82F6", bg: "rgba(59,130,246,0.1)" },
      epic: { color: "#A855F7", bg: "rgba(168,85,247,0.1)" },
      legendary: { color: "#F59E0B", bg: "rgba(245,158,11,0.1)" },
    };

    container.innerHTML = items.map(function(item) {
      var rarity = rarityColors[item.rarity] || rarityColors.common;
      return `
        <div style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06); border-radius: 16px; overflow: hidden;">
          <div style="height: 120px; background: ${rarity.bg}; display: flex; align-items: center; justify-content: center; position: relative;">
            ${item.image_url
              ? `<img src="${item.image_url}" style="width:100%;height:100%;object-fit:cover;" onerror="(this as HTMLElement).style.display ='none'">`
              : `<i class="ph ph-gift" style="font-size: 32px; color: ${rarity.color}30;"></i>`
            }
            <div style="position: absolute; top: 8px; left: 8px; padding: 3px 8px; border-radius: 6px; background: ${rarity.bg}; border: 1px solid ${rarity.color}30;">
              <span style="font-size: 9px; font-weight: 800; color: ${rarity.color}; text-transform: uppercase;">${item.rarity}</span>
            </div>
            ${!item.active ? `
              <div style="position: absolute; inset: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center;">
                <span style="padding: 4px 12px; border-radius: 8px; background: rgba(255,82,82,0.2); color: #FF5252; font-size: 11px; font-weight: 800;">INATIVO</span>
              </div>
            ` : ""}
          </div>
          <div style="padding: 14px;">
            <div style="font-size: 14px; font-weight: 800; color: #fff; margin-bottom: 2px;">${item.name}</div>
            <div style="font-size: 11px; color: rgba(255,255,255,0.25); margin-bottom: 10px;">${item.type || item.category}</div>
            <div style="display: flex; align-items: center; justify-content: space-between;">
              <div style="font-size: 16px; font-weight: 900; color: #FF5C4D;">R$ ${((item.price || 0) / 100).toFixed(2).replace(".", ",")}</div>
              <div style="display: flex; gap: 4px;">
                <button onclick="AdminDashboard.toggleItemActive('${item.id}', ${!item.active})" style="width: 28px; height: 28px; border-radius: 8px; border: none; background: rgba(46,204,113,0.1); color: #2ECC71; cursor: pointer; display: flex; align-items: center; justify-content: center;">
                  <i class="ph ph-${item.active ? "eye" : "eye-slash"}" style="font-size: 14px;"></i>
                </button>
                <button onclick="AdminDashboard.deleteItem('${item.id}')" style="width: 28px; height: 28px; border-radius: 8px; border: none; background: rgba(255,82,82,0.1); color: #FF5252; cursor: pointer; display: flex; align-items: center; justify-content: center;">
                  <i class="ph ph-trash" style="font-size: 14px;"></i>
                </button>
              </div>
            </div>
          </div>
        </div>
      `;
    }).join("");
  },

  filterShopItems: function(cat) {
    document.querySelectorAll(".admin-shop-filter").forEach(function(btn) {
      var active = btn.getAttribute("data-filter") === cat;
      (btn as HTMLElement).style.background = active ? "rgba(255,92,77,0.15)" : "transparent";
      (btn as HTMLElement).style.color = active ? "#FF5C4D" : "rgba(255,255,255,0.4)";
    });

    var filtered = this.items;
    if (cat !== "all") {
      filtered = this.items.filter(function(item) { return item.type === cat || item.category === cat; });
    }
    this.renderShopGrid(filtered);
  },

  showAddItem: function() {
    App.openModal("Adicionar Item", `
      <div>
        <div style="margin-bottom: 14px;">
          <div style="font-size: 11px; font-weight: 700; color: rgba(255,255,255,0.4); margin-bottom: 6px;">NOME</div>
          <input id="ai-name" placeholder="Nome do item" style="width:100%;padding:12px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.08);border-radius:10px;color:#fff;font-size:14px;outline:none;">
        </div>
        <div style="margin-bottom: 14px;">
          <div style="font-size: 11px; font-weight: 700; color: rgba(255,255,255,0.4); margin-bottom: 6px;">DESCRIÇÃO</div>
          <textarea id="ai-desc" rows="2" placeholder="Descrição" style="width:100%;padding:12px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.08);border-radius:10px;color:#fff;font-size:14px;outline:none;resize:vertical;"></textarea>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:14px;">
          <div>
            <div style="font-size:11px;font-weight:700;color:rgba(255,255,255,0.4);margin-bottom:6px;">TIPO</div>
            <select id="ai-type" style="width:100%;padding:12px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.08);border-radius:10px;color:#fff;font-size:14px;outline:none;">
              ${["frame", "banner", "badge", "theme", "title", "effect", "pet", "accessory"].map(function(t) {
                return `<option value="${t}">${t}</option>`;
              }).join("")}
            </select>
          </div>
          <div>
            <div style="font-size:11px;font-weight:700;color:rgba(255,255,255,0.4);margin-bottom:6px;">RARIDADE</div>
            <select id="ai-rarity" style="width:100%;padding:12px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.08);border-radius:10px;color:#fff;font-size:14px;outline:none;">
              ${["common", "rare", "epic", "legendary"].map(function(r) {
                return `<option value="${r}">${r}</option>`;
              }).join("")}
            </select>
          </div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:14px;">
          <div>
            <div style="font-size:11px;font-weight:700;color:rgba(255,255,255,0.4);margin-bottom:6px;">PREÇO (centavos)</div>
            <input id="ai-price" type="number" placeholder="499" style="width:100%;padding:12px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.08);border-radius:10px;color:#fff;font-size:14px;outline:none;">
          </div>
          <div>
            <div style="font-size:11px;font-weight:700;color:rgba(255,255,255,0.4);margin-bottom:6px;">PREÇO ORIGINAL (centavos)</div>
            <input id="ai-original" type="number" placeholder="999" style="width:100%;padding:12px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.08);border-radius:10px;color:#fff;font-size:14px;outline:none;">
          </div>
        </div>
        <div style="margin-bottom:14px;">
          <div style="font-size:11px;font-weight:700;color:rgba(255,255,255,0.4);margin-bottom:6px;">URL DA IMAGEM</div>
          <input id="ai-image" placeholder="https://..." style="width:100%;padding:12px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.08);border-radius:10px;color:#fff;font-size:14px;outline:none;">
        </div>
        <div style="display:flex;align-items:center;gap:16px;margin-bottom:20px;">
          <label style="display:flex;align-items:center;gap:8px;cursor:pointer;">
            <input id="ai-vip" type="checkbox" style="width:18px;height:18px;accent-color:#FFB84D;">
            <span style="font-size:13px;color:rgba(255,255,255,0.5);">Exclusivo VIP</span>
          </label>
          <label style="display:flex;align-items:center;gap:8px;cursor:pointer;">
            <input id="ai-limited" type="checkbox" style="width:18px;height:18px;accent-color:#FF5C4D;">
            <span style="font-size:13px;color:rgba(255,255,255,0.5);">Edição Limitada</span>
          </label>
        </div>
        <button onclick="AdminDashboard.createItem()" style="
          width:100%;padding:16px;border:none;border-radius:14px;
          background:linear-gradient(135deg,#2ECC71,#27AE60);
          color:#fff;font-size:16px;font-weight:800;cursor:pointer;
        ">
          <i class="ph ph-plus-circle" style="margin-right:8px;"></i>Criar Item
        </button>
      </div>
    `);
  },

  createItem: function() {
    var self = this;
    var name = (document.getElementById("ai-name") || {}).value || "";
    if (!name.trim()) {
      App.toast("error", "Nome obrigatório");
      return;
    }

    var item = {
      id: this.uid(),
      name: name.trim(),
      description: (document.getElementById("ai-desc") || {}).value || "",
      type: (document.getElementById("ai-type") || {}).value || "effect",
      category: (document.getElementById("ai-type") || {}).value || "effect",
      rarity: (document.getElementById("ai-rarity") || {}).value || "common",
      price: parseInt((document.getElementById("ai-price") || {}).value) || 0,
      original_price: parseInt((document.getElementById("ai-original") || {}).value) || 0,
      image_url: (document.getElementById("ai-image") || {}).value || "",
      is_vip: (document.getElementById("ai-vip") || {}).checked || false,
      is_limited: (document.getElementById("ai-limited") || {}).checked || false,
      active: true,
      stock: -1,
      created_at: new Date().toISOString()
    };

    _sb.from("shop_items").insert(item).then(function(result) {
      if (result.error) {
        App.toast("error", "Erro", result.error.message);
        return;
      }
      App.closeModal();
      App.toast("success", "Item criado!", item.name + " foi adicionado à loja");
      self.logAction("create", "shop_item", item.id, item.name);
      self.loadShopItems();
    });
  },

  toggleItemActive: function(itemId, active) {
    var self = this;
    _sb.from("shop_items").update({ active: active }).eq("id", itemId).then(function() {
      App.toast("success", active ? "Item ativado" : "Item desativado", "");
      self.logAction("update", "shop_item", itemId, active ? "Activated" : "Deactivated");
      self.loadShopItems();
    });
  },

  deleteItem: function(itemId) {
    var self = this;
    if (!confirm("Excluir este item permanentemente?")) return;
    _sb.from("shop_items").delete().eq("id", itemId).then(function() {
      App.toast("success", "Item excluído", "");
      self.logAction("delete", "shop_item", itemId, "Deleted");
      self.loadShopItems();
    });
  },

  // ═══════════════════════════════════════
  //  CONTENT / COMMUNITIES / TRANSACTIONS
  // ═══════════════════════════════════════

  renderContent: function() {
    var container = document.getElementById("admin-content");
    if (!container) return;
    container.innerHTML = `
      <div>
        <div style="font-size: 18px; font-weight: 800; color: #fff; margin-bottom: 20px;">Conteúdo do Site</div>
        <div id="admin-content-list">
          <div style="text-align: center; padding: 40px; color: rgba(255,255,255,0.2);">Carregando obras...</div>
        </div>
      </div>
    `;

    _sb.from("works").select("*").order("created_at", { ascending: false }).limit(30).then(function(result) {
      var works = result.data || [];
      var container = document.getElementById("admin-content-list");
      if (!container) return;

      if (works.length === 0) {
        container.innerHTML = '<div style="text-align:center;padding:40px;color:rgba(255,255,255,0.2);">Nenhuma obra publicada</div>';
        return;
      }

      container.innerHTML = `
        <div style="background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.06); border-radius: 18px; overflow: hidden;">
          ${works.map(function(w) {
            return `
              <div style="display: flex; align-items: center; gap: 14px; padding: 14px 20px; border-bottom: 1px solid rgba(255,255,255,0.03);">
                <div style="width: 44px; height: 44px; border-radius: 10px; overflow: hidden; background: rgba(255,255,255,0.05); flex-shrink: 0;">
                  ${w.cover
                    ? `<img src="${w.cover}" style="width:100%;height:100%;object-fit:cover;">`
                    : `<i class="ph ph-book" style="font-size: 18px; color: rgba(255,255,255,0.15); display: flex; align-items: center; justify-content: center; width: 100%; height: 100%;"></i>`
                  }
                </div>
                <div style="flex: 1; min-width: 0;">
                  <div style="font-size: 14px; font-weight: 700; color: #fff;">${w.title || "Sem título"}</div>
                  <div style="font-size: 11px; color: rgba(255,255,255,0.25);">${w.content_type || w.type || ""} · ${w.status || ""}</div>
                </div>
                <div style="font-size: 12px; color: rgba(255,255,255,0.3);">${w.views_count || 0} views</div>
                <button onclick="AdminDashboard.deleteContent('${w.id}')" style="width: 28px; height: 28px; border-radius: 8px; border: none; background: rgba(255,82,82,0.1); color: #FF5252; cursor: pointer;">
                  <i class="ph ph-trash" style="font-size: 14px;"></i>
                </button>
              </div>
            `;
          }).join("")}
        </div>
      `;
    });
  },

  deleteContent: function(workId) {
    var self = this;
    if (!confirm("Excluir esta obra?")) return;
    _sb.from("works").delete().eq("id", workId).then(function() {
      App.toast("success", "Obra excluída", "");
      self.logAction("delete", "work", workId, "Content deleted");
      self.renderContent();
    });
  },

  renderCommunities: function() {
    var container = document.getElementById("admin-content");
    if (!container) return;
    container.innerHTML = `
      <div>
        <div style="font-size: 18px; font-weight: 800; color: #fff; margin-bottom: 20px;">Comunidades</div>
        <div id="admin-communities-list">
          <div style="text-align: center; padding: 40px; color: rgba(255,255,255,0.2);">Carregando comunidades...</div>
        </div>
      </div>
    `;

    _sb.from("communities").select("*").order("member_count", { ascending: false }).limit(30).then(function(result) {
      var communities = result.data || [];
      var container = document.getElementById("admin-communities-list");
      if (!container) return;

      if (communities.length === 0) {
        container.innerHTML = '<div style="text-align:center;padding:40px;color:rgba(255,255,255,0.2);">Nenhuma comunidade</div>';
        return;
      }

      container.innerHTML = `
        <div style="background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.06); border-radius: 18px; overflow: hidden;">
          ${communities.map(function(c) {
            return `
              <div style="display: flex; align-items: center; gap: 14px; padding: 14px 20px; border-bottom: 1px solid rgba(255,255,255,0.03);">
                <div style="width: 44px; height: 44px; border-radius: 12px; overflow: hidden; background: rgba(255,92,77,0.1); display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                  ${c.icon
                    ? `<img src="${c.icon}" style="width:100%;height:100%;object-fit:cover;">`
                    : `<i class="ph ph-users-three" style="font-size: 18px; color: #FF5C4D;"></i>`
                  }
                </div>
                <div style="flex: 1; min-width: 0;">
                  <div style="font-size: 14px; font-weight: 700; color: #fff;">${c.name || "—"}</div>
                  <div style="font-size: 11px; color: rgba(255,255,255,0.25);">${c.category || ""} · ${c.is_public ? "Pública" : "Privada"}</div>
                </div>
                <div style="font-size: 12px; color: rgba(255,255,255,0.3);">${c.member_count || c.members_count || 0} membros</div>
                <button onclick="AdminDashboard.deleteCommunity('${c.id}')" style="width: 28px; height: 28px; border-radius: 8px; border: none; background: rgba(255,82,82,0.1); color: #FF5252; cursor: pointer;">
                  <i class="ph ph-trash" style="font-size: 14px;"></i>
                </button>
              </div>
            `;
          }).join("")}
        </div>
      `;
    });
  },

  deleteCommunity: function(communityId) {
    var self = this;
    if (!confirm("Excluir esta comunidade?")) return;
    _sb.from("communities").delete().eq("id", communityId).then(function() {
      App.toast("success", "Comunidade excluída", "");
      self.logAction("delete", "community", communityId, "Deleted");
      self.renderCommunities();
    });
  },

  renderTransactions: function() {
    var container = document.getElementById("admin-content");
    if (!container) return;
    container.innerHTML = `
      <div>
        <div style="font-size: 18px; font-weight: 800; color: #fff; margin-bottom: 20px;">Transações</div>
        <div id="admin-transactions-list">
          <div style="text-align: center; padding: 40px; color: rgba(255,255,255,0.2);">Carregando transações...</div>
        </div>
      </div>
    `;

    _sb.from("transactions").select("*").order("created_at", { ascending: false }).limit(50).then(function(result) {
      var transactions = result.data || [];
      var container = document.getElementById("admin-transactions-list");
      if (!container) return;

      if (transactions.length === 0) {
        container.innerHTML = '<div style="text-align:center;padding:40px;color:rgba(255,255,255,0.2);">Nenhuma transação</div>';
        return;
      }

      container.innerHTML = `
        <div style="background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.06); border-radius: 18px; overflow: hidden;">
          <div style="display: grid; grid-template-columns: 2fr 1fr 1fr 1fr 1fr; padding: 12px 20px; background: rgba(255,255,255,0.02); border-bottom: 1px solid rgba(255,255,255,0.06);">
            ${["Item", "Usuário", "Valor", "Método", "Status"].map(function(h) {
              return `<div style="font-size: 10px; font-weight: 700; color: rgba(255,255,255,0.3); text-transform: uppercase; letter-spacing: 0.5px;">${h}</div>`;
            }).join("")}
          </div>
          ${transactions.map(function(t) {
            var statusColors = { approved: "#2ECC71", pending: "#FFB84D", rejected: "#FF5252" };
            var sc = statusColors[t.status] || "#9CA3AF";
            return `
              <div style="display: grid; grid-template-columns: 2fr 1fr 1fr 1fr 1fr; padding: 12px 20px; border-bottom: 1px solid rgba(255,255,255,0.03); align-items: center;">
                <div style="font-size: 13px; font-weight: 600; color: #fff;">${t.item_name || t.item_id}</div>
                <div style="font-size: 12px; color: rgba(255,255,255,0.35);">${t.user_id}</div>
                <div style="font-size: 13px; font-weight: 800; color: #FF5C4D;">R$ ${((t.amount || 0) / 100).toFixed(2).replace(".", ",")}</div>
                <div style="font-size: 12px; color: rgba(255,255,255,0.35);">${t.payment_method || "—"}</div>
                <div><span style="padding: 3px 10px; border-radius: 6px; background: ${sc}15; color: ${sc}; font-size: 11px; font-weight: 700; text-transform: uppercase;">${t.status}</span></div>
              </div>
            `;
          }).join("")}
        </div>
      `;
    });
  },

  renderAnalytics: function() {
    var container = document.getElementById("admin-content");
    if (!container) return;
    container.innerHTML = `
      <div>
        <div style="font-size: 18px; font-weight: 800; color: #fff; margin-bottom: 20px;">Analytics</div>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 16px;">
          ${[
            { title: "Visualizações", value: "12.4K", icon: "eye", color: "#3B82F6", change: "+18%" },
            { title: "Sessões", value: "8.2K", icon: "cursor", color: "#2ECC71", change: "+12%" },
            { title: "Tempo Médio", value: "4m 32s", icon: "clock", color: "#FFB84D", change: "+8%" },
            { title: "Taxa de Retorno", value: "67%", icon: "arrow-u-up-left", color: "#A855F7", change: "+5%" },
          ].map(function(s) {
            return `
              <div style="background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.06); border-radius: 18px; padding: 24px;">
                <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px;">
                  <div style="width: 44px; height: 44px; border-radius: 12px; background: ${s.color}12; display: flex; align-items: center; justify-content: center;">
                    <i class="ph ph-${s.icon}" style="font-size: 22px; color: ${s.color};"></i>
                  </div>
                  <div style="padding: 4px 10px; border-radius: 8px; background: rgba(46,204,113,0.1);">
                    <span style="font-size: 11px; font-weight: 700; color: #2ECC71;">${s.change}</span>
                  </div>
                </div>
                <div style="font-size: 32px; font-weight: 900; color: #fff; margin-bottom: 4px;">${s.value}</div>
                <div style="font-size: 13px; color: rgba(255,255,255,0.3);">${s.title}</div>
              </div>
            `;
          }).join("")}
        </div>
      </div>
    `;
  },

  loadActivity: function() {
    var container = document.getElementById("admin-content");
    if (!container) return;
    container.innerHTML = `
      <div>
        <div style="font-size: 18px; font-weight: 800; color: #fff; margin-bottom: 20px;">Log de Atividades</div>
        <div id="activity-log">
          <div style="text-align: center; padding: 40px; color: rgba(255,255,255,0.2);">Carregando...</div>
        </div>
      </div>
    `;

    _sb.from("admin_actions").select("*").order("created_at", { ascending: false }).limit(100).then(function(result) {
      var actions = result.data || [];
      var container = document.getElementById("activity-log");
      if (!container) return;

      if (actions.length === 0) {
        container.innerHTML = '<div style="text-align:center;padding:40px;color:rgba(255,255,255,0.2);">Nenhuma atividade registrada</div>';
        return;
      }

      var iconMap = {
        create: { icon: "plus-circle", color: "#2ECC71" },
        update: { icon: "pencil-simple", color: "#3B82F6" },
        delete: { icon: "trash", color: "#FF5252" },
      };

      container.innerHTML = `
        <div style="background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.06); border-radius: 18px; overflow: hidden;">
          ${actions.map(function(a) {
            var m = iconMap[a.action] || { icon: "pulse", color: "#FF5C4D" };
            return `
              <div style="display: flex; align-items: center; gap: 14px; padding: 14px 20px; border-bottom: 1px solid rgba(255,255,255,0.03);">
                <div style="width: 36px; height: 36px; border-radius: 10px; background: ${m.color}12; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                  <i class="ph ph-${m.icon}" style="font-size: 16px; color: ${m.color};"></i>
                </div>
                <div style="flex: 1; min-width: 0;">
                  <div style="font-size: 13px; font-weight: 600; color: rgba(255,255,255,0.6);">${a.action} ${a.target_type}</div>
                  <div style="font-size: 11px; color: rgba(255,255,255,0.2);">${a.details || ""}</div>
                </div>
                <div style="text-align: right;">
                  <div style="font-size: 12px; color: rgba(255,255,255,0.35);">${a.admin_name}</div>
                  <div style="font-size: 11px; color: rgba(255,255,255,0.15);">${AdminDashboard.timeAgo(a.created_at)}</div>
                </div>
              </div>
            `;
          }).join("")}
        </div>
      `;
    });
  },

  renderSettings: function() {
    var container = document.getElementById("admin-content");
    if (!container) return;
    container.innerHTML = `
      <div style="max-width: 600px;">
        <div style="font-size: 18px; font-weight: 800; color: #fff; margin-bottom: 24px;">Configurações</div>

        <div style="background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.06); border-radius: 18px; padding: 24px; margin-bottom: 16px;">
          <div style="font-size: 16px; font-weight: 700; color: #fff; margin-bottom: 16px;">Acesso Admin</div>
          <div style="font-size: 13px; color: rgba(255,255,255,0.4); line-height: 1.8;">
            <p>Para adicionar um novo admin, rode no SQL do Supabase:</p>
            <code style="display: block; padding: 12px; background: rgba(255,255,255,0.04); border-radius: 10px; margin: 8px 0; font-size: 12px; color: #2ECC71;">
              UPDATE profiles SET is_admin = true, is_premium = true<br>WHERE email = 'email_do_admin@email.com';
            </code>
          </div>
        </div>

        <div style="background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.06); border-radius: 18px; padding: 24px; margin-bottom: 16px;">
          <div style="font-size: 16px; font-weight: 700; color: #fff; margin-bottom: 16px;">Pagamento (Mercado Pago)</div>
          <div style="font-size: 13px; color: rgba(255,255,255,0.4); line-height: 1.8;">
            <p>Para ativar pagamentos reais:</p>
            <ol style="padding-left: 20px; margin: 8px 0;">
              <li>Crie conta no Mercado Pago</li>
              <li>Pegue o Access Token</li>
              <li>Rode: <code style="background: rgba(255,255,255,0.06); padding: 2px 8px; border-radius: 6px; color: #FFB84D;">supabase secrets set MP_ACCESS_TOKEN=seu_token</code></li>
              <li>Deploy: <code style="background: rgba(255,255,255,0.06); padding: 2px 8px; border-radius: 6px; color: #FFB84D;">supabase functions deploy create-payment</code></li>
              <li>Mude <code>demoMode: false</code> no <code>payment.js</code></li>
            </ol>
          </div>
        </div>

        <div style="background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.06); border-radius: 18px; padding: 24px;">
          <div style="font-size: 16px; font-weight: 700; color: #fff; margin-bottom: 16px;">Ações do Sistema</div>
          <div style="display: flex; flex-direction: column; gap: 10px;">
            <button onclick="AdminDashboard.exportData()" style="padding: 14px; border: 1px solid rgba(255,255,255,0.08); border-radius: 12px; background: transparent; color: rgba(255,255,255,0.5); font-size: 14px; font-weight: 700; cursor: pointer; display: flex; align-items: center; gap: 10px;">
              <i class="ph ph-download-simple" style="font-size: 18px;"></i>
              Exportar Dados
            </button>
            <button onclick="AdminDashboard.clearCache()" style="padding: 14px; border: 1px solid rgba(255,255,255,0.08); border-radius: 12px; background: transparent; color: rgba(255,255,255,0.5); font-size: 14px; font-weight: 700; cursor: pointer; display: flex; align-items: center; gap: 10px;">
              <i class="ph ph-broom" style="font-size: 18px;"></i>
              Limpar Cache
            </button>
          </div>
        </div>
      </div>
    `;
  },

  exportData: function() {
    App.toast("info", "Exportando...", "Preparando dados para download");
  },

  clearCache: function() {
    localStorage.removeItem("brgeek_home_cache");
    localStorage.removeItem("brgeek_library_cache");
    App.toast("success", "Cache limpo", "Dados serão recarregados");
  },

  globalSearch: function(query) {
    // Busca global — pode expandir depois
  },
};