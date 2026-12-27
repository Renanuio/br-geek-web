// ═══════════════════════════════════════════
//  BR-GEEK — components (TypeScript)
//  Convertido automaticamente de components.js
// ═══════════════════════════════════════════
/// <reference path="../types/global.d.ts" />

// ═══════════════════════════════════════════
//  BR-GEEK — COMPONENTS
// ═══════════════════════════════════════════

// @ts-check
const Components: Record<string, any> = {
  // ═══ HERO CARD ═══
  heroCard(work) {
    return `
      <a href="#/work/${work.id}" class="hero-card" style="width: 100%; height: 400px;">
        <img
          src="${Utils.safeImage(work.banner || work.cover)}"
          alt="${Utils.escapeHtml(work.title)}"
          class="hero-card-image"
          loading="lazy"
        >
        <div class="hero-card-overlay">
          <div class="badge-tag badge-accent" style="align-self: flex-start; margin-bottom: 12px;">
            ${(work.type || "MANGÁ").toUpperCase()}
          </div>
          <h2 class="hero-card-title">${Utils.escapeHtml(work.title)}</h2>
          <div class="hero-card-meta">
            <span>⭐ ${work.rating || "—"}</span>
            <span>•</span>
            <span>${work.author?.name || "Autor"}</span>
            ${work.status ? `
              <span class="badge-tag ${work.status === "ongoing" ? "badge-green" : ""}">
                ${work.status === "ongoing" ? "● Em andamento" : "✓ Completo"}
              </span>
            ` : ""}
          </div>
          <button class="btn btn-primary btn-sm" style="margin-top: 16px; align-self: flex-start;">
            Ler agora <i class="ph ph-arrow-right"></i>
          </button>
        </div>
      </a>
    `;
  },

  // ═══ WORK CARD ═══
  workCard(work) {
    return `
      <a href="#/work/${work.id}" class="card hover-lift" style="width: 180px;">
        <img
          src="${Utils.safeImage(work.cover)}"
          alt="${Utils.escapeHtml(work.title)}"
          class="card-image"
          loading="lazy"
        >
        <div class="card-body">
          <div class="card-title line-clamp-2">${Utils.escapeHtml(work.title)}</div>
          <div class="card-subtitle">${work.author?.name || "Autor"}</div>
          <div style="margin-top: 8px; display: flex; gap: 6px;">
            <span class="badge-tag badge-yellow">⭐ ${work.rating || "—"}</span>
            <span class="badge-tag badge-accent">${(work.type || "MANGA")}</span>
          </div>
        </div>
      </a>
    `;
  },

  // ═══ SECTION HEADER ═══
  sectionHeader({ title, subtitle, icon, color, action }) {
    return `
      <div class="section-header">
        <div class="section-header-left">
          <div class="section-icon" style="background: ${color}20; color: ${color};">
            <i class="ph ph-${icon}"></i>
          </div>
          <div>
            <div class="section-title">${title}</div>
            ${subtitle ? `<div class="section-subtitle">${subtitle}</div>` : ""}
          </div>
        </div>
        ${action ? `
          <a href="${action.href}" class="section-action">
            ${action.label} <i class="ph ph-arrow-right"></i>
          </a>
        ` : ""}
      </div>
    `;
  },

  // ═══ EMPTY STATE ═══
  emptyState({ emoji, title, message, action }) {
    return `
      <div class="empty-state">
        <div class="empty-state-icon">${emoji}</div>
        <h3 class="empty-state-title">${title}</h3>
        <p class="empty-state-message">${message}</p>
        ${action ? `
          <a href="${action.href}" class="btn btn-primary">
            ${action.label}
          </a>
        ` : ""}
      </div>
    `;
  },

  // ═══ SKELETON ═══
  skeletonGrid(count = 6) {
    return `
      <div style="display: flex; flex-wrap: wrap; gap: 16px;">
        ${Array.from({ length: count }, () => `
          <div style="width: 180px;">
            <div class="skeleton" style="width: 100%; aspect-ratio: 2/3; border-radius: 16px;"></div>
            <div class="skeleton" style="width: 80%; height: 14px; margin-top: 10px;"></div>
            <div class="skeleton" style="width: 50%; height: 10px; margin-top: 6px;"></div>
          </div>
        `).join("")}
      </div>
    `;
  },

  // ═══ READING CARD ═══
  readingCard(item) {
    return `
      <a href="#/reader/${item.chapterId}" class="card hover-lift" style="display: flex; flex-direction: row; overflow: hidden;">
        <img
          src="${Utils.safeImage(item.workCover)}"
          alt="${Utils.escapeHtml(item.workTitle)}"
          style="width: 90px; height: 130px; object-fit: cover;"
        >
        <div style="flex: 1; padding: 14px; display: flex; flex-direction: column; justify-content: center;">
          <div class="card-title">${Utils.escapeHtml(item.workTitle)}</div>
          <div class="card-subtitle">
            ${item.chapterTitle} · Página ${item.page + 1}/${item.totalPages}
          </div>
          <div style="margin-top: 10px; display: flex; align-items: center; gap: 8px;">
            <div class="progress-bar" style="flex: 1;">
              <div class="progress-fill" style="width: ${item.percent}%;"></div>
            </div>
            <span style="font-size: 11px; font-weight: 800; color: var(--accent);">${item.percent}%</span>
          </div>
          <div style="font-size: 10px; color: var(--text-muted); margin-top: 6px;">
            ${Utils.timeAgo(item.updatedAt)}
          </div>
        </div>
        <div style="display: flex; align-items: center; padding-right: 14px;">
          <div style="width: 40px; height: 40px; border-radius: 12px; background: var(--accent); display: flex; align-items: center; justify-content: center;">
            <i class="ph ph-play" style="color: var(--bg-primary);"></i>
          </div>
        </div>
      </a>
    `;
  }, 
};
// ═══════════════════════════════════════════
//  RENDER FRAMED AVATAR — helper global
//  Use em qualquer lugar do site
// ═══════════════════════════════════════════

function renderFramedAvatar(avatarUrl, frameClass, size) {
  size = size || 48;
  var sizeClass = size <= 48 ? "frame-sm" : size <= 80 ? "frame-md" : size <= 120 ? "frame-lg" : "frame-xl";

  return '<div class="frame-container ' + sizeClass + ' ' + (frameClass || "") + '" '
    + 'style="width:' + size + 'px;height:' + size + 'px;position:relative;display:inline-flex;align-items:center;justify-content:center;">'
    + '<img class="frame-avatar" src="' + (avatarUrl || "https://api.dicebear.com/9.x/adventurer/svg?seed=geek") + '" '
    + 'style="width:' + size + 'px;height:' + size + 'px;border-radius:50%;object-fit:cover;position:relative;z-index:2;">'
    + '<div class="frame-overlay"></div>'
    + '</div>';
}

function getEquippedFrame() {
  return localStorage.getItem("brgeek_equipped_frame") || "";
}