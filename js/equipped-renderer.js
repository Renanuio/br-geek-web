// ═══════════════════════════════════════════════════
//  BR-GEEK — EQUIPPED ITEMS RENDERER
//  Renderiza TODOS os itens equipados no perfil
// ═══════════════════════════════════════════════════

const EquippedRenderer = {

  // ═══ Cache dos itens equipados ═══
  equipped: {
    frame: null,
    banner: null,
    badge: null,
    theme: null,
    title: null,
    effect: null,
    aura: null,
    particles: null,
    pet: null,
    head: null,
    face: null,
    back: null,
  },

  // ═══ Carrega tudo do banco ═══
  load: async function(userId) {
    if (!userId || typeof _sb === "undefined") return;

    try {
      // 1. Busca o que está equipado
      var eqResult = await _sb
        .from("user_equipped")
        .select("*")
        .eq("user_id", userId)
        .maybeSingle();

      if (!eqResult.data) {
        // Tenta carregar moldura de user_frames
        var frameResult = await _sb
          .from("user_frames")
          .select("frame_id")
          .eq("user_id", userId)
          .eq("is_equipped", true)
          .maybeSingle();

        if (frameResult.data && frameResult.data.frame_id) {
          var fInfo = await _sb
            .from("shop_items")
            .select("*")
            .eq("id", frameResult.data.frame_id)
            .maybeSingle();
          if (fInfo.data) this.equipped.frame = fInfo.data;
        }

        return;
      }

      var eq = eqResult.data;

      // 2. Coleta todos os IDs equipados
      var itemIds = [];
      var colMap = {
        frame_id: "frame",
        banner_id: "banner",
        badge_id: "badge",
        theme_id: "theme",
        title_id: "title",
        effect_id: "effect",
        aura_id: "aura",
        particles_id: "particles",
        pet_id: "pet",
        accessory_id: "accessory",
        head_id: "head",
        face_id: "face",
        back_id: "back",
      };

      Object.keys(colMap).forEach(function(col) {
        if (eq[col]) itemIds.push(eq[col]);
      });

      if (itemIds.length === 0) return;

      // 3. Busca detalhes de todos os itens
      var itemsResult = await _sb
        .from("shop_items")
        .select("*")
        .in("id", itemIds);

      var items = itemsResult.data || [];

      // 4. Mapeia cada item pro tipo correto
      var self = this;
      items.forEach(function(item) {
        Object.keys(colMap).forEach(function(col) {
          if (eq[col] === item.id) {
            self.equipped[colMap[col]] = item;
          }
        });
      });

      console.log("[EQUIPPED] Itens carregados:", Object.keys(this.equipped).filter(function(k) { return self.equipped[k]; }));

    } catch (e) {
      console.error("[EQUIPPED] Erro:", e);
    }
  },

  // ═══════════════════════════════════════
  //  RENDERIZAÇÃO DE CADA ITEM
  // ═══════════════════════════════════════

  // ── Banner ──
    // ── Banner ──
  renderBanner: function(profile) {
    var item = this.equipped.banner;

    // 1. Se tem banner da loja equipado
    if (item) {
      // Gradiente CSS
      if (item.css_class && item.css_class.startsWith("banner-gradient-")) {
        return '<div class="' + item.css_class + '" style="width:100%;height:100%;"></div>';
      }
      // Imagem da loja
      if (item.image_url) {
        return '<img src="' + item.image_url + '" alt="Banner" style="width:100%;height:100%;object-fit:cover;">';
      }
      // Cor sólida
      if (item.color) {
        return '<div style="width:100%;height:100%;background:' + item.color + ';"></div>';
      }
    }

    // 2. Se tem banner customizado pelo usuário (upload)
    if (profile && profile.banner) {
      var bannerUrl = (typeof Utils !== "undefined" && Utils.safeImage)
        ? Utils.safeImage(profile.banner)
        : profile.banner;
      return '<img src="' + bannerUrl + '" alt="Banner" style="width:100%;height:100%;object-fit:cover;" onerror="this.style.display=\'none\'; if(this.nextElementSibling) this.nextElementSibling.style.display=\'block\';">';
    }

    // 3. Sem banner — retorna vazio (vai mostrar o gradiente default)
    return "";
  },
    // ═══ SELOS ADMIN EXCLUSIVOS ═══
  renderAdminBadges: function(profile) {
    if (!profile) return "";
    var isAdmin = profile.is_admin === true || profile.role === "admin";
    if (!isAdmin) return "";

    var html = "";

    // Badge Desenvolvedor
    html += `
      <span class="admin-badge-profile admin-badge-dev">
        <span class="dev-icon">&lt;/&gt;</span>
        DEV
      </span>
    `;

    // Badge Designer
    html += `
      <span class="admin-badge-profile admin-badge-designer">
        <span class="des-icon">✦</span>
        DESIGNER
      </span>
    `;

    return html;
  },

  // ── Badge ──
  renderBadge: function() {
    var item = this.equipped.badge;
    if (!item) return "";

    var badgeClass = item.css_class || "badge-star";
    var icon = item.icon || "🏅";
    var label = item.name || "Badge";

    return '<span class="equipped-badge ' + badgeClass + '">' + icon + ' ' + label + '</span>';
  },

  // ── Título ──
  renderTitle: function() {
    var item = this.equipped.title;
    if (!item) return "";

    var rarityClass = "title-" + (item.rarity || "common");
    var animated = item.animated ? " title-animated" : "";
    var titleText = item.description || item.name || "";

    return '<div class="equipped-title ' + rarityClass + animated + '">' +
      (item.icon || "👑") + ' ' + titleText +
      '</div>';
  },

  // ── Tema ──
  getThemeClass: function() {
    var item = this.equipped.theme;
    if (!item) return "";
    return item.css_class || "";
  },

  // ── Efeito no avatar ──
  getEffectClass: function() {
    var item = this.equipped.effect;
    if (!item) return "";
    return item.css_class || "";
  },

  // ── Aura ──
  renderAura: function() {
    var item = this.equipped.aura;
    if (!item) return "";
    var auraClass = item.css_class || "aura-fire";
    return '<div class="aura-container ' + auraClass + '"></div>';
  },

  // ── Partículas ──
  renderParticles: function() {
    var item = this.equipped.particles;
    if (!item) return "";

    var particles = "";
    var emojis = { fire: "🔥", snow: "❄", stars: "✦", hearts: "💜", leaves: "🍃" };
    var type = (item.css_class || "particles-stars").replace("particles-", "");
    var emoji = emojis[type] || "✦";

    for (var i = 0; i < 8; i++) {
      var left = Math.random() * 100;
      var delay = Math.random() * 4;
      var size = 10 + Math.random() * 8;
      particles += '<span class="particle" style="left:' + left + '%;bottom:0;animation-delay:' + delay + 's;font-size:' + size + 'px;">' + emoji + '</span>';
    }

    return '<div class="particles-container ' + (item.css_class || "") + '">' + particles + '</div>';
  },

  // ── Mascote ──
  renderPet: function() {
    var item = this.equipped.pet;
    if (!item) return "";
    return '<span class="equipped-pet" title="' + (item.name || "Mascote") + '">' + (item.icon || "🐱") + '</span>';
  },

  // ── Acessório cabeça ──
  renderHead: function() {
    var item = this.equipped.head;
    if (!item) return "";
    return '<span class="equipped-head">' + (item.icon || "👒") + '</span>';
  },

  // ── Acessório rosto ──
  renderFace: function() {
    var item = this.equipped.face;
    if (!item) return "";
    return '<span class="equipped-face">' + (item.icon || "😎") + '</span>';
  },

  // ── Acessório costas ──
  renderBack: function() {
    var item = this.equipped.back;
    if (!item) return "";
    return '<span class="equipped-back">' + (item.icon || "🦋") + '</span>';
  },

  // ── Moldura (usa a função existente) ──
  getFrameClass: function() {
    var item = this.equipped.frame;
    if (!item) return "";
    return item.css_class || "";
  },

  // ═══════════════════════════════════════
  //  RENDERIZAÇÃO COMPLETA DO PERFIL
  // ═══════════════════════════════════════

    renderFullProfile: function(profile) {
    var self = this;

    // ═══ AVATAR: localStorage > banco > default ═══
    var avatarUrl;
    var localAvatar = localStorage.getItem("brgeek_user_avatar");
    if (localAvatar && localAvatar.startsWith("data:")) {
      avatarUrl = localAvatar;
    } else if (profile.avatar && profile.avatar.startsWith("data:")) {
      avatarUrl = profile.avatar;
    } else if (profile.avatar) {
      avatarUrl = (typeof Utils !== "undefined" && Utils.safeImage) ? Utils.safeImage(profile.avatar) : profile.avatar;
    } else {
      avatarUrl = "https://api.dicebear.com/9.x/adventurer/svg?seed=geek";
    }

    var frameClass = this.getFrameClass() || (typeof getEquippedFrame === "function" ? getEquippedFrame() : "");
    var themeClass = this.getThemeClass();
    var effectClass = this.getEffectClass();

    // ═══ BANNER: loja > localStorage > banco > default ═══
    var bannerHTML = "";
    var hasBanner = false;

    if (this.equipped.banner) {
      bannerHTML = this.renderBanner(profile);
      hasBanner = true;
    } else {
      var localBanner = localStorage.getItem("brgeek_user_banner");
      if (localBanner && localBanner.startsWith("data:")) {
        bannerHTML = '<img src="' + localBanner + '" alt="Banner" style="width:100%;height:100%;object-fit:cover;">';
        hasBanner = true;
      } else if (profile && profile.banner) {
        var bUrl = profile.banner.startsWith("data:") ? profile.banner : ((typeof Utils !== "undefined" && Utils.safeImage) ? Utils.safeImage(profile.banner) : profile.banner);
        bannerHTML = '<img src="' + bUrl + '" alt="Banner" style="width:100%;height:100%;object-fit:cover;" onerror="this.style.display=\'none\';">';
        hasBanner = true;
      }
    }

    return `
      <div class="profile-equipped-wrapper ${themeClass} ${this.equipped.aura ? 'has-aura' : ''}" style="position:relative;">
        ${this.renderAura()}
        ${this.renderParticles()}
        <div class="animate-fade-up" style="position: relative; margin: calc(-1 * var(--space-xl)); margin-bottom: 0; height: 220px; overflow: hidden; border-radius: 0 0 var(--radius-xl) var(--radius-xl);">
          ${hasBanner
            ? '<div id="profile-banner" style="width:100%;height:100%;">' + bannerHTML + '</div>'
            : '<div id="profile-banner-default" style="width:100%;height:100%;background:linear-gradient(135deg, var(--accent) 0%, #2a1a4a 50%, var(--bg-secondary) 100%);"></div>'
          }
          <div style="position: absolute; bottom: 0; left: 0; right: 0; height: 100px; background: linear-gradient(to top, var(--bg-primary), transparent);"></div>
        </div>
        <div class="animate-fade-up stagger-1" style="margin-top: -60px; display: flex; align-items: flex-end; gap: 20px; position: relative; z-index: 2;">
          <div style="position: relative;">
            ${this.renderBack()}
            <div style="width: 110px; height: 110px; position: relative;">
              <div class="frame-container frame-lg ${frameClass} ${effectClass}"
                   style="width:110px;height:110px;display:flex;align-items:center;justify-content:center;">
                <img class="frame-avatar" src="${avatarUrl}"
                     style="width:110px;height:110px;border-radius:50%;object-fit:cover;position:relative;z-index:2;">
                <div class="frame-overlay"></div>
              </div>
              ${this.renderHead()}
              ${this.renderFace()}
              ${this.renderPet()}
            </div>
            <div style="position: absolute; bottom: 6px; right: 6px; width: 18px; height: 18px; border-radius: 50%; background: var(--green); border: 3px solid var(--bg-primary); z-index: 5;"></div>
          </div>
          <div style="flex: 1; padding-bottom: 8px;">
            <div style="display: flex; align-items: center; flex-wrap: wrap; gap: 4px;">
              <h1 id="profile-name" style="font-size: var(--fs-xl); font-weight: 900; letter-spacing: -0.5px; margin: 0;">
                ${Utils.escapeHtml(profile.name || "Usuário")}
              </h1>
              ${this.renderAdminBadges(profile)}
              ${this.renderBadge()}
            </div>
            ${this.renderTitle()}
            <div id="profile-username" style="color: var(--text-muted); font-size: var(--fs-sm); margin-top: 2px;">
              @${Utils.escapeHtml(profile.username || "usuario")}
            </div>
            <div id="profile-bio" style="color: var(--text-secondary); font-size: var(--fs-sm); margin-top: 6px; line-height: 1.5;">
              ${Utils.escapeHtml(profile.bio || "")}
            </div>
          </div>
        </div>
      </div>
    `;
  },

  // ═══ Limpa cache ═══
  clear: function() {
    this.equipped = {
      frame: null, banner: null, badge: null, theme: null,
      title: null, effect: null, aura: null, particles: null,
      pet: null, head: null, face: null, back: null,
    };
  },
};