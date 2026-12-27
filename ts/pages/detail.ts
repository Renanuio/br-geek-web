// ═══════════════════════════════════════════
//  BR-GEEK — detail (TypeScript)
//  Convertido automaticamente de detail.js
// ═══════════════════════════════════════════
/// <reference path="../types/global.d.ts" />

// ═══════════════════════════════════════
//  BR-GEEK — DETAIL PAGES (Work, Post, User)
// ═══════════════════════════════════════

// @ts-check
const WorkDetailPage: Record<string, any> = {
  work: null,
  chapters: [],

  render(workId) {
    return `
      <div style="max-width: 900px; margin: 0 auto;">
        <!-- HERO -->
        <div class="animate-fade-up" style="position: relative; border-radius: var(--radius-xl); overflow: hidden; margin-bottom: 32px;">
          <div style="width: 100%; height: 320px; background: linear-gradient(135deg, var(--accent) 0%, var(--bg-secondary) 100%);"></div>
          <div style="position: absolute; inset: 0; background: linear-gradient(to top, var(--bg-primary) 0%, transparent 50%);"></div>

          <div style="position: absolute; bottom: 24px; left: 24px; right: 24px; display: flex; gap: 20px; align-items: flex-end;">
            <!-- Cover -->
            <div style="width: 140px; height: 200px; border-radius: var(--radius-lg); overflow: hidden; border: 3px solid var(--bg-primary); box-shadow: var(--shadow-xl); background: var(--bg-surface);">
              <img id="work-cover" src="assets/images/placeholder.svg" alt="" style="width: 100%; height: 100%; object-fit: cover;">
            </div>

            <!-- Info -->
            <div style="flex: 1;">
              <div style="display: flex; gap: 8px; margin-bottom: 8px;">
                <span class="badge-tag badge-accent" id="work-type">MANGA</span>
                <span class="badge-tag badge-green" id="work-status">Em andamento</span>
              </div>
              <h1 id="work-title" style="font-size: var(--fs-2xl); font-weight: 900; letter-spacing: -1px; color: var(--text-primary);">
                Carregando...
              </h1>
              <div style="display: flex; gap: 16px; margin-top: 10px; font-size: var(--fs-sm); color: var(--text-secondary);">
                <span>★ <span id="work-rating">—</span></span>
                <span>📄 <span id="work-chapters-count">0</span> capitulos</span>
                <span>👁 <span id="work-views">0</span> views</span>
              </div>
            </div>

            <!-- Actions -->
            <div style="display: flex; gap: 10px; flex-wrap: wrap;">
              <button class="btn btn-primary btn-lg" onclick="WorkDetailPage.startReading()">
                <i class="ph ph-play"></i> Ler agora
              </button>

              <!-- ✅ BOTÃO GERENCIAR CAPÍTULOS -->
              <button class="btn btn-secondary" id="btn-manage-chapters"
                onclick="WorkDetailPage.manageChapters()"
                style="display: none; border: 1.5px solid rgba(255,92,77,0.3); background: rgba(255,92,77,0.08); color: #FF5C4D;">
                <i class="ph ph-plus-circle"></i> Gerenciar Capítulos
              </button>

              <button class="btn btn-secondary btn-icon" onclick="WorkDetailPage.toggleFavorite()">
                <i class="ph ph-heart"></i>
              </button>
            </div>
          </div>
        </div>

        <!-- SYNOPSIS -->
        <div class="animate-fade-up stagger-1" style="margin-bottom: 32px;">
          <h3 style="font-size: var(--fs-lg); font-weight: 800; margin-bottom: 12px;">Sinopse</h3>
          <p id="work-description" style="color: var(--text-secondary); font-size: var(--fs-md); line-height: 1.8;">
            Carregando...
          </p>
        </div>

        <!-- CHAPTERS -->
        <div class="animate-fade-up stagger-2">
          <h3 style="font-size: var(--fs-lg); font-weight: 800; margin-bottom: 16px;">
            Capitulos
          </h3>
          <div id="work-chapters" style="display: flex; flex-direction: column; gap: 8px;">
            <!-- Rendered by JS -->
          </div>
        </div>
      </div>
    `;
  },

  async init(workId) {
    if (!workId) return;

    // Load work
    this.work = await Api.getWorkById(workId);
    if (!this.work) return;

    // Update UI
    const title = document.getElementById("work-title");
    const desc = document.getElementById("work-description");
    const type = document.getElementById("work-type");
    const status = document.getElementById("work-status");
    const rating = document.getElementById("work-rating");
    const views = document.getElementById("work-views");
    const cover = document.getElementById("work-cover");

    if (title) title.textContent = this.work.title || "Obra";
    if (desc) desc.textContent = this.work.description || "Sem sinopse.";
    if (type) type.textContent = (this.work.type || this.work.content_type || "manga").toUpperCase();
    if (status) status.textContent = this.work.status === "ongoing" ? "Em andamento" : "Completo";
    if (rating) rating.textContent = this.work.rating || "—";
    if (views) views.textContent = Utils.formatCount(this.work.views_count || 0);
    if (cover && this.work.cover) cover.src = Utils.safeImage(this.work.cover);

    // ✅ Mostra botão "Gerenciar" só pro dono ou admin
    const userId = localStorage.getItem("brgeek_user_id") || "";
    const userData = JSON.parse(localStorage.getItem("brgeek_user") || "{}");
    const isOwner = (this.work.created_by === userId || this.work.author_id === userId);
    const isAdmin = userData.is_admin || userData.role === "admin";

    const manageBtn = document.getElementById("btn-manage-chapters");
    if (manageBtn && (isOwner || isAdmin)) {
      (manageBtn as HTMLElement).style.display = "flex";
    }

    // Load chapters
    this.chapters = await Api.getChapters(workId);
    this.renderChapters();
  },

  renderChapters() {
    const container = document.getElementById("work-chapters");
    if (!container) return;

    const countEl = document.getElementById("work-chapters-count");
    if (countEl) countEl.textContent = this.chapters.length;

    if (this.chapters.length === 0) {
      container.innerHTML = `
        <div style="text-align: center; padding: 40px; background: rgba(255,255,255,0.02); border-radius: 16px;">
          <div style="font-size: 32px; margin-bottom: 8px;">📄</div>
          <div style="font-size: 15px; color: var(--text-muted);">Nenhum capítulo ainda</div>
          <div style="font-size: 12px; color: var(--text-muted); margin-top: 4px;">Use o botão "Gerenciar Capítulos" para adicionar</div>
        </div>
      `;
      return;
    }

    container.innerHTML = this.chapters.map((ch, i) => `
      <a
        href="#/reader/${ch.id}"
        class="card hover-lift"
        style="display: flex; align-items: center; gap: 16px; padding: 16px 20px; cursor: pointer; animation: fadeUp 0.4s ease ${i * 0.05}s both;"
      >
        <div style="width: 48px; height: 48px; border-radius: 14px; background: var(--accent-light); display: flex; align-items: center; justify-content: center;">
          <span style="font-size: 18px; font-weight: 900; color: var(--accent);">${ch.number}</span>
        </div>
        <div style="flex: 1;">
          <div style="font-size: var(--fs-md); font-weight: 700; color: var(--text-primary);">
            ${Utils.escapeHtml(ch.title || "Capítulo " + ch.number)}
          </div>
          <div style="font-size: var(--fs-xs); color: var(--text-muted); margin-top: 3px;">
            ${Array.isArray(ch.pages) ? ch.pages.length : 0} páginas · ${Utils.timeAgo(ch.created_at)}
          </div>
        </div>
        <i class="ph ph-chevron-right" style="font-size: 18px; color: var(--text-muted);"></i>
      </a>
    `).join("");
  },

  // ✅ NOVA FUNÇÃO — vai pra tela de gerenciar capítulos
  manageChapters() {
    const workId = window.location.hash.split("/")[2];
    if (workId) {
      window.location.hash = "#/chapters/" + workId;
    }
  },

  startReading() {
    if (this.chapters.length > 0) {
      window.location.hash = `#/reader/${this.chapters[0].id}`;
    } else {
      App.toast("info", "Sem capítulos", "Esta obra ainda não tem capítulos");
    }
  },

  toggleFavorite() {
    App.toast("success", "Adicionado!", "Obra salva nos favoritos");
  },
};