// ═══════════════════════════════════════════
//  BR-GEEK — PROFILE PAGE (dados reais + itens equipados)
// ═══════════════════════════════════════════

const ProfilePage = {
  user: null,
  posts: [],
  works: [],
  activeTab: "posts",

   render() {
    return `
      <div class="profile-page">
        <!-- ═══ ÁREA EQUIPADA ═══ -->
        <div id="profile-equipped-area">
          <div class="animate-fade-up" style="position: relative; margin: calc(-1 * var(--space-xl)); margin-bottom: 0; height: 220px; overflow: hidden; border-radius: 0 0 var(--radius-xl) var(--radius-xl);">
            <div id="profile-banner-default" style="width: 100%; height: 100%; background: linear-gradient(135deg, var(--accent) 0%, #2a1a4a 50%, var(--bg-secondary) 100%);"></div>
            <div style="position: absolute; bottom: 0; left: 0; right: 0; height: 100px; background: linear-gradient(to top, var(--bg-primary), transparent);"></div>
          </div>
          <div class="animate-fade-up stagger-1" style="margin-top: -60px; display: flex; align-items: flex-end; gap: 20px; position: relative; z-index: 2;">
            <div style="position: relative;">
              <div style="width: 110px; height: 110px; border-radius: 50%; overflow: visible; background: var(--bg-surface); box-shadow: var(--shadow-lg);">
                <div id="profile-avatar" style="width: 100%; height: 100%; display: flex; align-items: center; justify-content: center;"></div>
              </div>
              <div style="position: absolute; bottom: 6px; right: 6px; width: 18px; height: 18px; border-radius: 50%; background: var(--green); border: 3px solid var(--bg-primary); z-index: 5;"></div>
            </div>
            <div style="flex: 1; padding-bottom: 8px;">
              <h1 id="profile-name" style="font-size: var(--fs-xl); font-weight: 900; letter-spacing: -0.5px;">Carregando...</h1>
              <div id="profile-username" style="color: var(--text-muted); font-size: var(--fs-sm); margin-top: 2px;">@usuario</div>
              <div id="profile-bio" style="color: var(--text-secondary); font-size: var(--fs-sm); margin-top: 6px; line-height: 1.5;"></div>
            </div>
          </div>
        </div>

        <!-- BOTÕES -->
        <div style="display: flex; gap: 10px; padding-bottom: 8px; margin-top: 12px;">
          <button class="btn btn-secondary btn-sm" onclick="window.location.hash='#/edit-profile'">
            <i class="ph ph-pencil-simple"></i> Editar
          </button>
          <button class="btn btn-ghost btn-icon" onclick="Api.logout()">
            <i class="ph ph-sign-out"></i>
          </button>
          <a href="#/favorites" style="display:flex;align-items:center;gap:10px;padding:12px 16px;border-radius:12px;background:rgba(255,92,77,0.04);border:1px solid rgba(255,92,77,0.1);color:#FF5C4D;text-decoration:none;font-size:13px;font-weight:700;transition:all 0.2s;">
  <i class="ph ph-heart" style="font-size:18px;"></i> Meus Favoritos
</a>
        </div>

        <!-- STORIES DO PERFIL -->
        <div id="profile-stories-section" style="margin: 16px 0; display: none;">
          <div style="font-size: 15px; font-weight: 800; color: #fff; margin-bottom: 12px; display: flex; align-items: center; gap: 8px;">
            <i class="ph ph-circle-dashed" style="color: #FF5C4D; font-size: 18px;"></i> Stories
          </div>
          <div id="profile-stories-bar" style="display: flex; gap: 12px; overflow-x: auto; padding-bottom: 8px;">
            <div style="color: rgba(255,255,255,0.2); font-size: 13px; padding: 10px;">Carregando...</div>
          </div>
        </div>

        <!-- ═══ CARD PREMIUM ═══ -->
        <div id="profile-premium-card" style="
          background: linear-gradient(135deg, rgba(255,184,77,0.08), rgba(255,92,77,0.06));
          border: 1px solid rgba(255,184,77,0.15);
          border-radius: 20px; padding: 24px; margin: 20px 0;
          display: flex; align-items: center; gap: 18px;
          position: relative; overflow: hidden;
        ">
          <div style="position: absolute; top: -30px; right: -30px; width: 120px; height: 120px; border-radius: 50%; background: rgba(255,184,77,0.06);"></div>
          <div style="width: 56px; height: 56px; border-radius: 18px; background: rgba(255,184,77,0.12); display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
            <i class="ph ph-crown" style="font-size: 28px; color: #FFB84D;"></i>
          </div>
          <div style="flex: 1;">
            <div style="font-size: 16px; font-weight: 800; color: #fff; margin-bottom: 4px;">Torne-se Premium</div>
            <div style="font-size: 12px; color: rgba(255,255,255,0.35); line-height: 1.5;">Badges exclusivos, temas premium, upload HD e muito mais!</div>
          </div>
          <a href="#/premium" style="
            padding: 12px 24px; border-radius: 14px;
            background: linear-gradient(135deg, #FFB84D, #F59E0B);
            color: #fff; font-size: 13px; font-weight: 800;
            text-decoration: none; white-space: nowrap;
            box-shadow: 0 6px 24px rgba(255,184,77,0.3);
            transition: all 0.2s; display: flex; align-items: center; gap: 6px;
          " onmouseover="this.style.transform='translateY(-2px)'" onmouseout="this.style.transform='translateY(0)'">
            <i class="ph ph-lightning" style="font-size: 16px;"></i> Assinar
          </a>
        </div>

        <!-- BADGES -->
        <div class="animate-fade-up stagger-2" style="display: flex; gap: 8px; margin: 20px 0; flex-wrap: wrap;">
          <span class="badge-tag badge-accent" id="badge-role"><i class="ph ph-book"></i> LEITOR</span>
          <span class="badge-tag badge-purple"><i class="ph ph-lightning"></i> Nv. <span id="profile-level">1</span></span>
          <span class="badge-tag badge-yellow"><i class="ph ph-diamond"></i> <span id="profile-xp">0</span> XP</span>
        </div>

        <!-- XP BAR -->
        <div class="animate-fade-up stagger-3" style="margin-bottom: 24px;">
          <div style="display: flex; align-items: center; gap: 10px; background: var(--bg-secondary); border: 1px solid var(--border); border-radius: var(--radius-full); padding: 10px 18px;">
            <i class="ph ph-lightning" style="color: var(--yellow); font-size: 16px;"></i>
            <span style="color: var(--yellow); font-size: var(--fs-sm); font-weight: 800;">Nv. <span id="xp-level">1</span></span>
            <div class="progress-bar" style="flex: 1; height: 8px;">
              <div class="progress-fill" id="xp-progress" style="width: 0%; background: linear-gradient(90deg, var(--yellow), #f59e0b);"></div>
            </div>
            <span style="font-size: var(--fs-xs); color: var(--text-muted);" id="xp-text">0/100 XP</span>
          </div>
        </div>

        <!-- STATS -->
        <div class="animate-fade-up stagger-4" style="display: flex; gap: 0; background: var(--bg-secondary); border: 1px solid var(--border); border-radius: var(--radius-xl); padding: 20px 0; margin-bottom: 28px;">
          <div style="flex: 1; text-align: center; border-right: 1px solid var(--border);">
            <div id="stat-followers" style="font-size: var(--fs-xl); font-weight: 900;">0</div>
            <div style="font-size: var(--fs-xs); color: var(--text-muted); margin-top: 2px; font-weight: 500;">Seguidores</div>
          </div>
          <div style="flex: 1; text-align: center; border-right: 1px solid var(--border);">
            <div id="stat-following" style="font-size: var(--fs-xl); font-weight: 900;">0</div>
            <div style="font-size: var(--fs-xs); color: var(--text-muted); margin-top: 2px; font-weight: 500;">Seguindo</div>
          </div>
          <div style="flex: 1; text-align: center; border-right: 1px solid var(--border);">
            <div id="stat-works" style="font-size: var(--fs-xl); font-weight: 900;">0</div>
            <div style="font-size: var(--fs-xs); color: var(--text-muted); margin-top: 2px; font-weight: 500;">Obras</div>
          </div>
          <div style="flex: 1; text-align: center;">
            <div id="stat-posts" style="font-size: var(--fs-xl); font-weight: 900;">0</div>
            <div style="font-size: var(--fs-xs); color: var(--text-muted); margin-top: 2px; font-weight: 500;">Posts</div>
          </div>
        </div>

        <!-- TABS -->
        <div class="animate-fade-up stagger-5" style="display: flex; gap: 0; margin-bottom: 20px; border-bottom: 1px solid var(--border);">
          <button class="profile-tab active" data-tab="posts" onclick="ProfilePage.switchTab('posts')">
            <i class="ph ph-images"></i> Posts
          </button>
          <button class="profile-tab" data-tab="works" onclick="ProfilePage.switchTab('works')">
            <i class="ph ph-books"></i> Obras
          </button>
          <button class="profile-tab" data-tab="reading" onclick="ProfilePage.switchTab('reading')">
            <i class="ph ph-book-open"></i> Lendo
          </button>
        </div>

        <!-- CONTENT -->
        <div id="profile-content" class="animate-fade-up stagger-6"></div>
      </div>
    `;
  },

  // ═══════════════════════════════════════
  //  INIT
  // ═══════════════════════════════════════

   async init() {
    const userId = Api.getUserId();
    if (!userId) { window.location.hash = "#/login"; return; }

    this.showLoading();
    await this.loadProfile(userId);
    await this.loadEquippedAndRender(userId);
    await this.loadStats(userId);
    await this.loadPosts(userId);
    await this.loadWorks(userId);

    // Carrega stories do perfil
    if (typeof Stories !== "undefined") {
      setTimeout(function() {
        var section = document.getElementById("profile-stories-section");
        if (section) section.style.display = "block";
        Stories.loadProfileStories(userId);
      }, 300);
    }
  },

  showLoading() {
    const container = document.getElementById("profile-content");
    if (container) {
      container.innerHTML = `
        <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 4px;">
          ${Array.from({ length: 6 }, () => `<div class="skeleton" style="aspect-ratio: 1; border-radius: 8px;"></div>`).join("")}
        </div>`;
    }
  },

  // ═══════════════════════════════════════
  //  LOAD PROFILE
  // ═══════════════════════════════════════

   async loadProfile(userId) {
    try {
      const profile = await Api.getProfile(userId);

      if (!profile) {
        await Api.updateProfile(userId, {
          id: userId,
          name: localStorage.getItem("brgeek_user_name") || "Usuário",
          username: "@usuario",
          xp: 0, level: 1,
          is_admin: false, role: "reader",
          created_at: new Date().toISOString(),
        });
        const retry = await Api.getProfile(userId);
        if (retry) { this.user = retry; this.updateUI(retry); }
        return;
      }

      // ═══ OVERRIDE: usa avatar/banner do localStorage se disponível ═══
      var localAvatar = localStorage.getItem("brgeek_user_avatar");
      var localBanner = localStorage.getItem("brgeek_user_banner");

      if (localAvatar && localAvatar.startsWith("data:")) {
        profile.avatar = localAvatar;
      }
      if (localBanner && localBanner.startsWith("data:")) {
        profile.banner = localBanner;
      }

      this.user = profile;
      this.updateUI(profile);
    } catch (e) {
      console.error("[PROFILE] Erro:", e);
    }
  },

  // ═══════════════════════════════════════
  //  LOAD EQUIPPED + RENDER
  // ═══════════════════════════════════════

  async loadEquippedAndRender(userId) {
    try {
      if (typeof EquippedRenderer === "undefined") return;

      await EquippedRenderer.load(userId);

      var container = document.getElementById("profile-equipped-area");
      if (container && this.user) {
        container.innerHTML = EquippedRenderer.renderFullProfile(this.user);
        console.log("[PROFILE] Itens equipados renderizados! ✅");
      }
    } catch (e) {
      console.error("[PROFILE] Erro equipped:", e);
    }
  },

  // ═══════════════════════════════════════
  //  UPDATE UI (dados básicos)
  // ═══════════════════════════════════════

  updateUI(profile) {
    // Sincroniza avatar
        if (profile.avatar) {
      // Só salva no localStorage se NÃO tem upload recente
      var ju = localStorage.getItem("brgeek_just_uploaded");
      var isRecentUpload = ju && (Date.now() - parseInt(ju) < 30000);
      if (!isRecentUpload) {
        localStorage.setItem("brgeek_user_avatar", profile.avatar);
      }
      if (typeof App !== "undefined" && App.updateTopbarAvatar) App.updateTopbarAvatar();
    }
        // Sincroniza banner do banco
          // Atualiza banner no localStorage
      if (profile.banner) {
        localStorage.setItem("brgeek_user_banner", profile.banner);
      }

    // Se EquippedRenderer não existir, usa fallback manual
    if (typeof EquippedRenderer === "undefined" || !EquippedRenderer.equipped) {
      const avatarEl = document.getElementById("profile-avatar");
      if (avatarEl) {
        var userAvatar = profile.avatar
          ? Utils.safeImage(profile.avatar)
          : (localStorage.getItem("brgeek_user_avatar") || "https://api.dicebear.com/9.x/adventurer/svg?seed=geek");
        var frameClass = (typeof getEquippedFrame === "function") ? getEquippedFrame() : "";
        avatarEl.innerHTML = renderFramedAvatar(userAvatar, frameClass, 110);
      }

      const nameEl = document.getElementById("profile-name");
      const usernameEl = document.getElementById("profile-username");
      const bioEl = document.getElementById("profile-bio");
      if (nameEl) nameEl.textContent = profile.name || "Usuário";
      if (usernameEl) usernameEl.textContent = "@" + (profile.username || "usuario");
      if (bioEl && profile.bio) bioEl.textContent = profile.bio;
    }

    // Level & XP
    const level = profile.level || 1;
    const xp = profile.xp || 0;
    const xpInLevel = xp % 100;

    const levelEl = document.getElementById("profile-level");
    const xpLevelEl = document.getElementById("xp-level");
    const xpEl = document.getElementById("profile-xp");
    const xpText = document.getElementById("xp-text");
    const xpProgress = document.getElementById("xp-progress");

    if (levelEl) levelEl.textContent = level;
    if (xpLevelEl) xpLevelEl.textContent = level;
    if (xpEl) xpEl.textContent = xp;
    if (xpText) xpText.textContent = xpInLevel + "/100 XP";
    if (xpProgress) xpProgress.style.width = xpInLevel + "%";

    // Badges (admin, role, premium)
    const badgesContainer = document.querySelector(".animate-fade-up.stagger-2");
    if (badgesContainer) {
      let badgesHTML = "";
      const isAdmin = profile.is_admin === true || profile.role === "admin";

      if (isAdmin) {
        badgesHTML += `<span class="badge-tag" style="background: #e74c3c20; color: #e74c3c;"><i class="ph ph-shield-check"></i> ADMIN</span>`;
      }

      const role = profile.role || "reader";
      if (role === "creator") {
        badgesHTML += `<span class="badge-tag badge-accent"><i class="ph ph-pencil-simple"></i> CRIADOR</span>`;
      } else if (!isAdmin) {
        badgesHTML += `<span class="badge-tag badge-accent"><i class="ph ph-book"></i> LEITOR</span>`;
      }

      badgesHTML += `<span class="badge-tag badge-purple"><i class="ph ph-lightning"></i> Nv. ${level}</span>`;

      if (profile.is_premium) {
        badgesHTML += `<span class="badge-tag badge-yellow"><i class="ph ph-diamond"></i> PREMIUM</span>`;
      }

      badgesHTML += `<span class="badge-tag badge-yellow"><i class="ph ph-star"></i> ${xp} XP</span>`;
      badgesContainer.innerHTML = badgesHTML;
    }

    // Esconde card premium se já é VIP/admin
    var premCard = document.getElementById("profile-premium-card");
    if (premCard && (profile.is_premium || profile.is_admin || profile.role === "admin")) {
      premCard.style.display = "none";
    }
  },

  // ═══════════════════════════════════════
  //  STATS
  // ═══════════════════════════════════════

  async loadStats(userId) {
    try {
      const [followers, following, works, posts] = await Promise.all([
        Api.getFollowersCount(userId),
        Api.getFollowingCount(userId),
        Api.getWorksByUser(userId),
        Api.getPosts(userId),
      ]);
      this.animateStat("stat-followers", followers);
      this.animateStat("stat-following", following);
      this.animateStat("stat-works", Array.isArray(works) ? works.length : 0);
      this.animateStat("stat-posts", Array.isArray(posts) ? posts.length : 0);
    } catch (e) {
      console.error("[PROFILE] Stats erro:", e.message);
    }
  },

  animateStat(id, target) {
    const el = document.getElementById(id);
    if (!el) return;
    Animations.animateCounter(el, target, 800);
  },

  // ═══════════════════════════════════════
  //  POSTS / WORKS / READING
  // ═══════════════════════════════════════

  async loadPosts(userId) {
    try { this.posts = await Api.getPosts(userId); } catch (e) { this.posts = []; }
    if (this.activeTab === "posts") this.renderPostsTab();
  },

  async loadWorks(userId) {
    try { this.works = await Api.getWorksByUser(userId); } catch (e) { this.works = []; }
    if (this.activeTab === "works") this.renderWorksTab();
  },

  renderPostsTab() {
    const container = document.getElementById("profile-content");
    if (!container) return;

    if (this.posts.length === 0) {
      container.innerHTML = Components.emptyState({
        emoji: "📝", title: "Nenhum post ainda",
        message: "Compartilhe suas criações com a comunidade!",
        action: { href: "#/create", label: "Criar post" },
      });
      return;
    }

    container.innerHTML = `
      <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 4px;">
        ${this.posts.map((post, i) => {
          let thumb = "";
          if (Array.isArray(post.images) && post.images.length > 0) thumb = post.images[0];
          else if (typeof post.images === "string") {
            try { const p = JSON.parse(post.images); if (Array.isArray(p) && p.length > 0) thumb = p[0]; } catch {}
          }
          return `
            <a href="#/post/${post.id}" style="position: relative; aspect-ratio: 1; overflow: hidden; border-radius: 8px; cursor: pointer; background: var(--bg-surface); animation: fadeIn 0.4s ease ${i * 0.05}s both;">
              ${thumb
                ? `<img src="${Utils.safeImage(thumb)}" alt="" style="width: 100%; height: 100%; object-fit: cover;" loading="lazy">`
                : `<div style="width: 100%; height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 12px;">
                    <i class="ph ph-text-align-left" style="font-size: 24px; color: var(--text-muted); margin-bottom: 6px;"></i>
                    <div style="font-size: 11px; color: var(--text-muted); text-align: center; line-height: 1.4;">${(post.content || "").substring(0, 60)}...</div>
                  </div>`
              }
            </a>`;
        }).join("")}
      </div>`;
  },

  renderWorksTab() {
    const container = document.getElementById("profile-content");
    if (!container) return;

    if (this.works.length === 0) {
      container.innerHTML = Components.emptyState({
        emoji: "📚", title: "Nenhuma obra ainda",
        message: "Crie sua primeira obra e compartilhe com o mundo!",
        action: { href: "#/create", label: "Criar obra" },
      });
      return;
    }

    container.innerHTML = `<div style="display: flex; flex-wrap: wrap; gap: 16px;">${this.works.map((work) => Components.workCard(work)).join("")}</div>`;
  },

  async renderReadingTab() {
    const container = document.getElementById("profile-content");
    if (!container) return;

    try {
      const progress = await Api.getProgress(Api.getUserId());
      if (progress.length === 0) {
        container.innerHTML = Components.emptyState({
          emoji: "📖", title: "Nada em andamento",
          message: "Comece a ler uma obra!", action: { href: "#/search", label: "Explorar" },
        });
        return;
      }
      container.innerHTML = `
        <div style="display: flex; flex-direction: column; gap: 14px;">
          ${progress.map((item) => {
            const percent = item.total_pages > 0 ? Math.round(((item.page + 1) / item.total_pages) * 100) : 0;
            return `
              <a href="#/reader/${item.chapter_id}" class="card hover-lift" style="display: flex; overflow: hidden; cursor: pointer;">
                <img src="${Utils.safeImage(item.work_cover || "")}" alt="" style="width: 90px; height: 130px; object-fit: cover; background: var(--bg-surface);">
                <div style="flex: 1; padding: 16px; display: flex; flex-direction: column; justify-content: center;">
                  <div class="card-title">${Utils.escapeHtml(item.work_title || "Obra")}</div>
                  <div class="card-subtitle" style="margin-top: 3px;">Cap. ${item.chapter_number || 1} · Página ${(item.page || 0) + 1}/${item.total_pages || 0}</div>
                  <div style="margin-top: 12px; display: flex; align-items: center; gap: 10px;">
                    <div class="progress-bar" style="flex: 1;"><div class="progress-fill" style="width: ${percent}%;"></div></div>
                    <span style="font-size: 11px; font-weight: 800; color: var(--accent);">${percent}%</span>
                  </div>
                  <div style="font-size: 10px; color: var(--text-muted); margin-top: 6px;">${Utils.timeAgo(item.updated_at)}</div>
                </div>
                <div style="display: flex; align-items: center; padding-right: 16px;">
                  <div style="width: 42px; height: 42px; border-radius: 14px; background: var(--accent); display: flex; align-items: center; justify-content: center;">
                    <i class="ph ph-play" style="color: var(--bg-primary);"></i>
                  </div>
                </div>
              </a>`;
          }).join("")}
        </div>`;
    } catch (e) {
      container.innerHTML = Components.emptyState({ emoji: "📖", title: "Nada em andamento", message: "Comece a ler uma obra!" });
    }
  },

  switchTab(tab) {
    this.activeTab = tab;
    document.querySelectorAll(".profile-tab").forEach((btn) => { btn.classList.toggle("active", btn.dataset.tab === tab); });
    if (tab === "posts") this.renderPostsTab();
    else if (tab === "works") this.renderWorksTab();
    else if (tab === "reading") this.renderReadingTab();
  },
};