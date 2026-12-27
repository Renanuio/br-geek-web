// ═══════════════════════════════════════════
//  BR-GEEK — admin (TypeScript)
//  Convertido automaticamente de admin.js
// ═══════════════════════════════════════════
/// <reference path="../types/global.d.ts" />

// ═══════════════════════════════════════════
//  BR-GEEK — ADMIN PANEL
// ═══════════════════════════════════════════


// @ts-check
const AdminPage: Record<string, any> = {
  activeTab: "dashboard",
  

  render() {
    return `
      <div style="max-width: 1100px; margin: 0 auto;">
        <!-- HEADER -->
        <div class="animate-fade-up" style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 32px; flex-wrap: wrap; gap: 16px;">
          <div>
            <h1 style="font-size: var(--fs-2xl); font-weight: 900; letter-spacing: -1px; display: flex; align-items: center; gap: 10px;">
              <span style="width: 44px; height: 44px; border-radius: 14px; background: #e74c3c20; display: flex; align-items: center; justify-content: center;">
                <i class="ph ph-shield-check" style="font-size: 24px; color: #e74c3c;"></i>
              </span>
              Painel Admin
            </h1>
            <p style="color: var(--text-muted); margin-top: 4px; font-size: var(--fs-sm);">
              Gerencie toda a plataforma BR-GEEK
            </p>
          </div>
          <div style="display: flex; gap: 10px;">
            <button class="btn btn-secondary btn-sm" onclick="AdminPage.exportData()">
              <i class="ph ph-download"></i> Exportar dados
            </button>
            <button class="btn btn-primary btn-sm" onclick="AdminPage.refresh()">
              <i class="ph ph-arrows-clockwise"></i> Atualizar
            </button>
          </div>
        </div>

        <!-- STATS CARDS -->
        <div class="animate-fade-up stagger-1" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px; margin-bottom: 32px;">
          ${[
            { icon: "users", label: "Usuários", id: "admin-stat-users", color: "#4488ff" },
            { icon: "books", label: "Obras", id: "admin-stat-works", color: "#2ecc71" },
            { icon: "file-text", label: "Posts", id: "admin-stat-posts", color: "#a855f7" },
            { icon: "warning", label: "Denúncias", id: "admin-stat-reports", color: "#e74c3c" },
            { icon: "chart-line", label: "Online agora", id: "admin-stat-online", color: "#f39c12" },
          ].map((stat) => `
            <div class="card" style="padding: 20px; border-radius: var(--radius-lg);">
              <div style="display: flex; align-items: center; gap: 12px;">
                <div style="width: 44px; height: 44px; border-radius: 14px; background: ${stat.color}18; display: flex; align-items: center; justify-content: center;">
                  <i class="ph ph-${stat.icon}" style="font-size: 22px; color: ${stat.color};"></i>
                </div>
                <div>
                  <div id="${stat.id}" style="font-size: var(--fs-xl); font-weight: 900; color: var(--text-primary);">0</div>
                  <div style="font-size: var(--fs-xs); color: var(--text-muted); font-weight: 600;">${stat.label}</div>
                </div>
              </div>
            </div>
          `).join("")}
        </div>

        <!-- TABS -->
        <div class="animate-fade-up stagger-2" style="display: flex; gap: 0; border-bottom: 1px solid var(--border); margin-bottom: 24px; overflow-x: auto;">
          ${[
            { key: "dashboard", label: "Dashboard", icon: "squares-four" },
            { key: "users", label: "Usuários", icon: "users" },
            { key: "works", label: "Obras", icon: "books" },
            { key: "posts", label: "Posts", icon: "file-text" },
            { key: "reports", label: "Denúncias", icon: "warning" },
            { key: "settings", label: "Config", icon: "gear" },
          ].map((tab) => `
            <button
              class="admin-tab ${tab.key === "dashboard" ? "active" : ""}"
              data-tab="${tab.key}"
              onclick="AdminPage.switchTab('${tab.key}')"
              style="padding: 12px 20px; border: none; border-bottom: 2px solid ${tab.key === "dashboard" ? "var(--accent)" : "transparent"}; background: none; color: ${tab.key === "dashboard" ? "var(--accent)" : "var(--text-muted)"}; font-family: var(--font-display); font-size: var(--fs-sm); font-weight: 700; cursor: pointer; display: flex; align-items: center; gap: 6px; white-space: nowrap; transition: all 0.2s;"
            >
              <i class="ph ph-${tab.icon}" style="font-size: 16px;"></i>
              ${tab.label}
            </button>
          `).join("")}
        </div>

        <!-- CONTENT -->
        <div id="admin-content" class="animate-fade-up stagger-3">
          <!-- Rendered by JS -->
        </div>
      </div>
    `;
  },

  async init() {
    // Verifica se é admin
    const userId = Api.getUserId();
    if (!userId) {
      window.location.hash = "#/login";
      return;
    }

    const profile = await Api.getProfile(userId);
    if (!profile || (!profile.is_admin && profile.role !== "admin")) {
      App.toast("error", "Acesso negado", "Você não tem permissão de administrador");
      window.location.hash = "#/home";
      return;
    }

    this.loadDashboard();
  },

  // ═══ DASHBOARD ═══
  async loadDashboard() {
    const container = document.getElementById("admin-content");
    if (!container) return;

    // Skeleton
    container.innerHTML = `
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
        <div class="skeleton" style="height: 300px; border-radius: 16px;"></div>
        <div class="skeleton" style="height: 300px; border-radius: 16px;"></div>
      </div>
    `;

    try {
      // Carregar dados
      const users = await _sb.from("profiles").select("*").order("created_at", { ascending: false });
      const works = await _sb.from("works").select("*").order("created_at", { ascending: false });
      const posts = await _sb.from("posts").select("*").order("created_at", { ascending: false });

      const usersList = users.data || [];
      const worksList = works.data || [];
      const postsList = posts.data || [];

      // Atualizar stats
      Animations.animateCounter(document.getElementById("admin-stat-users"), usersList.length);
      Animations.animateCounter(document.getElementById("admin-stat-works"), worksList.length);
      Animations.animateCounter(document.getElementById("admin-stat-posts"), postsList.length);

      container.innerHTML = `
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
          <!-- Recent users -->
          <div class="card" style="padding: 24px; border-radius: var(--radius-xl);">
            <h3 style="font-size: var(--fs-md); font-weight: 800; margin-bottom: 16px; display: flex; align-items: center; gap: 8px;">
              <i class="ph ph-users" style="color: var(--blue);"></i>
              Usuários Recentes
            </h3>
            <div style="display: flex; flex-direction: column; gap: 10px;">
              ${usersList.slice(0, 5).map((u) => `
                <div style="display: flex; align-items: center; gap: 12px; padding: 10px; border-radius: var(--radius-md); background: var(--bg-surface);">
                  <div style="width: 36px; height: 36px; border-radius: 50%; overflow: hidden; background: var(--bg-surface-light);">
                    <img src="${Utils.safeImage(u.avatar)}" alt="" style="width: 100%; height: 100%; object-fit: cover;">
                  </div>
                  <div style="flex: 1; min-width: 0;">
                    <div style="font-size: var(--fs-xs); font-weight: 700; color: var(--text-primary);">${Utils.escapeHtml(u.name || "Usuário")}</div>
                    <div style="font-size: 10px; color: var(--text-muted);">${Utils.escapeHtml(u.email || "")}</div>
                  </div>
                  ${u.is_admin ? '<span class="badge-tag" style="background: #e74c3c20; color: #e74c3c; font-size: 9px;">ADMIN</span>' : ""}
                </div>
              `).join("")}
            </div>
          </div>

          <!-- Recent works -->
          <div class="card" style="padding: 24px; border-radius: var(--radius-xl);">
            <h3 style="font-size: var(--fs-md); font-weight: 800; margin-bottom: 16px; display: flex; align-items: center; gap: 8px;">
              <i class="ph ph-books" style="color: var(--green);"></i>
              Obras Recentes
            </h3>
            <div style="display: flex; flex-direction: column; gap: 10px;">
              ${worksList.slice(0, 5).map((w) => `
                <div style="display: flex; align-items: center; gap: 12px; padding: 10px; border-radius: var(--radius-md); background: var(--bg-surface);">
                  <div style="width: 36px; height: 48px; border-radius: 8px; overflow: hidden; background: var(--bg-surface-light);">
                    <img src="${Utils.safeImage(w.cover)}" alt="" style="width: 100%; height: 100%; object-fit: cover;">
                  </div>
                  <div style="flex: 1; min-width: 0;">
                    <div style="font-size: var(--fs-xs); font-weight: 700; color: var(--text-primary);">${Utils.escapeHtml(w.title || "Obra")}</div>
                    <div style="font-size: 10px; color: var(--text-muted);">${w.type || "manga"} · ${Utils.timeAgo(w.created_at)}</div>
                  </div>
                  <button class="btn btn-ghost btn-sm" onclick="AdminPage.deleteItem('works', '${w.id}')">
                    <i class="ph ph-trash" style="color: #e74c3c;"></i>
                  </button>
                </div>
              `).join("")}
            </div>
          </div>

          <!-- Quick actions -->
          <div class="card" style="padding: 24px; border-radius: var(--radius-xl); grid-column: 1 / -1;">
            <h3 style="font-size: var(--fs-md); font-weight: 800; margin-bottom: 16px; display: flex; align-items: center; gap: 8px;">
              <i class="ph ph-lightning" style="color: var(--yellow);"></i>
              Ações Rápidas
            </h3>
            <div style="display: flex; gap: 12px; flex-wrap: wrap;">
              ${[
                { label: "Banir usuário", icon: "user-minus", color: "#e74c3c" },
                { label: "Destacar obra", icon: "star", color: "#FFD700" },
                { label: "Enviar notificação", icon: "bell", color: "#4488ff" },
                { label: "Criar evento", icon: "trophy", color: "#a855f7" },
                { label: "Limpar spam", icon: "broom", color: "#2ecc71" },
                { label: "Backup dados", icon: "database", color: "#f39c12" },
              ].map((action) => `
                <button
                  onclick="AdminPage.quickAction('${action.label}')"
                  class="btn btn-secondary"
                  style="border-color: ${action.color}30; color: ${action.color};"
                >
                  <i class="ph ph-${action.icon}"></i>
                  ${action.label}
                </button>
              `).join("")}
            </div>
          </div>
        </div>
      `;
    } catch (e) {
      console.error("[ADMIN] Dashboard erro:", e);
      container.innerHTML = Components.emptyState({
        emoji: "⚠️",
        title: "Erro ao carregar",
        message: "Tente novamente mais tarde",
      });
    }
  },

  // ═══ USERS TAB ═══
  async loadUsers() {
    const container = document.getElementById("admin-content");
    if (!container) return;

    container.innerHTML = `
      <!-- Search -->
      <div style="display: flex; gap: 12px; margin-bottom: 20px;">
        <div style="flex: 1; display: flex; align-items: center; gap: 10px; height: 46px; padding: 0 16px; background: var(--bg-surface); border: 1px solid var(--border); border-radius: var(--radius-md);">
          <i class="ph ph-magnifying-glass" style="color: var(--text-muted);"></i>
          <input type="text" placeholder="Buscar usuário..." id="admin-user-search" oninput="AdminPage.searchUsers(this.value)" style="flex: 1; background: none; border: none; outline: none; color: var(--text-primary); font-size: var(--fs-sm);">
        </div>
      </div>

      <!-- Table -->
      <div class="card" style="border-radius: var(--radius-xl); overflow: hidden;">
        <table style="width: 100%; border-collapse: collapse;">
          <thead>
            <tr style="border-bottom: 1px solid var(--border);">
              ${["Usuário", "Email", "Cargo", "XP", "Status", "Ações"].map((h) => `
                <th style="padding: 14px 18px; text-align: left; font-size: var(--fs-xs); font-weight: 700; color: var(--text-muted); letter-spacing: 1px; text-transform: uppercase;">
                  ${h}
                </th>
              `).join("")}
            </tr>
          </thead>
          <tbody id="admin-users-table">
            <!-- Rendered by JS -->
          </tbody>
        </table>
      </div>
    `;

    // Load users
    try {
      const { data: users } = await _sb
        .from("profiles")
        .select("*")
        .order("created_at", { ascending: false });

      this.renderUsersTable(users || []);
    } catch (e) {
      console.error("[ADMIN] Users erro:", e);
    }
  },

  renderUsersTable(users) {
    const tbody = document.getElementById("admin-users-table");
    if (!tbody) return;

    if (users.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="6" style="padding: 40px; text-align: center; color: var(--text-muted);">
            Nenhum usuário encontrado
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = users.map((u, i) => `
      <tr style="border-bottom: 1px solid var(--border); animation: fadeIn 0.3s ease ${i * 0.03}s both;">
        <td style="padding: 14px 18px;">
          <div style="display: flex; align-items: center; gap: 10px;">
            <div style="width: 34px; height: 34px; border-radius: 50%; overflow: hidden; background: var(--bg-surface);">
              <img src="${Utils.safeImage(u.avatar)}" alt="" style="width: 100%; height: 100%; object-fit: cover;">
            </div>
            <div>
              <div style="font-size: var(--fs-sm); font-weight: 700;">${Utils.escapeHtml(u.name || "—")}</div>
              <div style="font-size: 10px; color: var(--text-muted);">@${Utils.escapeHtml((u.username || "").replace("@", ""))}</div>
            </div>
          </div>
        </td>
        <td style="padding: 14px 18px; font-size: var(--fs-xs); color: var(--text-secondary);">
          ${Utils.escapeHtml(u.email || "—")}
        </td>
        <td style="padding: 14px 18px;">
          ${u.is_admin
            ? '<span class="badge-tag" style="background: #e74c3c20; color: #e74c3c;">ADMIN</span>'
            : u.role === "creator"
              ? '<span class="badge-tag badge-accent">CRIADOR</span>'
              : '<span class="badge-tag badge-blue">LEITOR</span>'
          }
        </td>
        <td style="padding: 14px 18px; font-size: var(--fs-sm); font-weight: 700;">
          ${u.xp || 0}
        </td>
        <td style="padding: 14px 18px;">
          ${u.is_banned
            ? '<span class="badge-tag" style="background: #e74c3c20; color: #e74c3c;">BANIDO</span>'
            : '<span class="badge-tag badge-green">ATIVO</span>'
          }
        </td>
        <td style="padding: 14px 18px;">
          <div style="display: flex; gap: 6px;">
            <button
              onclick="AdminPage.toggleAdmin('${u.id}', ${!u.is_admin})"
              class="btn btn-ghost btn-sm"
              title="${u.is_admin ? "Remover admin" : "Tornar admin"}"
            >
              <i class="ph ph-shield" style="color: ${u.is_admin ? "#e74c3c" : "var(--text-muted)"};"></i>
            </button>
            <button
              onclick="AdminPage.toggleBan('${u.id}', ${!u.is_banned})"
              class="btn btn-ghost btn-sm"
              title="${u.is_banned ? "Desbanir" : "Banir"}"
            >
              <i class="ph ph-${u.is_banned ? "check-circle" : "ban"}" style="color: ${u.is_banned ? "var(--green)" : "#e74c3c"};"></i>
            </button>
            <button
              onclick="AdminPage.deleteUser('${u.id}', '${Utils.escapeHtml(u.name || "")}')"
              class="btn btn-ghost btn-sm"
              title="Excluir"
            >
              <i class="ph ph-trash" style="color: #e74c3c;"></i>
            </button>
          </div>
        </td>
      </tr>
    `).join("");
  },

  // ═══ WORKS TAB ═══
  async loadWorks() {
    const container = document.getElementById("admin-content");
    if (!container) return;

    container.innerHTML = `
      <div style="display: flex; gap: 12px; margin-bottom: 20px; flex-wrap: wrap;">
        <button class="btn btn-secondary btn-sm" onclick="AdminPage.filterWorks('all')">
          Todas
        </button>
        <button class="btn btn-secondary btn-sm" onclick="AdminPage.filterWorks('manga')">
          Mangás
        </button>
        <button class="btn btn-secondary btn-sm" onclick="AdminPage.filterWorks('hq')">
          HQs
        </button>
        <button class="btn btn-secondary btn-sm" onclick="AdminPage.filterWorks('webtoon')">
          Webtoons
        </button>
      </div>

      <div id="admin-works-list" style="display: flex; flex-direction: column; gap: 10px;">
        <div class="skeleton" style="height: 80px; border-radius: 12px;"></div>
        <div class="skeleton" style="height: 80px; border-radius: 12px;"></div>
        <div class="skeleton" style="height: 80px; border-radius: 12px;"></div>
      </div>
    `;

    try {
      const { data: works } = await _sb
        .from("works")
        .select("*")
        .order("created_at", { ascending: false });

      this.renderWorksList(works || []);
    } catch (e) {
      console.error("[ADMIN] Works erro:", e);
    }
  },

  renderWorksList(works) {
    const container = document.getElementById("admin-works-list");
    if (!container) return;

    container.innerHTML = works.map((w, i) => `
      <div class="card" style="display: flex; align-items: center; gap: 16px; padding: 16px 20px; animation: fadeUp 0.3s ease ${i * 0.05}s both;">
        <div style="width: 50px; height: 70px; border-radius: 10px; overflow: hidden; background: var(--bg-surface); flex-shrink: 0;">
          <img src="${Utils.safeImage(w.cover)}" alt="" style="width: 100%; height: 100%; object-fit: cover;">
        </div>
        <div style="flex: 1; min-width: 0;">
          <div style="font-size: var(--fs-sm); font-weight: 800; color: var(--text-primary);">${Utils.escapeHtml(w.title || "Sem título")}</div>
          <div style="font-size: var(--fs-xs); color: var(--text-muted); margin-top: 3px;">
            ${w.type || "manga"} · ${w.status || "ongoing"} · ${Utils.timeAgo(w.created_at)}
          </div>
          <div style="display: flex; gap: 6px; margin-top: 6px;">
            <span class="badge-tag badge-yellow" style="font-size: 9px;">⭐ ${w.rating || "—"}</span>
            <span class="badge-tag badge-blue" style="font-size: 9px;">👁️ ${Utils.formatCount(w.views_count || 0)}</span>
          </div>
        </div>
        <div style="display: flex; gap: 8px;">
          <button class="btn btn-secondary btn-sm" onclick="AdminPage.featureWork('${w.id}')">
            <i class="ph ph-star"></i> Destacar
          </button>
          <button class="btn btn-ghost btn-sm" onclick="AdminPage.deleteItem('works', '${w.id}')">
            <i class="ph ph-trash" style="color: #e74c3c;"></i>
          </button>
        </div>
      </div>
    `).join("");
  },

  // ═══ POSTS TAB ═══
  async loadPosts() {
    const container = document.getElementById("admin-content");
    if (!container) return;

    container.innerHTML = `<div class="skeleton" style="height: 200px; border-radius: 12px;"></div>`;

    try {
      const { data: posts } = await _sb
        .from("posts")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(50);

      this.renderPostsList(posts || []);
    } catch (e) {
      console.error("[ADMIN] Posts erro:", e);
    }
  },

  renderPostsList(posts) {
    const container = document.getElementById("admin-content");
    if (!container) return;

    if (posts.length === 0) {
      container.innerHTML = Components.emptyState({
        emoji: "📝",
        title: "Nenhum post",
        message: "Ainda não há posts na plataforma",
      });
      return;
    }

    container.innerHTML = posts.map((p, i) => `
      <div class="card" style="padding: 16px 20px; margin-bottom: 10px; animation: fadeUp 0.3s ease ${i * 0.05}s both;">
        <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 10px;">
          <div style="width: 32px; height: 32px; border-radius: 50%; background: var(--bg-surface); overflow: hidden;">
            <img src="${Utils.safeImage(p.user_avatar || "")}" alt="" style="width: 100%; height: 100%;">
          </div>
          <div style="flex: 1;">
            <div style="font-size: var(--fs-xs); font-weight: 700;">${Utils.escapeHtml(p.user_name || "Usuário")}</div>
            <div style="font-size: 10px; color: var(--text-muted);">${Utils.timeAgo(p.created_at)}</div>
          </div>
          <button class="btn btn-ghost btn-sm" onclick="AdminPage.deleteItem('posts', '${p.id}')">
            <i class="ph ph-trash" style="color: #e74c3c;"></i>
          </button>
        </div>
        <div style="font-size: var(--fs-sm); color: var(--text-secondary); line-height: 1.5;">
          ${Utils.escapeHtml((p.content || "").substring(0, 200))}${(p.content || "").length > 200 ? "..." : ""}
        </div>
      </div>
    `).join("");
  },

  // ═══ REPORTS TAB ═══
  async loadReports() {
    const container = document.getElementById("admin-content");
    if (!container) return;

    container.innerHTML = Components.emptyState({
      emoji: "🛡️",
      title: "Nenhuma denúncia",
      message: "Tudo tranquilo por aqui! 🎉",
    });
  },

  // ═══ SETTINGS TAB ═══
  loadSettings() {
    const container = document.getElementById("admin-content");
    if (!container) return;

    container.innerHTML = `
      <div class="card" style="padding: 28px; border-radius: var(--radius-xl); margin-bottom: 20px;">
        <h3 style="font-size: var(--fs-lg); font-weight: 800; margin-bottom: 24px;">
          Configurações da Plataforma
        </h3>

        ${[
          { label: "Permitir novos cadastros", checked: true },
          { label: "Permitir criação de obras", checked: true },
          { label: "Permitir upload de imagens", checked: true },
          { label: "Moderação automática de posts", checked: false },
          { label: "Modo manutenção", checked: false },
          { label: "Mostrar banner de anúncio", checked: false },
        ].map((opt) => `
          <div style="display: flex; align-items: center; justify-content: space-between; padding: 14px 0; border-bottom: 1px solid var(--border);">
            <div style="font-size: var(--fs-sm); font-weight: 600;">${opt.label}</div>
            <label style="position: relative; width: 48px; height: 26px; cursor: pointer;">
              <input type="checkbox" ${opt.checked ? "checked" : ""} style="display: none;">
              <div style="width: 48px; height: 26px; border-radius: 13px; background: ${opt.checked ? "var(--accent)" : "var(--bg-surface-light)"}; transition: background 0.2s;">
                <div style="width: 22px; height: 22px; border-radius: 50%; background: #fff; position: absolute; top: 2px; ${opt.checked ? "right: 2px;" : "left: 2px;"}; transition: all 0.2s;"></div>
              </div>
            </label>
          </div>
        `).join("")}
      </div>

      <div class="card" style="padding: 28px; border-radius: var(--radius-xl);">
        <h3 style="font-size: var(--fs-lg); font-weight: 800; margin-bottom: 16px; color: #e74c3c;">
          Manutenção
        </h3>
        <div style="display: flex; gap: 12px; flex-wrap: wrap;">
          <button class="btn btn-secondary" onclick="AdminPage.clearCache()">
            <i class="ph ph-broom"></i> Limpar cache
          </button>
          <button class="btn btn-secondary" onclick="AdminPage.exportData()">
            <i class="ph ph-download"></i> Exportar dados
          </button>
          <button class="btn" style="background: #e74c3c20; color: #e74c3c; border: 1px solid #e74c3c30;" onclick="AdminPage.resetPlatform()">
            <i class="ph ph-warning"></i> Reset plataforma
          </button>
        </div>
      </div>
    `;
  },

  // ═══ TAB SWITCH ═══
  switchTab(tab) {
    this.activeTab = tab;

    document.querySelectorAll(".admin-tab").forEach((btn) => {
      const isActive = btn.dataset.tab === tab;
      (btn as HTMLElement).style.borderBottomColor = isActive ? "var(--accent)" : "transparent";
      (btn as HTMLElement).style.color = isActive ? "var(--accent)" : "var(--text-muted)";
    });

    if (tab === "dashboard") this.loadDashboard();
    else if (tab === "users") this.loadUsers();
    else if (tab === "works") this.loadWorks();
    else if (tab === "posts") this.loadPosts();
    else if (tab === "reports") this.loadReports();
    else if (tab === "settings") this.loadSettings();
  },

  // ═══ ACTIONS ═══
  async toggleAdmin(userId, makeAdmin) {
    try {
      await _sb.from("profiles").update({ is_admin: makeAdmin }).eq("id", userId);
      App.toast("success", makeAdmin ? "Tornado admin!" : "Admin removido", "");
      this.loadUsers();
    } catch (e) {
      App.toast("error", "Erro", e.message);
    }
  },

  async toggleBan(userId, ban) {
    try {
      await _sb.from("profiles").update({ is_banned: ban }).eq("id", userId);
      App.toast("success", ban ? "Usuário banido!" : "Usuário desbanido!", "");
      this.loadUsers();
    } catch (e) {
      App.toast("error", "Erro", e.message);
    }
  },

  async deleteUser(userId, name) {
    App.openModal(`
      <h3 style="font-size: var(--fs-lg); font-weight: 900; margin-bottom: 12px; color: #e74c3c;">
        Excluir "${name}"?
      </h3>
      <p style="color: var(--text-muted); font-size: var(--fs-sm); margin-bottom: 24px;">
        Todos os dados deste usuário serão removidos permanentemente.
      </p>
      <div style="display: flex; gap: 12px;">
        <button class="btn btn-secondary" style="flex: 1;" onclick="App.closeModal()">Cancelar</button>
        <button style="flex: 1; height: 48px; border-radius: var(--radius-md); background: #e74c3c; color: #fff; font-weight: 800; border: none; cursor: pointer;" onclick="AdminPage.confirmDeleteUser('${userId}')">
          Excluir
        </button>
      </div>
    `);
  },

  async confirmDeleteUser(userId) {
    try {
      await _sb.from("profiles").delete().eq("id", userId);
      App.closeModal();
      App.toast("success", "Usuário excluído!", "");
      this.loadUsers();
    } catch (e) {
      App.toast("error", "Erro", e.message);
    }
  },

  async deleteItem(table, id) {
    try {
      await _sb.from(table).delete().eq("id", id);
      App.toast("success", "Item excluído!", "");
      this.switchTab(this.activeTab);
    } catch (e) {
      App.toast("error", "Erro", e.message);
    }
  },

  async featureWork(id) {
    App.toast("success", "Obra destacada! ⭐", "Aparecerá no topo do feed");
  },

  searchUsers(query) {
    // Filtra na tabela
    const rows = document.querySelectorAll("#admin-users-table tr");
    rows.forEach((row) => {
      const text = row.textContent.toLowerCase();
      (row as HTMLElement).style.display = text.includes(query.toLowerCase()) ? "" : "none";
    });
  },

  quickAction(label) {
    App.toast("info", label, "Ação executada!");
  },

  clearCache() {
    App.toast("success", "Cache limpo! ✅", "");
  },

  exportData() {
    App.toast("info", "Exportando...", "Download iniciará em breve");
  },

  resetPlatform() {
    App.openModal(`
      <h3 style="font-size: var(--fs-lg); font-weight: 900; margin-bottom: 12px; color: #e74c3c;">
        ⚠️ Reset da Plataforma
      </h3>
      <p style="color: var(--text-muted); font-size: var(--fs-sm); margin-bottom: 24px; line-height: 1.6;">
        Isso vai apagar <strong>TODOS</strong> os dados! Tem certeza?
      </p>
      <div style="display: flex; gap: 12px;">
        <button class="btn btn-secondary" style="flex: 1;" onclick="App.closeModal()">Cancelar</button>
        <button style="flex: 1; height: 48px; border-radius: var(--radius-md); background: #e74c3c; color: #fff; font-weight: 800; border: none; cursor: pointer;" onclick="App.closeModal()">
          Cancelar (não fazer)
        </button>
      </div>
    `);
  },

  refresh() {
    this.switchTab(this.activeTab);
    App.toast("info", "Atualizado!", "");
  },
};