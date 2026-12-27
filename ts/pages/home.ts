// ═══════════════════════════════════════════
//  BR-GEEK — home (TypeScript)
//  Convertido automaticamente de home.js
// ═══════════════════════════════════════════
/// <reference path="../types/global.d.ts" />

// ═══════════════════════════════════════════
//  BR-GEEK — HOME PAGE (robusto)
// ═══════════════════════════════════════════

// @ts-check
const HomePage: Record<string, any> = {
  works: [],
  communities: [],

  render() {
    return `
      <div class="home-page">
        <!-- HEADER -->
        <div class="animate-fade-up" style="margin-bottom: 24px;">
          <h1 style="font-size: var(--fs-2xl); font-weight: 900; letter-spacing: -1px; color: var(--text-primary);">
            🏠 Início
          </h1>
          <p style="color: var(--text-muted); margin-top: 4px; font-size: var(--fs-sm);">
            Bem-vindo ao BR-GEEK
          </p>
        </div>

        <!-- SEARCH BAR -->
        <div class="animate-fade-up stagger-1" style="margin-bottom: 24px;">
          <a href="#/search" style="display: flex; align-items: center; gap: 12px; height: 50px; padding: 0 18px; background: var(--bg-surface); border: 1px solid var(--border); border-radius: var(--radius-lg); cursor: pointer; transition: border-color 0.2s;">
            <i class="ph ph-magnifying-glass" style="font-size: 18px; color: var(--text-muted);"></i>
            <span style="color: var(--text-muted); font-size: var(--fs-sm);">Buscar mangás, animes, HQs...</span>
          </a>
        </div>

        <!-- QUICK ACTIONS -->
        <div class="animate-fade-up stagger-2" style="margin-bottom: 32px;">
          <div style="display: flex; gap: 16px; overflow-x: auto; padding: 4px 0;">
            ${[
              { icon: "plus-circle", label: "Criar", color: "#2ecc71", href: "#/create" },
              { icon: "fire", label: "Trending", color: "#ff5c4d", href: "#/search" },
              { icon: "sparkle", label: "Novidades", color: "#a855f7", href: "#/search" },
              { icon: "trophy", label: "Top 10", color: "#FFD700", href: "#/search" },
              { icon: "users", label: "Comunidade", color: "#00d4ff", href: "#/community" },
              { icon: "books", label: "Biblioteca", color: "#ff7a6b", href: "#/library" },
              { icon: "newspaper", label: "Feed", color: "#a855f7", href: "#/feed" },
              { icon: "storefront", label: "Loja", color: "#f39c12", href: "#/shop" },
            ].map((a) => `
              <a href="${a.href}" style="display: flex; flex-direction: column; align-items: center; gap: 8px; min-width: 64px; text-decoration: none;">
                <div style="width: 52px; height: 52px; border-radius: 16px; background: ${a.color}15; border: 1.5px solid ${a.color}25; display: flex; align-items: center; justify-content: center; transition: all 0.2s;" onmouseover="(this as HTMLElement).style.transform ='translateY(-3px)'" onmouseout="(this as HTMLElement).style.transform =''">
                  <i class="ph ph-${a.icon}" style="font-size: 22px; color: ${a.color};"></i>
                </div>
                <span style="font-size: 10px; font-weight: 700; color: var(--text-muted);">${a.label}</span>
              </a>
            `).join("")}
          </div>
        </div>

        <!-- HERO -->
        <div id="home-hero" class="animate-fade-up stagger-3" style="margin-bottom: 32px;">
          <div class="skeleton" style="width: 100%; height: 300px; border-radius: 22px;"></div>
        </div>

        <!-- RECOMENDADOS -->
        <div id="home-recommended" class="animate-fade-up stagger-4" style="margin-bottom: 32px;">
          <div style="height: 20px; background: var(--bg-surface); border-radius: 8px; width: 150px; margin-bottom: 16px;"></div>
          <div class="skeleton" style="width: 100%; height: 120px; border-radius: 16px; margin-bottom: 10px;"></div>
        </div>

        <!-- COMUNIDADES -->
        <div id="home-communities" class="animate-fade-up stagger-5" style="margin-bottom: 32px;">
          <div style="height: 20px; background: var(--bg-surface); border-radius: 8px; width: 150px; margin-bottom: 16px;"></div>
          <div class="skeleton" style="width: 100%; height: 120px; border-radius: 16px;"></div>
        </div>

        <!-- EXPLORAR -->
        <div id="home-explore" class="animate-fade-up stagger-6">
          <div style="height: 20px; background: var(--bg-surface); border-radius: 8px; width: 150px; margin-bottom: 16px;"></div>
          <div class="skeleton" style="width: 100%; height: 200px; border-radius: 16px;"></div>
        </div>
      </div>
    `;
  },

  async init() {
    console.log("[HOME] Carregando...");

    // Carrega tudo em paralelo, com fallback
    try {
      const [works, communities] = await Promise.all([
        Api.getWorks(20).catch(() => []),
        Api.getCommunities(8).catch(() => []),
      ]);

      this.works = works || [];
      this.communities = communities || [];

      console.log("[HOME] Works:", this.works.length, "| Communities:", this.communities.length);
    } catch (e) {
      console.error("[HOME] Erro ao carregar:", e);
      this.works = [];
      this.communities = [];
    }

    // Renderiza sempre, mesmo com dados vazios
    this.renderHero();
    this.renderRecommended();
    this.renderCommunities();
    this.renderExplore();

    console.log("[HOME] Renderizado!");
  },

  renderHero() {
    const container = document.getElementById("home-hero");
    if (!container) return;

    if (this.works.length === 0) {
      container.innerHTML = `
        <div style="height: 260px; border-radius: 22px; background: linear-gradient(135deg, var(--accent), var(--bg-secondary)); display: flex; align-items: center; justify-content: center; flex-direction: column; gap: 12px;">
          <div style="font-size: 48px;">📚</div>
          <div style="font-size: var(--fs-lg); font-weight: 900; color: #fff;">Bem-vindo ao BR-GEEK!</div>
          <div style="color: rgba(255,255,255,0.7); font-size: var(--fs-sm);">Explore obras incríveis</div>
          <a href="#/search" class="btn btn-primary" style="margin-top: 8px;">Explorar</a>
        </div>
      `;
      return;
    }

    const work = this.works[0];
    container.innerHTML = `
      <a href="#/work/${work.id}" style="display: block; text-decoration: none;">
        <div style="position: relative; height: 300px; border-radius: 22px; overflow: hidden; cursor: pointer;">
          <img
            src="${Utils.safeImage(work.banner || work.cover)}"
            alt=""
            style="width: 100%; height: 100%; object-fit: cover;"
            onerror="(this as HTMLElement).style.display ='none'"
          >
          <div style="position: absolute; inset: 0; background: linear-gradient(to top, rgba(20,33,61,0.95), rgba(20,33,61,0.3), transparent);"></div>
          <div style="position: absolute; bottom: 0; left: 0; right: 0; padding: 24px;">
            <div style="display: inline-block; background: var(--accent); border-radius: 8px; padding: 4px 12px; margin-bottom: 10px;">
              <span style="color: var(--bg-primary); font-size: 10px; font-weight: 900; letter-spacing: 1px;">
                ${(work.type || "MANGÁ").toUpperCase()}
              </span>
            </div>
            <h2 style="color: #fff; font-size: 24px; font-weight: 900; letter-spacing: -0.5px; line-height: 1.2;">
              ${Utils.escapeHtml(work.title || "Obra")}
            </h2>
            <div style="color: rgba(255,255,255,0.7); font-size: 13px; margin-top: 8px;">
              ⭐ ${work.rating || "—"} · ${work.author?.name || "Autor"}
            </div>
          </div>
        </div>
      </a>
    `;
  },

  renderRecommended() {
    const container = document.getElementById("home-recommended");
    if (!container) return;

    const works = this.works.slice(0, 6);

    container.innerHTML = `
      ${Components.sectionHeader({
        title: "Recomendados",
        subtitle: "Selecionados pra você",
        icon: "star",
        color: "#FFD700",
        action: { href: "#/search", label: "Ver tudo" },
      })}
      ${works.length > 0 ? `
        <div style="display: flex; gap: 16px; overflow-x: auto; padding: 4px 0;">
          ${works.map((w) => Components.workCard(w)).join("")}
        </div>
      ` : `
        <div style="padding: 40px; text-align: center; color: var(--text-muted); background: var(--bg-surface); border-radius: var(--radius-lg);">
          <div style="font-size: 32px; margin-bottom: 8px;">📚</div>
          <div style="font-size: var(--fs-sm);">Nenhuma obra disponível ainda</div>
        </div>
      `}
    `;
  },

  renderCommunities() {
    const container = document.getElementById("home-communities");
    if (!container) return;

    const comms = this.communities.slice(0, 6);

    container.innerHTML = `
      ${Components.sectionHeader({
        title: "Comunidades",
        subtitle: "Junte-se às discussões",
        icon: "users",
        color: "#00d4ff",
        action: { href: "#/community", label: "Ver tudo" },
      })}
      ${comms.length > 0 ? `
        <div style="display: flex; gap: 16px; overflow-x: auto; padding: 4px 0;">
          ${comms.map((c) => `
            <a href="#/community/${c.id}" class="card hover-lift" style="min-width: 200px; padding: 18px; text-decoration: none; cursor: pointer;">
              <div style="width: 42px; height: 42px; border-radius: 12px; background: var(--cyan-light); display: flex; align-items: center; justify-content: center; margin-bottom: 10px;">
                <i class="ph ph-users" style="font-size: 20px; color: var(--cyan);"></i>
              </div>
              <div style="font-size: var(--fs-sm); font-weight: 800; color: var(--text-primary); margin-bottom: 4px;">
                ${Utils.escapeHtml(c.name || "Comunidade")}
              </div>
              <div style="font-size: var(--fs-xs); color: var(--text-muted);">
                ${Utils.formatCount(c.members_count || 0)} membros
              </div>
            </a>
          `).join("")}
        </div>
      ` : `
        <div style="padding: 30px; text-align: center; color: var(--text-muted); background: var(--bg-surface); border-radius: var(--radius-lg);">
          <div style="font-size: 28px; margin-bottom: 6px;">👥</div>
          <div style="font-size: var(--fs-sm);">Nenhuma comunidade ainda</div>
        </div>
      `}
    `;
  },

  renderExplore() {
    const container = document.getElementById("home-explore");
    if (!container) return;

    const works = this.works.slice(0, 12);

    container.innerHTML = `
      ${Components.sectionHeader({
        title: "Explorar",
        subtitle: "Descubra novas obras",
        icon: "compass",
        color: "#2ecc71",
        action: { href: "#/search", label: "Ver tudo" },
      })}
      ${works.length > 0 ? `
        <div style="display: flex; flex-wrap: wrap; gap: 16px;">
          ${works.map((w) => Components.workCard(w)).join("")}
        </div>
      ` : `
        <div style="padding: 40px; text-align: center;">
          <div style="font-size: 48px; margin-bottom: 12px;">📚</div>
          <div style="font-size: var(--fs-lg); font-weight: 800; color: var(--text-primary); margin-bottom: 8px;">
            Nenhuma obra encontrada
          </div>
          <div style="color: var(--text-muted); font-size: var(--fs-sm); margin-bottom: 20px;">
            Seja o primeiro a criar uma obra incrível!
          </div>
          <a href="#/create" class="btn btn-primary">
            <i class="ph ph-plus-circle"></i> Criar obra
          </a>
        </div>
      `}
    `;
  },
};