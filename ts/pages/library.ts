// ═══════════════════════════════════════════
//  BR-GEEK — library (TypeScript)
//  Convertido automaticamente de library.js
// ═══════════════════════════════════════════
/// <reference path="../types/global.d.ts" />

// ═══════════════════════════════════════════
//  BR-GEEK — LIBRARY PAGE
// ═══════════════════════════════════════════

// @ts-check
const LibraryPage: Record<string, any> = {
  activeTab: "reading",

  render() {
    return `
      <div class="library-page">
        <!-- HEADER -->
        <div class="animate-fade-up" style="margin-bottom: 32px;">
          <h1 style="font-size: var(--fs-2xl); font-weight: 900; letter-spacing: -1px;">
            📚 Biblioteca
          </h1>
          <p style="color: var(--text-muted); margin-top: 4px; font-size: var(--fs-sm);">
            Suas leituras e marca-páginas
          </p>
        </div>

        <!-- STATS -->
        <div class="animate-fade-up stagger-1" style="display: flex; gap: 12px; margin-bottom: 32px; flex-wrap: wrap;">
          ${[
            { icon: "book-open", label: "Lendo", value: 0, color: "#ff5c4d", id: "stat-reading" },
            { icon: "file-text", label: "Páginas", value: 0, color: "#2ecc71", id: "stat-pages" },
            { icon: "bookmark", label: "Marcados", value: 0, color: "#f39c12", id: "stat-bookmarks" },
            { icon: "fire", label: "Hoje", value: 0, color: "#a855f7", id: "stat-streak" },
          ].map((stat) => `
            <div class="card" style="flex: 1; min-width: 120px; padding: 18px; text-align: center; border-radius: var(--radius-lg);">
              <div style="width: 36px; height: 36px; border-radius: 12px; background: ${stat.color}18; display: flex; align-items: center; justify-content: center; margin: 0 auto 8px;">
                <i class="ph ph-${stat.icon}" style="font-size: 18px; color: ${stat.color};"></i>
              </div>
              <div id="${stat.id}" style="font-size: var(--fs-xl); font-weight: 900; color: var(--text-primary);">${stat.value}</div>
              <div style="font-size: var(--fs-xs); color: var(--text-muted); font-weight: 600; margin-top: 2px;">${stat.label}</div>
            </div>
          `).join("")}
        </div>

        <!-- TABS -->
        <div class="animate-fade-up stagger-2" style="display: flex; gap: 10px; margin-bottom: 24px;">
          <button class="tab-btn active" data-tab="reading" onclick="LibraryPage.switchTab('reading')">
            <i class="ph ph-play-circle"></i> Continuar Lendo
          </button>
          <button class="tab-btn" data-tab="bookmarks" onclick="LibraryPage.switchTab('bookmarks')">
            <i class="ph ph-bookmark"></i> Marca-Páginas
          </button>
        </div>

        <!-- CONTENT -->
        <div id="library-content" class="animate-fade-up stagger-3">
          <div style="display: flex; flex-direction: column; gap: 14px;">
            ${Components.skeletonGrid(3)}
          </div>
        </div>
      </div>
    `;
  },

  async init() {
    await this.loadData();
  },

  async loadData() {
    const userId = localStorage.getItem("brgeek_user_id");
    if (!userId) {
      this.renderEmpty("reading");
      return;
    }

    try {
      // Loading progress
      const progressData = await Api.getProgress(userId);

      // Update stats
      const totalPages = progressData.reduce((acc, p) => acc + (p.total_pages || 0), 0);
      const todayCount = progressData.filter((p) => {
        const diff = Date.now() - new Date(p.updated_at).getTime();
        return diff < 24 * 60 * 60 * 1000;
      }).length;

      this.animateStat("stat-reading", progressData.length);
      this.animateStat("stat-pages", totalPages);
      this.animateStat("stat-streak", todayCount);

      // Render reading list
      if (progressData.length > 0) {
        this.renderReadingList(progressData);
      } else {
        this.renderEmpty("reading");
      }
    } catch (error) {
      console.error("[LIBRARY] Erro:", error);
      this.renderEmpty("reading");
    }
  },

  renderReadingList(items) {
    const container = document.getElementById("library-content");
    if (!container) return;

    container.innerHTML = items.map((item) => {
      const percent = item.total_pages > 0
        ? Math.round(((item.page + 1) / item.total_pages) * 100)
        : 0;

      return `
        <a href="#/reader/${item.chapter_id}" class="card hover-lift" style="display: flex; overflow: hidden; cursor: pointer;">
          <img
            src="${Utils.safeImage(item.work_cover)}"
            alt=""
            style="width: 90px; height: 130px; object-fit: cover;"
          >
          <div style="flex: 1; padding: 16px; display: flex; flex-direction: column; justify-content: center;">
            <div class="card-title">${Utils.escapeHtml(item.work_title || "Obra")}</div>
            <div class="card-subtitle" style="margin-top: 3px;">
              Cap. ${item.chapter_number || 1} · Página ${(item.page || 0) + 1}/${item.total_pages || 0}
            </div>
            <div style="margin-top: 12px; display: flex; align-items: center; gap: 10px;">
              <div class="progress-bar" style="flex: 1;">
                <div class="progress-fill" style="width: ${percent}%; background: var(--accent);"></div>
              </div>
              <span style="font-size: 11px; font-weight: 800; color: var(--accent);">${percent}%</span>
            </div>
            <div style="font-size: 10px; color: var(--text-muted); margin-top: 8px;">
              ${Utils.timeAgo(item.updated_at)}
            </div>
          </div>
          <div style="display: flex; align-items: center; padding-right: 16px;">
            <div style="width: 42px; height: 42px; border-radius: 14px; background: var(--accent); display: flex; align-items: center; justify-content: center; box-shadow: var(--shadow-accent);">
              <i class="ph ph-play" style="color: var(--bg-primary); font-size: 18px;"></i>
            </div>
          </div>
        </a>
      `;
    }).join("");
  },

  renderEmpty(tab) {
    const container = document.getElementById("library-content");
    if (!container) return;

    if (tab === "reading") {
      container.innerHTML = Components.emptyState({
        emoji: "📖",
        title: "Nada em andamento",
        message: "Comece a ler uma obra e ela vai aparecer aqui!",
        action: { href: "#/search", label: "Explorar obras" },
      });
    } else {
      container.innerHTML = Components.emptyState({
        emoji: "🔖",
        title: "Nenhum marca-página",
        message: "Marque páginas durante a leitura para salvá-las aqui!",
      });
    }
  },

  switchTab(tab) {
    this.activeTab = tab;

    // Update buttons
    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tab === tab);
    });

    if (tab === "reading") {
      this.loadData();
    } else {
      this.renderEmpty("bookmarks");
    }
  },

  animateStat(id, target) {
    const el = document.getElementById(id);
    if (!el) return;

    Animations.animateCounter(el, target, 800);
  },
};