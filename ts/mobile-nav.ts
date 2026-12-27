// ═══════════════════════════════════════════
//  BR-GEEK — mobile-nav (TypeScript)
//  Convertido automaticamente de mobile-nav.js
// ═══════════════════════════════════════════
/// <reference path="../types/global.d.ts" />

// ═══════════════════════════════════════════
//  BR-GEEK — MOBILE NAV
// ═══════════════════════════════════════════

// @ts-check
const MobileNav: Record<string, any> = {
  activate(el) {
    document.querySelectorAll("#mobile-nav a").forEach(a => a.classList.remove("active"));
    el.classList.add("active");
  },

  init() {
    // Detecta a rota atual e ativa o link certo
    const hash = window.location.hash || "#/home";
    document.querySelectorAll("#mobile-nav a").forEach(a => {
      a.classList.toggle("active", hash.startsWith(a.getAttribute("href")));
    });
  }
};

// Atualiza ao trocar de rota
window.addEventListener("hashchange", () => MobileNav.init());