// ═══════════════════════════════════════════════════════════
//  BR-GEEK — SHOP PAGE (atualizado + admin grátis)
// ═══════════════════════════════════════════════════════════

const ShopPage = {

  activeCategory: "all",
  items: [],
  inventory: [],
  userVip: false,
  vipExpires: null,
  _isAdmin: false,
  _searchQuery: "",
  _selectedPayment: "pix",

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

  formatPrice: function(cents) {
    if (!cents || cents <= 0) return "Grátis";
    return "R$ " + (cents / 100).toFixed(2).replace(".", ",");
  },

  formatPriceShort: function(cents) {
    return "R$" + (cents / 100).toFixed(2).replace(".", ",");
  },

  rarityColors: {
    common:    { color: "#9CA3AF", bg: "rgba(156,163,175,0.1)",  label: "Comum" },
    rare:      { color: "#3B82F6", bg: "rgba(59,130,246,0.1)",   label: "Raro" },
    epic:      { color: "#A855F7", bg: "rgba(168,85,247,0.1)",   label: "Épico" },
    legendary: { color: "#F59E0B", bg: "rgba(245,158,11,0.1)",   label: "Lendário" },
  },

  categories: {
    all:        { label: "Tudo",         icon: "squares-four" },
    frame:      { label: "Molduras",     icon: "circle-notch" },
    banner:     { label: "Banners",      icon: "image" },
    badge:      { label: "Badges",       icon: "medal" },
    theme:      { label: "Temas",        icon: "paint-brush" },
    title:      { label: "Títulos",      icon: "crown" },
    effect:     { label: "Efeitos",      icon: "sparkle" },
    aura:       { label: "Auras",        icon: "fire" },
    particles:  { label: "Partículas",   icon: "confetti" },
    mascotes:   { label: "Mascotes",     icon: "cat" },
    cabeca:     { label: "Cabeça",       icon: "person" },
    rosto:      { label: "Rosto",        icon: "smiley" },
    costas:     { label: "Costas",       icon: "wind" },
    vip:        { label: "VIP",          icon: "star" },
  },

  typeIcons: {
    frame: "circle-notch", banner: "image", badge: "medal",
    theme: "paint-brush", title: "crown", effect: "sparkle",
    aura: "fire", particles: "confetti", pet: "cat",
    accessory: "sunglasses", mascotes: "cat",
  },

  // ═══════════════════════════════════════
  //  RENDER — Página principal
  // ═══════════════════════════════════════

  render: function() {
    var self = this;

    var html = `
    <div style="max-width: 1100px; margin: 0 auto;">

      <!-- HEADER -->
      <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 28px; flex-wrap: wrap; gap: 16px;">
        <div>
          <div style="font-size: 32px; font-weight: 900; color: #fff; display: flex; align-items: center; gap: 12px;">
            <i class="ph ph-storefront" style="color: #FF5C4D;"></i>
            Loja
          </div>
          <div style="font-size: 14px; color: rgba(255,255,255,0.4); margin-top: 4px;">Personalize seu perfil com itens exclusivos</div>
        </div>

        <!-- VIP / Admin Status -->
        <div id="vip-status-badge">
          <div style="padding: 12px 20px; border-radius: 14px; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.08); display: flex; align-items: center; gap: 10px;">
            <i class="ph ph-star" style="font-size: 20px; color: rgba(255,255,255,0.3);"></i>
            <div>
              <div style="font-size: 12px; color: rgba(255,255,255,0.3);">Status</div>
              <div style="font-size: 14px; font-weight: 700; color: rgba(255,255,255,0.5);">Verificando...</div>
            </div>
          </div>
        </div>
      </div>

      <!-- CATEGORIES -->
      <div style="display: flex; gap: 8px; margin-bottom: 24px; overflow-x: auto; padding-bottom: 4px;">
        ${Object.keys(this.categories).map(function(key) {
          var cat = self.categories[key];
          var active = key === self.activeCategory;
          return `
            <button onclick="ShopPage.switchCategory('${key}')" style="
              padding: 10px 20px; border-radius: 12px; border: none;
              background: ${active ? "rgba(255,92,77,0.15)" : "rgba(255,255,255,0.05)"};
              color: ${active ? "#FF5C4D" : "rgba(255,255,255,0.4)"};
              font-weight: 700; font-size: 13px; cursor: pointer;
              display: flex; align-items: center; gap: 6px; white-space: nowrap;
            ">
              <i class="ph ph-${cat.icon}" style="font-size: 16px;"></i>
              ${cat.label}
            </button>
          `;
        }).join("")}
      </div>

      <!-- SEARCH -->
      <div style="position: relative; margin-bottom: 20px;">
        <i class="ph ph-magnifying-glass" style="position: absolute; left: 16px; top: 50%; transform: translateY(-50%); font-size: 18px; color: rgba(255,255,255,0.25);"></i>
        <input id="shop-search" oninput="ShopPage.handleSearch(this.value)" placeholder="Buscar itens..." style="
          width: 100%; padding: 14px 16px 14px 46px;
          background: rgba(255,255,255,0.05); border: 1.5px solid rgba(255,255,255,0.08);
          border-radius: 14px; color: #fff; font-size: 14px; outline: none;
        ">
      </div>

      <!-- CONTENT -->
      <div id="shop-content">
        <div style="text-align: center; padding: 60px 0; color: rgba(255,255,255,0.3);">
          <div class="spin" style="width: 32px; height: 32px; border: 3px solid rgba(255,255,255,0.1); border-top-color: #FF5C4D; border-radius: 50%; margin: 0 auto 12px;"></div>
          Carregando loja...
        </div>
      </div>

      <div style="height: 40px;"></div>
    </div>`;

    App.renderInMain(html);
    this.loadShop();
  },

  switchCategory: function(cat) {
    this.activeCategory = cat;
    this.render();
  },

  handleSearch: function(query) {
    this._searchQuery = query;
    this.filterAndRender();
  },

  // ═══════════════════════════════════════
  //  LOAD SHOP DATA + ADMIN CHECK
  // ═══════════════════════════════════════

  loadShop: function() {
    var self = this;
    var user = this.getUser();
    var container = document.getElementById("shop-content");
    if (!container) return;

    // Carrega tudo em paralelo
    Promise.all([
      _sb.from("shop_items").select("*").eq("active", true).order("price", { ascending: true }),
     _sb.from("user_inventory").select("*").eq("user_id", user.id),
      _sb.from("profiles").select("is_admin, role, is_premium").eq("id", user.id).maybeSingle(),
      _sb.from("vip_subscriptions").select("*").eq("user_id", user.id).eq("status", "active").maybeSingle()
    ]).then(function(results) {
      self.items = results[0].data || [];
      self.inventory = results[1].data || [];

      var profile = results[2].data;
      var vipSub = results[3].data;

      // ═══ DETECTA ADMIN ═══
      self._isAdmin = !!(profile && (profile.is_admin === true || profile.role === "admin"));
      localStorage.setItem("brgeek_is_admin", self._isAdmin ? "true" : "false");

      // ═══ VIP: admin é sempre VIP ═══
      if (self._isAdmin) {
        self.userVip = true;
        self.vipExpires = null;
      } else if (vipSub && new Date(vipSub.expires_at) > new Date()) {
        self.userVip = true;
        self.vipExpires = vipSub.expires_at;
      } else {
        self.userVip = false;
        self.vipExpires = null;
      }

      localStorage.setItem("brgeek_is_vip", self.userVip ? "true" : "false");

      self.updateVipBadge();
      self.filterAndRender();
    });
  },

  // ═══════════════════════════════════════
  //  VIP / ADMIN BADGE
  // ═══════════════════════════════════════

  updateVipBadge: function() {
    var badge = document.getElementById("vip-status-badge");
    if (!badge) return;

    if (this._isAdmin) {
      badge.innerHTML = `
        <div style="padding: 12px 20px; border-radius: 14px; background: rgba(255,92,77,0.12); border: 1px solid rgba(255,92,77,0.2); display: flex; align-items: center; gap: 10px;">
          <i class="ph ph-shield-check" style="font-size: 20px; color: #FF5C4D;"></i>
          <div>
            <div style="font-size: 12px; color: rgba(255,92,77,0.6);">Status</div>
            <div style="font-size: 14px; font-weight: 700; color: #FF5C4D;">Admin VIP ✨</div>
          </div>
        </div>`;
    } else if (this.userVip) {
      badge.innerHTML = `
        <div style="padding: 12px 20px; border-radius: 14px; background: rgba(255,184,77,0.12); border: 1px solid rgba(255,184,77,0.2); display: flex; align-items: center; gap: 10px;">
          <i class="ph ph-crown-fill" style="font-size: 20px; color: #FFB84D;"></i>
          <div>
            <div style="font-size: 12px; color: rgba(255,184,77,0.6);">Status</div>
            <div style="font-size: 14px; font-weight: 700; color: #FFB84D;">VIP Ativo</div>
          </div>
        </div>`;
    } else {
      badge.innerHTML = `
        <div style="padding: 12px 20px; border-radius: 14px; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.08); display: flex; align-items: center; gap: 10px;">
          <i class="ph ph-star" style="font-size: 20px; color: rgba(255,255,255,0.3);"></i>
          <div>
            <div style="font-size: 12px; color: rgba(255,255,255,0.3);">Status</div>
            <div style="font-size: 14px; font-weight: 700; color: rgba(255,255,255,0.5);">Sem VIP</div>
          </div>
        </div>`;
    }
  },

  // ═══════════════════════════════════════
  //  FILTER & RENDER
  // ═══════════════════════════════════════

  filterAndRender: function() {
    var self = this;
    var container = document.getElementById("shop-content");
    if (!container) return;

    if (this.activeCategory === "vip") {
      this.renderVipSection(container);
      return;
    }

    var filtered = this.items;

    if (this.activeCategory !== "all") {
      filtered = filtered.filter(function(item) {
        return item.type === self.activeCategory || item.category === self.activeCategory;
      });
    }
        // Esconde selos admin de quem não é admin
    if (!this._isAdmin) {
      filtered = filtered.filter(function(item) {
        return item.id !== "badge-developer" && item.id !== "badge-designer";
      });
    }

    if (this._searchQuery) {
      var q = this._searchQuery.toLowerCase();
      filtered = filtered.filter(function(item) {
        return (item.name || "").toLowerCase().includes(q) ||
               (item.description || "").toLowerCase().includes(q);
      });
    }

    if (filtered.length === 0) {
      container.innerHTML = `
        <div style="text-align: center; padding: 60px 20px;">
          <i class="ph ph-shopping-bag-open" style="font-size: 64px; color: rgba(255,255,255,0.08);"></i>
          <div style="font-size: 18px; color: rgba(255,255,255,0.3); margin-top: 16px;">Nenhum item encontrado</div>
          <div style="font-size: 13px; color: rgba(255,255,255,0.15); margin-top: 4px;">Tente outra categoria ou busca</div>
        </div>`;
      return;
    }

    // Banner admin
    var adminBanner = "";
    if (this._isAdmin) {
      adminBanner = `
        <div style="padding: 14px 20px; border-radius: 14px; background: rgba(255,92,77,0.08); border: 1px solid rgba(255,92,77,0.15); margin-bottom: 16px; display: flex; align-items: center; gap: 10px;">
          <i class="ph ph-shield-check" style="font-size: 20px; color: #FF5C4D;"></i>
          <div>
            <div style="font-size: 14px; font-weight: 700; color: #FF5C4D;">Modo Admin</div>
            <div style="font-size: 12px; color: rgba(255,255,255,0.35);">Todos os itens são grátis para você!</div>
          </div>
        </div>`;
    }

    container.innerHTML = adminBanner + `
      <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px;">
        <div style="font-size: 13px; color: rgba(255,255,255,0.3);">${filtered.length} itens</div>
      </div>
      <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 16px;">
        ${filtered.map(function(item) {
          return self.renderItemCard(item);
        }).join("")}
      </div>`;
  },

  // ═══════════════════════════════════════
  //  ITEM CARD
  // ═══════════════════════════════════════

    renderItemCard: function(item) {
    var self = this;
    var rarity = this.rarityColors[item.rarity] || this.rarityColors.common;
    var owned = this.inventory.some(function(inv) { return inv.item_id === item.id; });
    var vipLocked = item.is_vip && !this.userVip && !this._isAdmin;

    // ═══ PREVIEW visual por tipo ═══
    var previewHTML = this.renderItemPreview(item);

    return `
      <div onclick="ShopPage.showItemDetail('${item.id}')" style="
        background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08);
        border-radius: 18px; overflow: hidden; cursor: pointer; transition: all 0.3s;
        position: relative;
      " onmouseover="this.style.borderColor='rgba(255,92,77,0.3)'; this.style.transform='translateY(-3px)'"
         onmouseout="this.style.borderColor='rgba(255,255,255,0.08)'; this.style.transform='translateY(0)'">

        <!-- Rarity tag -->
        <div style="position: absolute; top: 10px; left: 10px; z-index: 3;
          padding: 4px 10px; border-radius: 8px; background: ${rarity.bg};
          border: 1px solid ${rarity.color}30;">
          <span style="font-size: 10px; font-weight: 800; color: ${rarity.color}; text-transform: uppercase;">${rarity.label}</span>
        </div>

        <!-- Admin free -->
        ${this._isAdmin && !owned ? `
          <div style="position: absolute; top: 10px; right: 10px; z-index: 3;
            padding: 4px 10px; border-radius: 8px; background: rgba(255,92,77,0.15);">
            <span style="font-size: 10px; font-weight: 800; color: #FF5C4D;">GRÁTIS</span>
          </div>
        ` : ""}

        <!-- VIP tag -->
        ${item.is_vip && !this._isAdmin ? `
          <div style="position: absolute; top: 10px; right: 10px; z-index: 3;
            padding: 4px 10px; border-radius: 8px; background: rgba(255,184,77,0.15);">
            <span style="font-size: 10px; font-weight: 800; color: #FFB84D;">VIP</span>
          </div>
        ` : ""}

        <!-- Owned tag -->
        ${owned ? `
          <div style="position: absolute; top: ${item.is_vip && !this._isAdmin ? "40px" : "10px"}; right: 10px; z-index: 3;
            padding: 4px 10px; border-radius: 8px; background: rgba(46,204,113,0.15);">
            <span style="font-size: 10px; font-weight: 800; color: #2ECC71;">Possui</span>
          </div>
        ` : ""}

        <!-- PREVIEW -->
        <div style="height: 160px; background: ${rarity.bg}; display: flex; align-items: center; justify-content: center; overflow: hidden; position: relative;">
          ${previewHTML}
        </div>

        <!-- Info -->
        <div style="padding: 16px;">
          <div style="font-size: 15px; font-weight: 800; color: #fff; margin-bottom: 4px;">${item.name}</div>
          <div style="font-size: 11px; color: rgba(255,255,255,0.25); margin-bottom: 10px; text-transform: uppercase; letter-spacing: 0.5px;">
            ${this.categories[item.category]?.label || item.type || item.category || ""}
          </div>

          <div style="display: flex; align-items: center; justify-content: space-between;">
            <div>
              ${this._isAdmin && !owned ? `
                <div style="font-size: 18px; font-weight: 900; color: #FF5C4D;">Grátis (Admin)</div>
              ` : owned ? `
                <div style="font-size: 18px; font-weight: 900; color: #2ECC71;">Na carteira</div>
              ` : `
                <div style="font-size: 18px; font-weight: 900; color: #FF5C4D;">${this.formatPrice(item.price)}</div>
              `}
            </div>
            ${!owned ? `
              <div style="width: 36px; height: 36px; border-radius: 10px; background: ${this._isAdmin ? "rgba(46,204,113,0.15)" : "rgba(255,92,77,0.15)"}; display: flex; align-items: center; justify-content: center;">
                <i class="ph ph-${this._isAdmin ? "plus-circle" : (vipLocked ? "lock" : "shopping-cart-simple")}" style="font-size: 18px; color: ${this._isAdmin ? "#2ECC71" : (vipLocked ? "#FFB84D" : "#FF5C4D")};"></i>
              </div>
            ` : ""}
          </div>
        </div>
      </div>`;
  },

  // ═══════════════════════════════════════
  //  PREVIEW VISUAL DE CADA ITEM
  // ═══════════════════════════════════════

  renderItemPreview: function(item) {
    var type = (item.type || "").toLowerCase();
    var css = item.css_class || "";
    var avatarDemo = "https://api.dicebear.com/9.x/adventurer/svg?seed=preview";

    // ═══ MOLDURA: mostra avatar com a moldura ═══
    if (type === "frame") {
      return `
        <div style="position:relative; display:flex; align-items:center; justify-content:center;">
          <div class="frame-container frame-md ${css}" style="width:72px;height:72px;">
            <img class="frame-avatar" src="${avatarDemo}" style="width:72px;height:72px;border-radius:50%;object-fit:cover;position:relative;z-index:2;">
            <div class="frame-overlay"></div>
          </div>
        </div>`;
    }

    // ═══ BANNER: mostra gradiente/imagem ═══
    if (type === "banner") {
      if (css.startsWith("banner-gradient-")) {
        return `<div class="${css}" style="width:100%;height:100%;"></div>`;
      }
      return `<div style="width:100%;height:100%;background:linear-gradient(135deg,#FF5C4D,#FF8C42);display:flex;align-items:center;justify-content:center;">
        <i class="ph ph-image" style="font-size:40px;color:rgba(255,255,255,0.3);"></i>
      </div>`;
    }

    // ═══ BADGE: mostra selo ═══
        if (type === "badge") {
      // ═══ SELOS ADMIN EXCLUSIVOS ═══
      if (css === "badge-developer") {
        return `
          <div style="display:flex;flex-direction:column;align-items:center;gap:10px;">
            <div style="font-size:36px;">👨‍💻</div>
            <span class="admin-badge-profile admin-badge-dev" style="font-size:11px;padding:5px 14px;">
              <span class="dev-icon">&lt;/&gt;</span>
              DEV
            </span>
            <div style="font-size:9px;color:rgba(0,212,255,0.5);font-weight:700;letter-spacing:1px;">EXCLUSIVO ADMIN</div>
          </div>`;
      }
      if (css === "badge-designer") {
        return `
          <div style="display:flex;flex-direction:column;align-items:center;gap:10px;">
            <div style="font-size:36px;">🎨</div>
            <span class="admin-badge-profile admin-badge-designer" style="font-size:11px;padding:5px 14px;">
              <span class="des-icon">✦</span>
              DESIGNER
            </span>
            <div style="font-size:9px;color:rgba(217,70,239,0.5);font-weight:700;letter-spacing:1px;">EXCLUSIVO ADMIN</div>
          </div>`;
      }

      // Badges normais
      return `
        <div style="display:flex;flex-direction:column;align-items:center;gap:8px;">
          <div style="font-size:40px;">${item.icon || "🏅"}</div>
          <span class="equipped-badge ${css}" style="font-size:11px;">${item.icon || "🏅"} ${item.name}</span>
        </div>`;
    }

    // ═══ TÍTULO: mostra título estilizado ═══
    if (type === "title") {
      var rarityClass = "title-" + (item.rarity || "common");
      var animated = item.animated ? " title-animated" : "";
      return `
        <div style="display:flex;flex-direction:column;align-items:center;gap:8px;">
          <div style="font-size:28px;">${item.icon || "👑"}</div>
          <div class="equipped-title ${rarityClass}${animated}" style="font-size:13px;">${item.icon || "👑"} ${item.description || item.name}</div>
        </div>`;
    }

    // ═══ TEMA: mostra cores ═══
    if (type === "theme") {
      var colors = {
        "theme-fire": ["#FF4500", "#FF6B00", "#FFD700"],
        "theme-ocean": ["#006994", "#40E0D0", "#00CED1"],
        "theme-galaxy": ["#6A0DAD", "#3498DB", "#1ABC9C"],
        "theme-sakura": ["#FFB7C5", "#FF69B4", "#FFC0CB"],
        "theme-emerald": ["#2ECC71", "#27AE60", "#50C878"],
        "theme-gold": ["#FFD700", "#FFA500", "#DAA520"],
        "theme-dark": ["#1a1a2e", "#16213e", "#A855F7"],
        "theme-ice": ["#87CEEB", "#B0E0E6", "#4682B4"],
        "theme-neon": ["#00FF88", "#00E5FF", "#FF0080"],
        "theme-sunset": ["#FF5C4D", "#FF8C42", "#FFD700"],
      };
      var c = colors[css] || ["#FF5C4D", "#FF8C42", "#FFD700"];
      return `
        <div style="display:flex;gap:6px;">
          ${c.map(function(color) {
            return '<div style="width:32px;height:32px;border-radius:50%;background:' + color + ';box-shadow:0 0 12px ' + color + '40;"></div>';
          }).join("")}
        </div>`;
    }

    // ═══ EFEITO: mostra avatar com efeito ═══
    if (type === "effect") {
      return `
        <div style="position:relative;display:flex;align-items:center;justify-content:center;">
          <div class="frame-container frame-md ${css}" style="width:72px;height:72px;position:relative;">
            <img class="frame-avatar" src="${avatarDemo}" style="width:72px;height:72px;border-radius:50%;object-fit:cover;position:relative;z-index:2;">
            <div class="frame-overlay"></div>
          </div>
        </div>`;
    }

    // ═══ AURA: mostra brilho ao redor ═══
    if (type === "aura") {
      var auraClass = css || "aura-fire";
      return `
        <div style="position:relative;display:flex;align-items:center;justify-content:center;width:80px;height:80px;">
          <div class="aura-container ${auraClass}" style="position:absolute;inset:-10px;border-radius:50%;"></div>
          <img src="${avatarDemo}" style="width:56px;height:56px;border-radius:50%;object-fit:cover;position:relative;z-index:2;">
        </div>`;
    }

    // ═══ PARTÍCULAS: mostra emoji flutuando ═══
    if (type === "particles") {
      var emojis = { "particles-fire": "🔥", "particles-snow": "❄", "particles-stars": "✦", "particles-hearts": "💜", "particles-leaves": "🍃" };
      var emoji = emojis[css] || "✦";
      var particles = "";
      for (var i = 0; i < 6; i++) {
        var left = 15 + (i * 14);
        var delay = i * 0.5;
        particles += '<span class="particle" style="left:' + left + '%;bottom:10px;animation-delay:' + delay + 's;font-size:18px;position:absolute;">' + emoji + '</span>';
      }
      return `
        <div class="particles-container ${css}" style="position:relative;width:100%;height:100%;">
          ${particles}
          <div style="position:absolute;bottom:50%;left:50%;transform:translate(-50%,50%);">
            <img src="${avatarDemo}" style="width:40px;height:40px;border-radius:50%;object-fit:cover;opacity:0.5;">
          </div>
        </div>`;
    }

    // ═══ MASCOTE: mostra emoji animado ═══
    if (type === "pet") {
      return `
        <div style="position:relative;display:flex;align-items:center;justify-content:center;width:80px;height:80px;">
          <img src="${avatarDemo}" style="width:50px;height:50px;border-radius:50%;object-fit:cover;opacity:0.5;">
          <span class="equipped-pet" style="position:absolute;bottom:-2px;right:-2px;font-size:32px;">${item.icon || "🐱"}</span>
        </div>`;
    }

    // ═══ ACESSÓRIO: mostra avatar com acessório ═══
    if (type === "accessory") {
      var cat = (item.category || "").toLowerCase();
      var accessoryPos = "";

      if (cat === "cabeca" || cat === "head") {
        accessoryPos = '<span style="position:absolute;top:-12px;left:50%;transform:translateX(-50%);font-size:26px;z-index:5;">' + (item.icon || "👒") + '</span>';
      } else if (cat === "rosto" || cat === "face") {
        accessoryPos = '<span style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);font-size:28px;z-index:5;">' + (item.icon || "😎") + '</span>';
      } else if (cat === "costas" || cat === "back") {
        accessoryPos = '<span style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);font-size:52px;z-index:0;opacity:0.6;">' + (item.icon || "🦋") + '</span>';
      }

      return `
        <div style="position:relative;display:flex;align-items:center;justify-content:center;width:80px;height:80px;">
          ${cat === "costas" || cat === "back" ? accessoryPos : ""}
          <img src="${avatarDemo}" style="width:56px;height:56px;border-radius:50%;object-fit:cover;position:relative;z-index:2;">
          ${cat !== "costas" && cat !== "back" ? accessoryPos : ""}
        </div>`;
    }

    // ═══ FALLBACK ═══
    return `<i class="ph ph-gift" style="font-size: 48px; color: rgba(255,255,255,0.15);"></i>`;
  },

  // ═══════════════════════════════════════
  //  ITEM DETAIL MODAL
  // ═══════════════════════════════════════

  showItemDetail: function(itemId) {
    var self = this;
    var item = this.items.find(function(i) { return i.id === itemId; });
    if (!item) return;

    var rarity = this.rarityColors[item.rarity] || this.rarityColors.common;
    var owned = this.inventory.some(function(inv) { return inv.item_id === item.id; });
    var vipLocked = item.is_vip && !this.userVip && !this._isAdmin;
    var icon = this.typeIcons[item.type] || this.typeIcons[item.category] || "gift";

    App.openModal(item.name, `
      <div>
        <!-- Image -->
        <div style="width: 100%; height: 200px; border-radius: 16px; overflow: hidden; margin-bottom: 20px; background: ${rarity.bg}; display: flex; align-items: center; justify-content: center;">
          ${item.image_url
            ? `<img src="${item.image_url}" style="width: 100%; height: 100%; object-fit: cover;">`
            : `<i class="ph ph-${icon}" style="font-size: 64px; color: ${rarity.color}40;"></i>`
          }
        </div>

        <!-- Tags -->
        <div style="display: flex; gap: 8px; margin-bottom: 16px; flex-wrap: wrap;">
          <span style="padding: 4px 12px; border-radius: 8px; background: ${rarity.bg}; color: ${rarity.color}; font-size: 11px; font-weight: 800;">${rarity.label}</span>
          <span style="padding: 4px 12px; border-radius: 8px; background: rgba(255,255,255,0.05); color: rgba(255,255,255,0.4); font-size: 11px; font-weight: 700;">${item.type || item.category || ""}</span>
          ${this._isAdmin ? '<span style="padding: 4px 12px; border-radius: 8px; background: rgba(255,92,77,0.12); color: #FF5C4D; font-size: 11px; font-weight: 800;">ADMIN GRÁTIS</span>' : ""}
          ${item.is_vip ? '<span style="padding: 4px 12px; border-radius: 8px; background: rgba(255,184,77,0.12); color: #FFB84D; font-size: 11px; font-weight: 800;">VIP EXCLUSIVO</span>' : ""}
          ${item.is_limited ? '<span style="padding: 4px 12px; border-radius: 8px; background: rgba(255,92,77,0.12); color: #FF5C4D; font-size: 11px; font-weight: 800;">LIMITADO</span>' : ""}
          ${owned ? '<span style="padding: 4px 12px; border-radius: 8px; background: rgba(46,204,113,0.12); color: #2ECC71; font-size: 11px; font-weight: 800;">JÁ POSSUI</span>' : ""}
        </div>

        <!-- Description -->
        <div style="font-size: 14px; color: rgba(255,255,255,0.5); line-height: 1.8; margin-bottom: 24px;">
          ${item.description || "Sem descrição."}
        </div>

        <!-- Action -->
        ${owned ? `
          <button onclick="App.closeModal(); ShopPage.equipItem('${item.id}')" style="
            width: 100%; padding: 16px; border: none; border-radius: 14px;
            background: linear-gradient(135deg, #2ECC71, #27AE60);
            color: #fff; font-size: 16px; font-weight: 800; cursor: pointer;
          ">
            <i class="ph ph-check-circle" style="margin-right: 8px;"></i>Equipar Item
          </button>
        ` : this._isAdmin ? `
          <div style="text-align: center; padding: 16px; background: rgba(255,92,77,0.08); border: 1px solid rgba(255,92,77,0.15); border-radius: 14px; margin-bottom: 12px;">
            <i class="ph ph-shield-check" style="font-size: 24px; color: #FF5C4D;"></i>
            <div style="font-size: 14px; color: #FF5C4D; font-weight: 700; margin-top: 8px;">Grátis para Admin</div>
          </div>
          <button onclick="App.closeModal(); ShopPage.adminGetItem('${item.id}')" style="
            width: 100%; padding: 16px; border: none; border-radius: 14px;
            background: linear-gradient(135deg, #FF5C4D, #E04030);
            color: #fff; font-size: 16px; font-weight: 800; cursor: pointer;
          ">
            <i class="ph ph-plus-circle" style="margin-right: 8px;"></i>Desbloquear Grátis (Admin)
          </button>
        ` : vipLocked ? `
          <div style="text-align: center; padding: 16px; background: rgba(255,184,77,0.08); border: 1px solid rgba(255,184,77,0.15); border-radius: 14px; margin-bottom: 12px;">
            <i class="ph ph-lock" style="font-size: 24px; color: #FFB84D;"></i>
            <div style="font-size: 14px; color: #FFB84D; font-weight: 700; margin-top: 8px;">Exclusivo para membros VIP</div>
          </div>
          <button onclick="App.closeModal(); ShopPage.switchCategory('vip')" style="
            width: 100%; padding: 16px; border: none; border-radius: 14px;
            background: linear-gradient(135deg, #FFB84D, #F59E0B);
            color: #fff; font-size: 16px; font-weight: 800; cursor: pointer;
          ">
            <i class="ph ph-crown" style="margin-right: 8px;"></i>Assinar VIP
          </button>
        ` : `
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; padding: 16px; background: rgba(255,255,255,0.03); border-radius: 14px;">
            <div>
              ${item.original_price && item.original_price > item.price ? `
                <div style="font-size: 13px; color: rgba(255,255,255,0.25); text-decoration: line-through;">${this.formatPrice(item.original_price)}</div>
              ` : ""}
              <div style="font-size: 28px; font-weight: 900; color: #FF5C4D;">${this.formatPrice(item.price)}</div>
            </div>
            ${item.original_price && item.original_price > item.price ? `
              <div style="padding: 6px 14px; border-radius: 10px; background: rgba(255,92,77,0.15); color: #FF5C4D; font-size: 13px; font-weight: 800;">
                -${Math.round((1 - item.price / item.original_price) * 100)}% OFF
              </div>
            ` : ""}
          </div>

          <button onclick="App.closeModal(); ShopPage.startPurchase('${item.id}')" style="
            width: 100%; padding: 16px; border: none; border-radius: 14px;
            background: linear-gradient(135deg, #FF5C4D, #E04030);
            color: #fff; font-size: 16px; font-weight: 800; cursor: pointer;
            display: flex; align-items: center; justify-content: center; gap: 10px;
            box-shadow: 0 8px 25px rgba(255,92,77,0.25);
          ">
            <i class="ph ph-credit-card" style="font-size: 20px;"></i>
            Comprar Agora
          </button>
        `}
      </div>
    `);
  },

  // ═══════════════════════════════════════
  //  ADMIN: PEGAR ITEM GRÁTIS
  // ═══════════════════════════════════════

  adminGetItem: function(itemId) {
    var self = this;
    var user = this.getUser();
    var item = this.items.find(function(i) { return i.id === itemId; });
    if (!item) return;

        _sb.from("user_inventory").insert({
      id: this.uid(),
      user_id: user.id,
      item_id: item.id,
      acquired_from: "admin",
      acquired_at: new Date().toISOString(),
      equipped: false,
      created_at: new Date().toISOString()
    }).then(function(result) {
      if (result.error) {
        App.toast("error", "Erro", result.error.message);
        return;
      }

      // Registra transação zerada
      _sb.from("transactions").insert({
        id: "tx-" + Date.now(),
        user_id: user.id,
        item_id: item.id,
        item_name: item.name,
        amount: 0,
        currency: "BRL",
        payment_method: "admin",
        status: "approved",
        payment_id: "admin-free-" + Date.now(),
        created_at: new Date().toISOString()
      }).then(function(){}).catch(function(){});

      App.toast("success", "Admin!", item.name + " desbloqueado (grátis)");
      self.loadShop();
    });
  },

  // ═══════════════════════════════════════
  //  VIP SECTION
  // ═══════════════════════════════════════

  renderVipSection: function(container) {
    var self = this;
    var isVip = this.userVip;

    container.innerHTML = `
      <div style="max-width: 700px; margin: 0 auto;">

        <!-- VIP Hero -->
        <div style="background: linear-gradient(135deg, rgba(255,184,77,0.15), rgba(255,92,77,0.1)); border: 1px solid rgba(255,184,77,0.2); border-radius: 24px; padding: 40px; text-align: center; margin-bottom: 32px; position: relative; overflow: hidden;">
          <div style="position: absolute; inset: 0; background: radial-gradient(circle at 30% 20%, rgba(255,184,77,0.1) 0%, transparent 60%); pointer-events: none;"></div>

          <div style="width: 80px; height: 80px; border-radius: 24px; background: linear-gradient(135deg, #FFB84D, #F59E0B); display: flex; align-items: center; justify-content: center; margin: 0 auto 20px; position: relative; z-index: 1;">
            <i class="ph ph-crown" style="font-size: 40px; color: #fff;"></i>
          </div>

          <div style="font-size: 32px; font-weight: 900; color: #fff; margin-bottom: 8px; position: relative; z-index: 1;">
            BR-GEEK <span style="color: #FFB84D;">VIP</span>
          </div>
          <div style="font-size: 15px; color: rgba(255,255,255,0.5); line-height: 1.7; max-width: 450px; margin: 0 auto; position: relative; z-index: 1;">
            Desbloqueie todos os benefícios e tenha a melhor experiência geek
          </div>

          ${this._isAdmin ? `
            <div style="margin-top: 20px; padding: 12px 24px; border-radius: 12px; background: rgba(255,92,77,0.15); display: inline-flex; align-items: center; gap: 10px; position: relative; z-index: 1;">
              <i class="ph ph-shield-check" style="font-size: 20px; color: #FF5C4D;"></i>
              <span style="font-size: 14px; font-weight: 700; color: #FF5C4D;">Admin — VIP Automático!</span>
            </div>
          ` : isVip ? `
            <div style="margin-top: 20px; padding: 12px 24px; border-radius: 12px; background: rgba(46,204,113,0.15); display: inline-flex; align-items: center; gap: 10px; position: relative; z-index: 1;">
              <i class="ph ph-check-circle-fill" style="font-size: 20px; color: #2ECC71;"></i>
              <span style="font-size: 14px; font-weight: 700; color: #2ECC71;">VIP Ativo!</span>
            </div>
          ` : ""}
        </div>

        <!-- Benefits -->
        <div style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08); border-radius: 20px; padding: 28px; margin-bottom: 24px;">
          <div style="font-size: 20px; font-weight: 800; color: #fff; margin-bottom: 20px; display: flex; align-items: center; gap: 10px;">
            <i class="ph ph-sparkle" style="color: #FFB84D;"></i>
            Benefícios VIP
          </div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
            ${[
              { icon: "eye-slash",   title: "Sem Anúncios",        desc: "Navegue sem interrupções" },
              { icon: "palette",     title: "Temas Exclusivos",    desc: "Acesso a todos os temas VIP" },
              { icon: "crown",       title: "Badge VIP",           desc: "Badge dourada exclusiva" },
              { icon: "lightning",   title: "XP em Dobro",         desc: "Ganhe 2x mais experiência" },
              { icon: "rocket",      title: "Acesso Antecipado",   desc: "Novidades antes de todos" },
              { icon: "headset",     title: "Suporte Prioritário", desc: "Atendimento VIP exclusivo" },
              { icon: "download",    title: "Download Offline",    desc: "Leia sem internet" },
              { icon: "bookmark",    title: "Favoritos Ilimitados",desc: "Salve o quanto quiser" },
            ].map(function(b) {
              return `
                <div style="display: flex; align-items: flex-start; gap: 12px; padding: 14px; background: rgba(255,184,77,0.05); border: 1px solid rgba(255,184,77,0.08); border-radius: 14px;">
                  <div style="width: 40px; height: 40px; border-radius: 12px; background: rgba(255,184,77,0.12); display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                    <i class="ph ph-${b.icon}" style="font-size: 20px; color: #FFB84D;"></i>
                  </div>
                  <div>
                    <div style="font-size: 14px; font-weight: 700; color: #fff;">${b.title}</div>
                    <div style="font-size: 12px; color: rgba(255,255,255,0.35);">${b.desc}</div>
                  </div>
                </div>
              `;
            }).join("")}
          </div>
        </div>

        ${this._isAdmin ? `
          <!-- Admin: não precisa comprar VIP -->
          <div style="text-align: center; padding: 24px; background: rgba(255,92,77,0.05); border: 1px solid rgba(255,92,77,0.1); border-radius: 16px;">
            <i class="ph ph-shield-check" style="font-size: 32px; color: #FF5C4D;"></i>
            <div style="font-size: 16px; font-weight: 800; color: #FF5C4D; margin-top: 8px;">Você é Admin!</div>
            <div style="font-size: 13px; color: rgba(255,255,255,0.35); margin-top: 4px;">VIP e todos os itens desbloqueados automaticamente.</div>
          </div>
        ` : `
          <!-- Plans -->
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 24px;">

            <!-- Mensal -->
            <div style="background: rgba(255,255,255,0.03); border: 1.5px solid rgba(255,255,255,0.08); border-radius: 20px; padding: 28px; text-align: center; transition: all 0.3s;"
                 onmouseover="this.style.borderColor='rgba(255,184,77,0.3)'" onmouseout="this.style.borderColor='rgba(255,255,255,0.08)'">
              <div style="font-size: 18px; font-weight: 800; color: #fff; margin-bottom: 8px;">Premium Mensal</div>
              <div style="font-size: 40px; font-weight: 900; color: #FFB84D; margin-bottom: 4px;">
                ${typeof Pricing !== "undefined" ? Pricing.format(Pricing.plans.premium.price) : "R$ 8,99"}
              </div>
              <div style="font-size: 13px; color: rgba(255,255,255,0.35); margin-bottom: 24px;">por mês · cancele quando quiser</div>
              <button onclick="ShopPage.startVipPurchase('monthly')" style="
                width: 100%; padding: 14px; border: 2px solid rgba(255,184,77,0.3); border-radius: 14px;
                background: transparent; color: #FFB84D; font-size: 15px; font-weight: 800; cursor: pointer;
                transition: all 0.3s;
              " onmouseover="this.style.background='rgba(255,184,77,0.1)'" onmouseout="this.style.background='transparent'">
                Assinar Mensal
              </button>
            </div>

            <!-- Anual -->
            <div style="background: rgba(255,184,77,0.08); border: 2px solid rgba(255,184,77,0.3); border-radius: 20px; padding: 28px; text-align: center; position: relative;">
              <div style="position: absolute; top: -12px; left: 50%; transform: translateX(-50%); padding: 4px 16px; border-radius: 10px; background: linear-gradient(135deg, #FFB84D, #F59E0B); font-size: 11px; font-weight: 800; color: #fff; letter-spacing: 0.5px;">
                MELHOR VALOR
              </div>
              <div style="font-size: 18px; font-weight: 800; color: #fff; margin-bottom: 8px;">Premium Anual</div>
              <div style="font-size: 40px; font-weight: 900; color: #FFB84D; margin-bottom: 4px;">
                ${typeof Pricing !== "undefined" ? Pricing.format(Pricing.plans.annual.price) : "R$ 149,99"}
              </div>
              <div style="font-size: 13px; color: rgba(255,255,255,0.35); margin-bottom: 6px;">por ano · 2 meses grátis</div>
              <div style="font-size: 12px; color: #2ECC71; font-weight: 700; margin-bottom: 24px;">
                Equivale a ${typeof Pricing !== "undefined" ? Pricing.format(Pricing.plans.annual.price / 12) : "R$ 12,50"}/mês
              </div>
              <button onclick="ShopPage.startVipPurchase('yearly')" style="
                width: 100%; padding: 14px; border: none; border-radius: 14px;
                background: linear-gradient(135deg, #FFB84D, #F59E0B);
                color: #fff; font-size: 15px; font-weight: 800; cursor: pointer;
                box-shadow: 0 8px 25px rgba(255,184,77,0.25);
              ">
                Assinar Anual
              </button>
            </div>
          </div>

          <!-- Payment methods -->
          <div style="text-align: center; padding: 20px;">
            <div style="font-size: 13px; color: rgba(255,255,255,0.25); margin-bottom: 12px;">Formas de pagamento aceitas</div>
            <div style="display: flex; align-items: center; justify-content: center; gap: 16px; flex-wrap: wrap;">
              ${[
                { icon: "qr-code", label: "PIX" },
                { icon: "credit-card", label: "Cartão" },
                { icon: "barcode", label: "Boleto" },
              ].map(function(p) {
                return `
                  <div style="display: flex; align-items: center; gap: 8px; padding: 10px 18px; border-radius: 12px; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.06);">
                    <i class="ph ph-${p.icon}" style="font-size: 20px; color: rgba(255,255,255,0.4);"></i>
                    <span style="font-size: 13px; font-weight: 700; color: rgba(255,255,255,0.5);">${p.label}</span>
                  </div>
                `;
              }).join("")}
            </div>
            <div style="font-size: 11px; color: rgba(255,255,255,0.15); margin-top: 12px;">
              Pagamento processado com segurança pelo Mercado Pago
            </div>
          </div>
        `}
      </div>
    `;
  },

  // ═══════════════════════════════════════
  //  PURCHASE FLOW (usuário normal)
  // ═══════════════════════════════════════

  startPurchase: function(itemId) {
    var self = this;
    var item = this.items.find(function(i) { return i.id === itemId; });
    if (!item) return;

    this._selectedPayment = "pix";

    App.openModal("Finalizar Compra", `
      <div>
        <!-- Item summary -->
        <div style="display: flex; align-items: center; gap: 16px; padding: 16px; background: rgba(255,255,255,0.03); border-radius: 16px; margin-bottom: 20px;">
          <div style="width: 60px; height: 60px; border-radius: 14px; overflow: hidden; background: rgba(255,92,77,0.1); display: flex; align-items: center; justify-content: center;">
            ${item.image_url
              ? `<img src="${item.image_url}" style="width:100%;height:100%;object-fit:cover;">`
              : `<i class="ph ph-gift" style="font-size: 24px; color: #FF5C4D;"></i>`
            }
          </div>
          <div style="flex: 1;">
            <div style="font-size: 16px; font-weight: 800; color: #fff;">${item.name}</div>
            <div style="font-size: 13px; color: rgba(255,255,255,0.35);">${item.description || ""}</div>
          </div>
          <div style="font-size: 22px; font-weight: 900; color: #FF5C4D;">${this.formatPrice(item.price)}</div>
        </div>

        <!-- Payment methods -->
        <div style="font-size: 12px; font-weight: 700; color: rgba(255,255,255,0.5); margin-bottom: 12px; letter-spacing: 0.5px;">FORMA DE PAGAMENTO</div>
        <div style="display: flex; flex-direction: column; gap: 10px; margin-bottom: 24px;">
          ${[
            { id: "pix", icon: "qr-code", title: "PIX", desc: "Aprovação instantânea", color: "#2ECC71" },
            { id: "credit_card", icon: "credit-card", title: "Cartão de Crédito", desc: "Visa, Mastercard, Elo...", color: "#3B82F6" },
            { id: "boleto", icon: "barcode", title: "Boleto Bancário", desc: "Aprovação em até 2 dias úteis", color: "#F59E0B" },
          ].map(function(m, i) {
            return `
              <label onclick="
                ShopPage._selectedPayment = '${m.id}';
                document.querySelectorAll('[id^=pay-method-]').forEach(function(el) { el.style.borderColor = 'rgba(255,255,255,0.08)'; el.style.background = 'transparent'; });
                this.style.borderColor = '${m.color}'; this.style.background = '${m.color}10';
              " id="pay-method-${m.id}" style="
                display: flex; align-items: center; gap: 14px; padding: 16px;
                border: 2px solid ${i === 0 ? m.color : "rgba(255,255,255,0.08)"};
                background: ${i === 0 ? m.color + "10" : "transparent"};
                border-radius: 14px; cursor: pointer; transition: all 0.2s;
              ">
                <div style="width: 44px; height: 44px; border-radius: 12px; background: ${m.color}15; display: flex; align-items: center; justify-content: center;">
                  <i class="ph ph-${m.icon}" style="font-size: 22px; color: ${m.color};"></i>
                </div>
                <div style="flex: 1;">
                  <div style="font-size: 15px; font-weight: 700; color: #fff;">${m.title}</div>
                  <div style="font-size: 12px; color: rgba(255,255,255,0.35);">${m.desc}</div>
                </div>
              </label>
            `;
          }).join("")}
        </div>

        <!-- Total -->
        <div style="display: flex; align-items: center; justify-content: space-between; padding: 16px; background: rgba(255,255,255,0.03); border-radius: 14px; margin-bottom: 20px;">
          <div style="font-size: 16px; font-weight: 700; color: rgba(255,255,255,0.6);">Total</div>
          <div style="font-size: 28px; font-weight: 900; color: #FF5C4D;">${this.formatPrice(item.price)}</div>
        </div>

        <button onclick="ShopPage.confirmPurchase('${item.id}')" style="
          width: 100%; padding: 18px; border: none; border-radius: 16px;
          background: linear-gradient(135deg, #2ECC71, #27AE60);
          color: #fff; font-size: 17px; font-weight: 900; cursor: pointer;
          display: flex; align-items: center; justify-content: center; gap: 10px;
          box-shadow: 0 8px 30px rgba(46,204,113,0.25);
        ">
          <i class="ph ph-lock-key" style="font-size: 22px;"></i>
          Confirmar Pagamento
        </button>
        <div style="text-align: center; margin-top: 12px; font-size: 11px; color: rgba(255,255,255,0.2);">
          <i class="ph ph-shield-check" style="margin-right: 4px;"></i>
          Pagamento 100% seguro · Processado pelo Mercado Pago
        </div>
      </div>
    `);
  },

  confirmPurchase: function(itemId) {
    var self = this;
    var user = this.getUser();
    var item = this.items.find(function(i) { return i.id === itemId; });
    if (!item) return;

    // Admin = grátis
    if (this._isAdmin) {
      this.adminGetItem(itemId);
      App.closeModal();
      return;
    }

    var paymentMethod = this._selectedPayment || "pix";
    App.toast("info", "Processando...", "Redirecionando para o pagamento");
    var transactionId = this.uid();

    _sb.from("transactions").insert({
      id: transactionId,
      user_id: user.id,
      item_id: item.id,
      item_name: item.name,
      amount: item.price,
      currency: "BRL",
      payment_method: paymentMethod,
      status: "pending",
      created_at: new Date().toISOString()
    }).then(function() {
      if (typeof Payment !== "undefined") {
        Payment.process({
          type: "item", transactionId: transactionId, itemId: item.id,
          itemName: item.name, amount: item.price,
          paymentMethod: paymentMethod, userId: user.id
        });
      } else {
        self.demoPurchase(item, transactionId);
      }
    });
  },

  demoPurchase: function(item, transactionId) {
    var self = this;
    App.openModal("Pagamento Demo", `
      <div style="text-align: center; padding: 20px;">
        <div style="width: 80px; height: 80px; border-radius: 24px; background: rgba(46,204,113,0.12); display: flex; align-items: center; justify-content: center; margin: 0 auto 20px;">
          <i class="ph ph-check-circle" style="font-size: 40px; color: #2ECC71;"></i>
        </div>
        <div style="font-size: 22px; font-weight: 900; color: #fff; margin-bottom: 8px;">Modo Demonstração</div>
        <div style="font-size: 14px; color: rgba(255,255,255,0.4); line-height: 1.7; margin-bottom: 24px;">
          O pagamento real será processado pelo Mercado Pago.<br>
          Em modo demo, o item será adicionado automaticamente.
        </div>
        <button onclick="ShopPage.completePurchase('${item.id}', '${transactionId}')" style="
          width: 100%; padding: 16px; border: none; border-radius: 14px;
          background: linear-gradient(135deg, #2ECC71, #27AE60);
          color: #fff; font-size: 16px; font-weight: 800; cursor: pointer;
        ">
          <i class="ph ph-check" style="margin-right: 8px;"></i>Simular Pagamento
        </button>
      </div>
    `);
  },

  completePurchase: function(itemId, transactionId) {
    var self = this;
    var user = this.getUser();
    var item = this.items.find(function(i) { return i.id === itemId; });
    if (!item) return;

    _sb.from("transactions").update({ status: "approved", payment_id: "demo-" + Date.now() }).eq("id", transactionId).then(function() {
           _sb.from("user_inventory").insert({
        id: self.uid(),
        user_id: user.id,
        item_id: item.id,
        acquired_from: "shop",
        acquired_at: new Date().toISOString(),
        equipped: false,
        created_at: new Date().toISOString()
      }).then(function(result) {
        if (result.error) {
          App.toast("error", "Erro", result.error.message);
          return;
        }
        App.closeModal();
        App.toast("success", "Compra realizada!", item.name + " adicionado à sua carteira");
        self.loadShop();
      });
    });
  },

  // ═══════════════════════════════════════
  //  VIP PURCHASE
  // ═══════════════════════════════════════

  startVipPurchase: function(plan) {
    var self = this;

    // Admin já é VIP
    if (this._isAdmin) {
      App.toast("info", "Admin!", "Você já é VIP automaticamente!");
      return;
    }

    var monthlyPrice = (typeof Pricing !== "undefined") ? Math.round(Pricing.plans.premium.price * 100) : 899;
    var yearlyPrice  = (typeof Pricing !== "undefined") ? Math.round(Pricing.plans.annual.price * 100)  : 14999;
    var prices = { monthly: monthlyPrice, yearly: yearlyPrice };
    var labels = { monthly: "Premium Mensal", yearly: "Premium Anual" };
    var price = prices[plan] || monthlyPrice;

    this._selectedPayment = "pix";

    App.openModal("Assinar VIP — " + labels[plan], `
      <div>
        <div style="padding: 20px; background: rgba(255,184,77,0.08); border: 1px solid rgba(255,184,77,0.15); border-radius: 16px; margin-bottom: 20px; text-align: center;">
          <div style="display: flex; align-items: center; justify-content: center; gap: 10px; margin-bottom: 12px;">
            <i class="ph ph-crown" style="font-size: 28px; color: #FFB84D;"></i>
            <div style="font-size: 20px; font-weight: 900; color: #fff;">VIP ${labels[plan]}</div>
          </div>
          <div style="font-size: 36px; font-weight: 900; color: #FFB84D; margin-bottom: 4px;">${this.formatPrice(price)}</div>
          <div style="font-size: 13px; color: rgba(255,255,255,0.35);">
            ${plan === "monthly" ? "Cobrança mensal · cancele quando quiser" : "Cobrança anual · 2 meses grátis"}
          </div>
        </div>

        <div style="font-size: 12px; font-weight: 700; color: rgba(255,255,255,0.5); margin-bottom: 12px; letter-spacing: 0.5px;">FORMA DE PAGAMENTO</div>
        <div style="display: flex; flex-direction: column; gap: 10px; margin-bottom: 24px;">
          ${[
            { id: "pix", icon: "qr-code", title: "PIX", desc: "Aprovação instantânea", color: "#2ECC71" },
            { id: "credit_card", icon: "credit-card", title: "Cartão de Crédito", desc: "Visa, Mastercard, Elo...", color: "#3B82F6" },
            { id: "boleto", icon: "barcode", title: "Boleto Bancário", desc: "Aprovação em até 2 dias úteis", color: "#F59E0B" },
          ].map(function(m, i) {
            return `
              <label onclick="
                ShopPage._selectedPayment = '${m.id}';
                document.querySelectorAll('[id^=vip-pay-]').forEach(function(el) { el.style.borderColor = 'rgba(255,255,255,0.08)'; el.style.background = 'transparent'; });
                this.style.borderColor = '${m.color}'; this.style.background = '${m.color}10';
              " id="vip-pay-${m.id}" style="
                display: flex; align-items: center; gap: 14px; padding: 16px;
                border: 2px solid ${i === 0 ? m.color : "rgba(255,255,255,0.08)"};
                background: ${i === 0 ? m.color + "10" : "transparent"};
                border-radius: 14px; cursor: pointer; transition: all 0.2s;
              ">
                <div style="width: 44px; height: 44px; border-radius: 12px; background: ${m.color}15; display: flex; align-items: center; justify-content: center;">
                  <i class="ph ph-${m.icon}" style="font-size: 22px; color: ${m.color};"></i>
                </div>
                <div style="flex: 1;">
                  <div style="font-size: 15px; font-weight: 700; color: #fff;">${m.title}</div>
                  <div style="font-size: 12px; color: rgba(255,255,255,0.35);">${m.desc}</div>
                </div>
              </label>
            `;
          }).join("")}
        </div>

        <button onclick="ShopPage.confirmVipPurchase('${plan}', ${price})" style="
          width: 100%; padding: 18px; border: none; border-radius: 16px;
          background: linear-gradient(135deg, #FFB84D, #F59E0B);
          color: #fff; font-size: 17px; font-weight: 900; cursor: pointer;
          display: flex; align-items: center; justify-content: center; gap: 10px;
          box-shadow: 0 8px 30px rgba(255,184,77,0.25);
        ">
          <i class="ph ph-crown" style="font-size: 22px;"></i>
          Assinar VIP Agora
        </button>
        <div style="text-align: center; margin-top: 12px; font-size: 11px; color: rgba(255,255,255,0.2);">
          <i class="ph ph-shield-check" style="margin-right: 4px;"></i>
          Pagamento seguro pelo Mercado Pago · Cancele quando quiser
        </div>
      </div>
    `);
  },

  confirmVipPurchase: function(plan, price) {
    var self = this;
    var user = this.getUser();
    var paymentMethod = this._selectedPayment || "pix";

    App.toast("info", "Processando...", "Ativando seu VIP");
    var transactionId = this.uid();

    _sb.from("transactions").insert({
      id: transactionId,
      user_id: user.id,
      item_id: "vip-" + plan,
      item_name: "VIP " + plan,
      amount: price,
      currency: "BRL",
      payment_method: paymentMethod,
      status: "pending",
      created_at: new Date().toISOString()
    }).then(function() {
      if (typeof Payment !== "undefined") {
        Payment.process({
          type: "vip", plan: plan, transactionId: transactionId,
          amount: price, paymentMethod: paymentMethod, userId: user.id
        });
      } else {
        self.demoVipPurchase(plan, price, transactionId);
      }
    });
  },

  demoVipPurchase: function(plan, price, transactionId) {
    App.openModal("Pagamento Demo", `
      <div style="text-align: center; padding: 20px;">
        <div style="width: 80px; height: 80px; border-radius: 24px; background: rgba(255,184,77,0.12); display: flex; align-items: center; justify-content: center; margin: 0 auto 20px;">
          <i class="ph ph-crown" style="font-size: 40px; color: #FFB84D;"></i>
        </div>
        <div style="font-size: 22px; font-weight: 900; color: #fff; margin-bottom: 8px;">Modo Demonstração</div>
        <div style="font-size: 14px; color: rgba(255,255,255,0.4); line-height: 1.7; margin-bottom: 24px;">Em modo demo, o VIP será ativado automaticamente.</div>
        <button onclick="ShopPage.completeVipPurchase('${plan}', ${price}, '${transactionId}')" style="
          width: 100%; padding: 16px; border: none; border-radius: 14px;
          background: linear-gradient(135deg, #FFB84D, #F59E0B);
          color: #fff; font-size: 16px; font-weight: 800; cursor: pointer;
        ">
          <i class="ph ph-check" style="margin-right: 8px;"></i>Simular Pagamento
        </button>
      </div>
    `);
  },

  completeVipPurchase: function(plan, price, transactionId) {
    var self = this;
    var user = this.getUser();

    var expiresAt = new Date();
    if (plan === "monthly") expiresAt.setMonth(expiresAt.getMonth() + 1);
    else expiresAt.setFullYear(expiresAt.getFullYear() + 1);

    _sb.from("transactions").update({ status: "approved", payment_id: "demo-" + Date.now() }).eq("id", transactionId).then(function() {
      _sb.from("vip_subscriptions").insert({
        id: self.uid(),
        user_id: user.id,
        plan: plan,
        price: price,
        payment_id: "demo-" + Date.now(),
        status: "active",
        started_at: new Date().toISOString(),
        expires_at: expiresAt.toISOString(),
        auto_renew: false
      }).then(function() {
        _sb.from("profiles").update({ is_premium: true }).eq("id", user.id).then(function() {
          localStorage.setItem("brgeek_is_vip", "true");
          localStorage.setItem("brgeek_vip_expires", expiresAt.toISOString());
          App.closeModal();
          App.toast("success", "VIP Ativado!", "Bem-vindo ao BR-GEEK VIP!");
          self.userVip = true;
          self.render();
        });
      });
    });
  },

  // ═══════════════════════════════════════
  //  EQUIP ITEM
  // ═══════════════════════════════════════

  equipItem: function(itemId) {
    var self = this;
    var user = this.getUser();
    var item = this.items.find(function(i) { return i.id === itemId; });
    if (!item) return;

    var category = (item.type || item.category || "effect").toLowerCase().replace(/[^a-z]/g, "");
    var colunasValidas = ["pet", "accessory", "effect", "frame", "theme", "badge", "title", "cursor", "sticker"];
    if (colunasValidas.indexOf(category) === -1) category = "effect";
    var coluna = category + "_id";

    _sb.from("user_equipped").select("*").eq("user_id", user.id).maybeSingle().then(function(result) {
      var update = { user_id: user.id, updated_at: new Date().toISOString() };
      update[coluna] = item.id;

      if (result.data) {
        _sb.from("user_equipped").update(update).eq("user_id", user.id).then(function(resp) {
          if (resp.error) {
            App.toast("error", "Erro", "Não foi possível equipar");
          } else {
            App.toast("success", "Equipado!", item.name + " foi equipado");
          }
        });
      } else {
        update.id = self.uid();
        _sb.from("user_equipped").insert(update).then(function(resp) {
          if (resp.error) {
            App.toast("error", "Erro", "Não foi possível equipar");
          } else {
            App.toast("success", "Equipado!", item.name + " foi equipado");
          }
        });
      }
    });
  },

  init: function() {
    this.loadShop();
  },
};