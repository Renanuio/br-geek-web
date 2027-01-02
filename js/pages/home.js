// ═══════════════════════════════════════════
//  BR-GEEK — HOME PAGE (mobile-friendly + cards bonitos)
// ═══════════════════════════════════════════

const HomePage = {
  works: [],
  communities: [],

  render() {
    return `
      <div class="home-page" style="padding-bottom: 20px;">
        <!-- HEADER -->
        <div class="animate-fade-up" style="margin-bottom: 20px;">
          <h1 style="font-size: var(--fs-2xl); font-weight: 900; letter-spacing: -1px; color: var(--text-primary);">
            🏠 Início
          </h1>
          <p style="color: var(--text-muted); margin-top: 4px; font-size: var(--fs-sm);">
            Bem-vindo ao BR-GEEK
          </p>
        </div>

        <!-- SEARCH BAR -->
        <div class="animate-fade-up stagger-1" style="margin-bottom: 20px;">
          <a href="#/search" style="display: flex; align-items: center; gap: 12px; height: 48px; padding: 0 16px; background: var(--bg-surface); border: 1px solid var(--border); border-radius: var(--radius-lg); cursor: pointer; transition: border-color 0.2s; text-decoration: none;">
            <i class="ph ph-magnifying-glass" style="font-size: 18px; color: var(--text-muted);"></i>
            <span style="color: var(--text-muted); font-size: var(--fs-sm);">Buscar mangás, animes, HQs...</span>
          </a>
        </div>

        <!-- QUICK ACTIONS -->
        <div class="animate-fade-up stagger-2" style="margin-bottom: 28px;">
          <div style="display: flex; gap: 12px; overflow-x: auto; padding: 4px 0 8px; -webkit-overflow-scrolling: touch; scrollbar-width: none;">
            <style>.home-quick-actions::-webkit-scrollbar { display: none; }</style>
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
              <a href="${a.href}" style="display: flex; flex-direction: column; align-items: center; gap: 6px; min-width: 58px; text-decoration: none; flex-shrink: 0;">
                <div style="width: 50px; height: 50px; border-radius: 15px; background: ${a.color}15; border: 1.5px solid ${a.color}25; display: flex; align-items: center; justify-content: center; transition: transform 0.2s;" ontouchstart="this.style.transform='scale(0.95)'" ontouchend="this.style.transform=''">
                  <i class="ph ph-${a.icon}" style="font-size: 22px; color: ${a.color};"></i>
                </div>
                <span style="font-size: 9px; font-weight: 700; color: var(--text-muted); white-space: nowrap;">${a.label}</span>
              </a>
            `).join("")}
          </div>
        </div>

                <!-- HERO -->
        <div id="home-hero" class="animate-fade-up stagger-3" style="margin-bottom: 28px;">
          <div class="skeleton" style="width: 100%; height: 220px; border-radius: 18px;"></div>
        </div>

        <!-- DESAFIOS DIÁRIOS -->
        <div id="daily-challenges-widget" class="animate-fade-up stagger-3" style="margin-bottom: 28px;"></div>

        <!-- RECOMENDADOS -->
        <div id="home-recommended" class="animate-fade-up stagger-4" style="margin-bottom: 28px;"></div>

        <!-- COMUNIDADES -->
        <div id="home-communities" class="animate-fade-up stagger-5" style="margin-bottom: 28px;"></div>

        <!-- EXPLORAR -->
        <div id="home-explore" class="animate-fade-up stagger-6"></div>
      </div>
    `;
  },

  async init() {

    if (typeof DailyChallenges !== "undefined") {
      await DailyChallenges.init();
      await DailyChallenges.renderWidget();
      DailyChallenges.onDailyLogin();
    }
    try {
      const [works, communities] = await Promise.all([
        Api.getWorks(20).catch(() => []),
        Api.getCommunities(8).catch(() => []),
      ]);
      this.works = works || [];
      this.communities = communities || [];
    } catch (e) {
      console.error("[HOME] Erro ao carregar:", e);
      this.works = [];
      this.communities = [];
    }

    this.renderHero();
    this.renderRecommended();
    this.renderCommunities();
    this.renderExplore();
  },

  // ═══════════════════════════════════════
  //  HERO
  // ═══════════════════════════════════════

  renderHero() {
    const container = document.getElementById("home-hero");
    if (!container) return;

    if (this.works.length === 0) {
      container.innerHTML = `
        <div style="height: 200px; border-radius: 18px; background: linear-gradient(135deg, var(--accent), var(--bg-secondary)); display: flex; align-items: center; justify-content: center; flex-direction: column; gap: 10px; padding: 20px;">
          <div style="font-size: 40px;">📚</div>
          <div style="font-size: 18px; font-weight: 900; color: #fff; text-align: center;">Bem-vindo ao BR-GEEK!</div>
          <div style="color: rgba(255,255,255,0.6); font-size: 13px;">Explore obras incríveis</div>
          <a href="#/search" style="margin-top: 6px; padding: 10px 24px; border-radius: 12px; background: var(--accent); color: var(--bg-primary); font-weight: 800; font-size: 13px; text-decoration: none;">Explorar</a>
        </div>
      `;
      return;
    }

    const work = this.works[0];
    container.innerHTML = `
      <a href="#/work/${work.id}" style="display: block; text-decoration: none;">
        <div style="position: relative; height: 220px; border-radius: 18px; overflow: hidden; cursor: pointer;">
          <img src="${Utils.safeImage(work.banner || work.cover)}" alt="" style="width: 100%; height: 100%; object-fit: cover;" onerror="this.style.display='none'">
          <div style="position: absolute; inset: 0; background: linear-gradient(to top, rgba(20,33,61,0.95) 0%, rgba(20,33,61,0.4) 50%, transparent 100%);"></div>
          <div style="position: absolute; bottom: 0; left: 0; right: 0; padding: 20px;">
            <div style="display: inline-block; background: var(--accent); border-radius: 6px; padding: 3px 10px; margin-bottom: 8px;">
              <span style="color: var(--bg-primary); font-size: 9px; font-weight: 900; letter-spacing: 1px;">
                ${(work.content_type || work.type || "MANGÁ").toUpperCase()}
              </span>
            </div>
            <h2 style="color: #fff; font-size: 20px; font-weight: 900; letter-spacing: -0.5px; line-height: 1.2; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;">
              ${Utils.escapeHtml(work.title || "Obra")}
            </h2>
            <div style="color: rgba(255,255,255,0.6); font-size: 12px; margin-top: 6px; display: flex; align-items: center; gap: 8px;">
              <span>⭐ ${work.rating || "—"}</span>
              <span>·</span>
              <span style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${work.author_name || work.author?.name || "Autor"}</span>
            </div>
          </div>
        </div>
      </a>
    `;
  },

  // ═══════════════════════════════════════
  //  RECOMENDADOS — MOBILE FRIENDLY
  // ═══════════════════════════════════════

  renderRecommended() {
    const container = document.getElementById("home-recommended");
    if (!container) return;

    const works = this.works.slice(0, 8);

    container.innerHTML = `
      <!-- Header da seção -->
      <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px;">
        <div style="display: flex; align-items: center; gap: 10px;">
          <div style="width: 34px; height: 34px; border-radius: 10px; background: rgba(255,215,0,0.1); display: flex; align-items: center; justify-content: center;">
            <i class="ph ph-star" style="font-size: 18px; color: #FFD700;"></i>
          </div>
          <div>
            <div style="font-size: 16px; font-weight: 900; color: var(--text-primary); line-height: 1.1;">Recomendados</div>
            <div style="font-size: 11px; color: var(--text-muted);">Selecionados pra você</div>
          </div>
        </div>
        <a href="#/search" style="font-size: 12px; font-weight: 700; color: var(--accent); text-decoration: none; display: flex; align-items: center; gap: 4px; white-space: nowrap;">
          Ver tudo <i class="ph ph-arrow-right" style="font-size: 14px;"></i>
        </a>
      </div>

      ${works.length > 0 ? `
        <!-- Scroll horizontal com snap -->
        <div style="position: relative;">
          <div id="recommended-scroll" style="
            display: flex; gap: 12px; overflow-x: auto; padding: 4px 0 12px;
            scroll-snap-type: x mandatory;
            -webkit-overflow-scrolling: touch;
            scrollbar-width: none; -ms-overflow-style: none;
          ">
            ${works.map((w) => this.renderCompactCard(w)).join("")}
          </div>
          <style>#recommended-scroll::-webkit-scrollbar { display: none; }</style>
        </div>
      ` : `
        <div style="padding: 30px; text-align: center; color: var(--text-muted); background: var(--bg-surface); border-radius: 14px;">
          <div style="font-size: 28px; margin-bottom: 6px;">📚</div>
          <div style="font-size: 13px;">Nenhuma obra disponível ainda</div>
        </div>
      `}
    `;
  },

  // ═══ Card compacto e bonito pra scroll horizontal ═══
  renderCompactCard(work) {
    var typeColors = {
      manga: "#FF5C4D", manhwa: "#FF6B9D", manhua: "#FFB84D",
      hq: "#3B82F6", webtoon: "#00D4FF", book: "#2ECC71",
      novel: "#F59E0B", light_novel: "#A78BFA", fanfic: "#EC4899", anime: "#E879F9"
    };
    var typeLabels = {
      manga: "MANGÁ", manhwa: "MANHWA", manhua: "MANHUA",
      hq: "HQ", webtoon: "WEBTOON", book: "LIVRO",
      novel: "NOVEL", light_novel: "LN", fanfic: "FANFIC", anime: "ANIME"
    };

    var type = work.content_type || work.type || "manga";
    var color = typeColors[type] || "#FF5C4D";
    var label = typeLabels[type] || "OBRA";
    var cover = Utils.safeImage(work.cover || "");
    var title = Utils.escapeHtml(work.title || "Sem título");
    var rating = work.rating || "—";
    var status = work.status || "";

    return `
      <a href="#/work/${work.id}" style="
        display: flex; flex-direction: column; text-decoration: none;
        min-width: 130px; max-width: 130px; flex-shrink: 0;
        scroll-snap-align: start;
        border-radius: 14px; overflow: hidden;
        background: var(--bg-secondary); border: 1px solid var(--border);
        transition: transform 0.2s, box-shadow 0.2s;
      " ontouchstart="this.style.transform='scale(0.97)'" ontouchend="this.style.transform=''"
         onmouseover="this.style.transform='translateY(-4px)';this.style.boxShadow='0 8px 24px rgba(0,0,0,0.2)'"
         onmouseout="this.style.transform='';this.style.boxShadow=''">

        <!-- Capa -->
        <div style="position: relative; width: 100%; aspect-ratio: 3/4; overflow: hidden; background: var(--bg-surface);">
          ${cover ? `
            <img src="${cover}" alt="" style="width: 100%; height: 100%; object-fit: cover;" loading="lazy">
          ` : `
            <div style="width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; background: linear-gradient(135deg, ${color}20, ${color}08);">
              <i class="ph ph-book-open" style="font-size: 32px; color: ${color}40;"></i>
            </div>
          `}

          <!-- Badge do tipo -->
          <div style="position: absolute; top: 8px; left: 8px; background: ${color}; border-radius: 6px; padding: 2px 8px;">
            <span style="color: #fff; font-size: 8px; font-weight: 900; letter-spacing: 0.5px;">${label}</span>
          </div>

          <!-- Rating -->
          ${rating !== "—" ? `
            <div style="position: absolute; top: 8px; right: 8px; background: rgba(0,0,0,0.6); backdrop-filter: blur(4px); border-radius: 6px; padding: 2px 7px; display: flex; align-items: center; gap: 3px;">
              <i class="ph ph-star-fill" style="font-size: 10px; color: #FFD700;"></i>
              <span style="color: #fff; font-size: 10px; font-weight: 800;">${typeof rating === "number" ? rating.toFixed(1) : rating}</span>
            </div>
          ` : ""}
        </div>

        <!-- Info -->
        <div style="padding: 10px 10px 12px;">
          <div style="font-size: 12px; font-weight: 800; color: var(--text-primary); line-height: 1.3; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; margin-bottom: 6px;">
            ${title}
          </div>
          <div style="display: flex; align-items: center; gap: 6px;">
            ${status ? `
              <span style="font-size: 9px; color: ${status === 'Completo' || status === 'Concluído' ? '#2ECC71' : status === 'Em andamento' ? '#FFB84D' : 'var(--text-muted)'}; font-weight: 700;">
                ${status}
              </span>
            ` : `
              <span style="font-size: 9px; color: var(--text-muted);">
                ${work.author_name || work.author?.name || "Autor"}
              </span>
            `}
          </div>
        </div>
      </a>
    `;
  },

  // ═══════════════════════════════════════
  //  COMUNIDADES — MOBILE FRIENDLY
  // ═══════════════════════════════════════

  renderCommunities() {
    const container = document.getElementById("home-communities");
    if (!container) return;

    const comms = this.communities.slice(0, 6);

    container.innerHTML = `
      <!-- Header -->
      <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px;">
        <div style="display: flex; align-items: center; gap: 10px;">
          <div style="width: 34px; height: 34px; border-radius: 10px; background: rgba(0,212,255,0.1); display: flex; align-items: center; justify-content: center;">
            <i class="ph ph-users" style="font-size: 18px; color: #00d4ff;"></i>
          </div>
          <div>
            <div style="font-size: 16px; font-weight: 900; color: var(--text-primary); line-height: 1.1;">Comunidades</div>
            <div style="font-size: 11px; color: var(--text-muted);">Junte-se às discussões</div>
          </div>
        </div>
        <a href="#/community" style="font-size: 12px; font-weight: 700; color: var(--accent); text-decoration: none; display: flex; align-items: center; gap: 4px; white-space: nowrap;">
          Ver tudo <i class="ph ph-arrow-right" style="font-size: 14px;"></i>
        </a>
      </div>

      ${comms.length > 0 ? `
        <div style="display: flex; gap: 10px; overflow-x: auto; padding: 4px 0 12px; scroll-snap-type: x mandatory; -webkit-overflow-scrolling: touch; scrollbar-width: none;">
          ${comms.map((c) => `
            <a href="#/community/${c.id}" style="
              display: flex; flex-direction: column; text-decoration: none;
              min-width: 150px; max-width: 150px; flex-shrink: 0;
              scroll-snap-align: start;
              border-radius: 14px; overflow: hidden;
              background: var(--bg-secondary); border: 1px solid var(--border);
              padding: 16px; transition: transform 0.2s;
            " ontouchstart="this.style.transform='scale(0.97)'" ontouchend="this.style.transform=''">
              <div style="width: 40px; height: 40px; border-radius: 12px; background: rgba(0,212,255,0.1); display: flex; align-items: center; justify-content: center; margin-bottom: 10px;">
                ${c.avatar ? `<img src="${Utils.safeImage(c.avatar)}" style="width:100%;height:100%;object-fit:cover;border-radius:12px;">` : `<i class="ph ph-users" style="font-size: 20px; color: #00d4ff;"></i>`}
              </div>
              <div style="font-size: 13px; font-weight: 800; color: var(--text-primary); margin-bottom: 4px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;">
                ${Utils.escapeHtml(c.name || "Comunidade")}
              </div>
              <div style="font-size: 10px; color: var(--text-muted);">
                ${Utils.formatCount ? Utils.formatCount(c.members_count || 0) : (c.members_count || 0)} membros
              </div>
            </a>
          `).join("")}
        </div>
      ` : `
        <div style="padding: 24px; text-align: center; color: var(--text-muted); background: var(--bg-surface); border-radius: 14px;">
          <div style="font-size: 24px; margin-bottom: 6px;">👥</div>
          <div style="font-size: 13px;">Nenhuma comunidade ainda</div>
        </div>
      `}
    `;
  },

  // ═══════════════════════════════════════
  //  EXPLORAR — GRID RESPONSIVO
  // ═══════════════════════════════════════

  renderExplore() {
    const container = document.getElementById("home-explore");
    if (!container) return;

    const works = this.works.slice(0, 12);

    container.innerHTML = `
      <!-- Header -->
      <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px;">
        <div style="display: flex; align-items: center; gap: 10px;">
          <div style="width: 34px; height: 34px; border-radius: 10px; background: rgba(46,204,113,0.1); display: flex; align-items: center; justify-content: center;">
            <i class="ph ph-compass" style="font-size: 18px; color: #2ecc71;"></i>
          </div>
          <div>
            <div style="font-size: 16px; font-weight: 900; color: var(--text-primary); line-height: 1.1;">Explorar</div>
            <div style="font-size: 11px; color: var(--text-muted);">Descubra novas obras</div>
          </div>
        </div>
        <a href="#/search" style="font-size: 12px; font-weight: 700; color: var(--accent); text-decoration: none; display: flex; align-items: center; gap: 4px; white-space: nowrap;">
          Ver tudo <i class="ph ph-arrow-right" style="font-size: 14px;"></i>
        </a>
      </div>

      ${works.length > 0 ? `
        <!-- Grid responsivo -->
        <div style="
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(130px, 1fr));
          gap: 12px;
        ">
          ${works.map((w) => this.renderCompactCard(w)).join("")}
        </div>
      ` : `
        <div style="padding: 40px; text-align: center;">
          <div style="font-size: 40px; margin-bottom: 10px;">📚</div>
          <div style="font-size: 16px; font-weight: 800; color: var(--text-primary); margin-bottom: 6px;">Nenhuma obra encontrada</div>
          <div style="color: var(--text-muted); font-size: 13px; margin-bottom: 16px;">Seja o primeiro a criar!</div>
          <a href="#/create" style="padding: 12px 24px; border-radius: 12px; background: var(--accent); color: var(--bg-primary); font-weight: 800; font-size: 14px; text-decoration: none; display: inline-flex; align-items: center; gap: 8px;">
            <i class="ph ph-plus-circle" style="font-size: 18px;"></i> Criar obra
          </a>
        </div>
      `}
    `;
  },
};