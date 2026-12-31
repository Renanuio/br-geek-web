// ═══════════════════════════════════════════════════════════════
//  BR-GEEK — FRAMES PAGE (completo)
//  Galeria de molduras animadas + equipar + preview
// ═══════════════════════════════════════════════════════════════

const FramesPage = {

  frames: [],
  userFrames: [],
  equippedFrame: "",
  selectedRarity: "all",

  uid: function() {
    return "uf-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8);
  },

  getUserId: function() {
    return (typeof Api !== "undefined" && Api.getUserId)
      ? Api.getUserId()
      : (localStorage.getItem("brgeek_user_id") || "");
  },

  render: function() {
    var self = this;

    App.renderInMain(`
      <div style="max-width: 1100px; margin: 0 auto;">

        <!-- HEADER -->
        <div style="text-align: center; margin-bottom: 36px; animation: ffFadeUp 0.4s ease both;">
          <div style="display: inline-flex; align-items: center; gap: 8px; padding: 6px 16px; border-radius: 99px; background: rgba(168,85,247,0.1); border: 1px solid rgba(168,85,247,0.15); margin-bottom: 12px;">
            <i class="ph ph-sparkle" style="font-size: 14px; color: #A855F7;"></i>
            <span style="font-size: 11px; font-weight: 700; color: #A855F7; letter-spacing: 0.5px;">MOLDURAS ANIMADAS</span>
          </div>
          <h1 style="font-size: 32px; font-weight: 900; color: #F4EDE0; margin: 0;">Molduras do Avatar</h1>
                   <p style="color: rgba(244,237,224,0.3); font-size: 15px; margin: 10px auto 0; max-width: 500px; line-height: 1.6;">
            Suas molduras compradas aparecem aqui.<br>Visite a <a href="#/shop" style="color: #FF5C4D; text-decoration: none;">loja</a> para comprar novas!
          </p>
        </div>

        <!-- PREVIEW GRANDE -->
        <div id="ff-preview-section" style="text-align: center; margin-bottom: 40px; animation: ffFadeUp 0.5s ease 0.1s both;">
          <div id="ff-preview-container" class="frame-container frame-xl ${this.equippedFrame}" style="margin: 0 auto;">
            <img class="frame-avatar"
              src="${localStorage.getItem("brgeek_user_avatar") || "https://api.dicebear.com/9.x/adventurer/svg?seed=geek"}"
              style="width: 170px; height: 170px; border-radius: 50%; object-fit: cover;">
            <div class="frame-overlay"></div>
          </div>
          <div id="ff-preview-label" style="margin-top: 16px; font-size: 13px; color: rgba(255,255,255,0.25);">
            Seu avatar com a moldura equipada
          </div>
        </div>

        <!-- FILTROS -->
        <div style="display: flex; gap: 8px; margin-bottom: 28px; justify-content: center; flex-wrap: wrap; animation: ffFadeUp 0.5s ease 0.15s both;">
          ${[
            { id: "all",       label: "Todas",      color: "#FF5C4D" },
            { id: "common",    label: "Comuns",     color: "#8B95A5" },
            { id: "rare",      label: "Raras",      color: "#3B82F6" },
            { id: "epic",      label: "Épicas",     color: "#A855F7" },
            { id: "legendary", label: "Lendárias",  color: "#FFB84D" },
          ].map(function(f, i) {
            return `
              <button class="ff-tab" data-ff-rarity="${f.id}"
                onclick="FramesPage.filterByRarity('${f.id}')"
                style="padding: 10px 22px; border: 1px solid ${i === 0 ? f.color + "30" : "rgba(255,255,255,0.06)"}; border-radius: 12px; background: ${i === 0 ? f.color + "10" : "transparent"}; color: ${i === 0 ? f.color : "rgba(255,255,255,0.35)"}; font-family: var(--font-display); font-size: 12px; font-weight: 700;">
                ${f.label}
              </button>
            `;
          }).join("")}
        </div>

        <!-- GRID -->
        <div id="ff-frames-grid" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 18px;">
          <div style="grid-column: 1/-1; text-align: center; padding: 40px; color: rgba(255,255,255,0.15);">
            <div style="width: 28px; height: 28px; border: 3px solid rgba(255,255,255,0.06); border-top-color: #A855F7; border-radius: 50%; margin: 0 auto 12px; animation: spin 0.8s linear infinite;"></div>
            Carregando molduras...
          </div>
        </div>

        <!-- COMO USAR -->
        <div style="margin-top: 48px; padding: 24px; background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.05); border-radius: 20px; animation: ffFadeUp 0.5s ease 0.5s both;">
          <h3 style="font-size: 16px; font-weight: 800; color: #F4EDE0; margin: 0 0 12px; display: flex; align-items: center; gap: 8px;">
            <i class="ph ph-question" style="color: #A855F7;"></i>
            Como funciona?
          </h3>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 16px;">
            ${[
              { icon: "cursor-click",    text: "Clique em qualquer moldura pra equipar",       color: "#FF5C4D" },
              { icon: "eye",             text: "Veja o preview em tempo real",                  color: "#3B82F6" },
              { icon: "infinity",        text: "Todas são grátis e ilimitadas",                 color: "#2ECC71" },
              { icon: "device-mobile",   text: "Funciona em qualquer dispositivo",             color: "#FFB84D" },
            ].map(function(item) {
              return `
                <div style="display: flex; align-items: center; gap: 10px;">
                  <div style="width: 36px; height: 36px; border-radius: 10px; background: ${item.color}12; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
                    <i class="ph ph-${item.icon}" style="font-size: 16px; color: ${item.color};"></i>
                  </div>
                  <div style="font-size: 12px; color: rgba(255,255,255,0.35); line-height: 1.5;">${item.text}</div>
                </div>
              `;
            }).join("")}
          </div>
        </div>

        <div style="height: 40px;"></div>
      </div>
    `);

    setTimeout(function() { self.loadFrames(); }, 200);
  },

     loadFrames: function() {
    var self = this;
    var userId = this.getUserId();

    if (!userId) {
      this.frames = [];
      this.renderEmptyGallery();
      return;
    }

    // 1. Busca itens comprados do usuário
    _sb.from("user_inventory").select("*").eq("user_id", userId)
      .then(function(invResult) {
        var inventory = invResult.data || [];
        var ownedIds = inventory.map(function(item) { return item.item_id; });

        if (ownedIds.length === 0) {
          self.frames = [];
          self.renderEmptyGallery();
          return;
        }

        // 2. Busca as molduras da loja
        _sb.from("shop_items").select("*").eq("type", "frame").eq("active", true)
          .then(function(shopResult) {
            var shopFrames = shopResult.data || [];

            // 3. Filtra só as que o usuário comprou
            var myFrames = shopFrames.filter(function(item) {
              return ownedIds.indexOf(item.id) !== -1;
            });

            self.frames = myFrames.map(function(item, i) {
              return {
                id: item.id,
                name: item.name,
                description: item.description || "",
                rarity: item.rarity || "common",
                css_class: item.css_class || item.id,
                sort_order: i,
                from_shop: true,
                icon: item.icon || "🖼️",
                animated: item.animated || false
              };
            });

            // 4. Busca moldura equipada
            _sb.from("user_equipped").select("frame_id").eq("user_id", userId).maybeSingle()
              .then(function(eqResult) {
                if (eqResult.data && eqResult.data.frame_id) {
                  var equipped = self.frames.find(function(f) {
                    return f.id === eqResult.data.frame_id;
                  });
                  if (equipped) {
                    self.equippedFrame = equipped.css_class;
                  } else {
                    // Busca o css_class direto do shop_items
                    _sb.from("shop_items").select("css_class").eq("id", eqResult.data.frame_id).maybeSingle()
                      .then(function(r) {
                        if (r.data && r.data.css_class) {
                          self.equippedFrame = r.data.css_class;
                        }
                        self.renderGrid(self.frames);
                      });
                    return;
                  }
                }
                self.renderGrid(self.frames);
              }).catch(function() {
                self.renderGrid(self.frames);
              });

          }).catch(function() {
            self.frames = [];
            self.renderEmptyGallery();
          });

      }).catch(function() {
        self.frames = [];
        self.renderEmptyGallery();
      });
  },

  renderEmptyGallery: function() {
    var container = document.getElementById("ff-frames-grid");
    if (!container) return;

    container.innerHTML = `
      <div style="grid-column: 1/-1; text-align: center; padding: 60px 20px;">
        <div style="font-size: 64px; margin-bottom: 16px;">🖼️</div>
        <h2 style="font-size: 22px; font-weight: 900; color: #F4EDE0; margin-bottom: 8px;">
          Nenhuma moldura ainda
        </h2>
        <p style="color: rgba(244,237,224,0.3); font-size: 14px; margin-bottom: 24px; max-width: 400px; margin-left: auto; margin-right: auto; line-height: 1.6;">
          Visite a loja para comprar molduras incríveis e personalizar seu avatar!
        </p>
        <a href="#/shop" style="display: inline-flex; align-items: center; gap: 8px; padding: 14px 28px; border-radius: 14px; background: linear-gradient(135deg, #FF5C4D, #E04030); color: #fff; font-weight: 800; font-size: 14px; text-decoration: none; box-shadow: 0 8px 24px rgba(255,92,77,0.3); transition: all 0.2s;">
          <i class="ph ph-shopping-cart" style="font-size: 18px;"></i>
          Ir para a Loja
        </a>
      </div>
    `;
  },

  _defaults: function() {
    return [
      { id: "frame-none",        name: "Sem Moldura",     description: "Avatar natural",               rarity: "common",    css_class: "",                  sort_order: 0 },
      { id: "frame-fire",        name: "Chamas",           description: "Chamas ardentes girando",      rarity: "rare",      css_class: "frame-fire",        sort_order: 1 },
      { id: "frame-ice",         name: "Gelo Eterno",      description: "Fragmentos de gelo",           rarity: "rare",      css_class: "frame-ice",         sort_order: 2 },
      { id: "frame-galaxy",      name: "Galáxia",          description: "Estrelas e nebulosas",         rarity: "epic",      css_class: "frame-galaxy",      sort_order: 3 },
      { id: "frame-sakura",      name: "Sakura",           description: "Pétalas de cerejeira",         rarity: "rare",      css_class: "frame-sakura",      sort_order: 4 },
      { id: "frame-neon",        name: "Neon Cyber",       description: "Glow neon futurista",          rarity: "epic",      css_class: "frame-neon",        sort_order: 5 },
      { id: "frame-gold",        name: "Dourado Real",     description: "Elegância dourada",            rarity: "epic",      css_class: "frame-gold",        sort_order: 6 },
      { id: "frame-aurora",      name: "Aurora Boreal",    description: "Luzes do norte",               rarity: "legendary", css_class: "frame-aurora",      sort_order: 7 },
      { id: "frame-dragon",      name: "Dragão",           description: "Energia dracônica",            rarity: "legendary", css_class: "frame-dragon",      sort_order: 8 },
      { id: "frame-rainbow",     name: "Arco-íris",        description: "Cores vibrantes",              rarity: "epic",      css_class: "frame-rainbow",     sort_order: 9 },
      { id: "frame-dark",        name: "Sombra",           description: "Escuridão misteriosa",         rarity: "rare",      css_class: "frame-dark",        sort_order: 10 },
      { id: "frame-lightning",   name: "Raio",             description: "Eletricidade pura",            rarity: "epic",      css_class: "frame-lightning",   sort_order: 11 },
      { id: "frame-sakura-pink", name: "Sakura Rosa",      description: "Pétalas rosas suaves",         rarity: "common",    css_class: "frame-sakura-pink", sort_order: 12 },
      { id: "frame-ocean",       name: "Oceano Profundo",  description: "Ondas e bolhas",               rarity: "rare",      css_class: "frame-ocean",       sort_order: 13 },
      { id: "frame-cosmic",      name: "Cósmico",          description: "Buraco negro e estrelas",      rarity: "legendary", css_class: "frame-cosmic",      sort_order: 14 },
      { id: "frame-ember",       name: "Brasas",           description: "Brasas flutuantes",            rarity: "common",    css_class: "frame-ember",       sort_order: 15 },
      { id: "frame-snow",        name: "Neve Cristalina",  description: "Flocos de neve",               rarity: "common",    css_class: "frame-snow",        sort_order: 16 },
      { id: "frame-toxic",       name: "Tóxico",           description: "Glow radioativo verde",        rarity: "rare",      css_class: "frame-toxic",       sort_order: 17 },
    ];
  },

  _unlockAll: function(userId) {
    var inserts = this.frames.map(function(f) {
      return {
        id: "uf-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8),
        user_id: userId,
        frame_id: f.id,
        is_equipped: f.id === "frame-none"
      };
    });

    _sb.from("user_frames").insert(inserts).then(function() {
      console.log("[FRAMES] Todas desbloqueadas!");
    }).catch(function(e) {
      console.warn("[FRAMES] Unlock erro (ok se já existem):", e);
    });
  },

  renderGrid: function(frames) {
    var container = document.getElementById("ff-frames-grid");
    if (!container) return;

    var avatarUrl = localStorage.getItem("brgeek_user_avatar") || "https://api.dicebear.com/9.x/adventurer/svg?seed=geek";

    var rarityLabels = { common: "Comum", rare: "Rara", epic: "Épica", legendary: "Lendária" };
    var rarityIcons  = { common: "circle", rare: "diamond", epic: "star", legendary: "crown" };
    var rarityColors = { common: "#8B95A5", rare: "#3B82F6", epic: "#A855F7", legendary: "#FFB84D" };

    if (frames.length === 0) {
      container.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:40px;color:rgba(255,255,255,0.15);">Nenhuma moldura</div>';
      return;
    }

    container.innerHTML = frames.map(function(frame, i) {
      var isEquipped = FramesPage.equippedFrame === frame.css_class;
      var r = frame.rarity || "common";
      var rc = rarityColors[r] || "#8B95A5";

      return `
        <div class="ff-card ${isEquipped ? "equipped" : ""}"
          onclick="FramesPage.equipFrame('${frame.id}', '${frame.css_class}')"
          style="background: rgba(255,255,255,0.02); border: 1px solid ${isEquipped ? "rgba(255,92,77,0.4)" : "rgba(255,255,255,0.06)"}; border-radius: 22px; padding: 28px 20px; text-align: center; animation: ffFadeUp 0.4s ease ${i * 0.04}s both;">

                    <!-- Raridade + Loja badge -->
          <div style="display: flex; align-items: center; justify-content: center; gap: 6px; margin-bottom: 18px; flex-wrap: wrap;">
            <div style="display: inline-flex; align-items: center; gap: 5px; padding: 5px 14px; border-radius: 10px; background: ${rc}12; border: 1px solid ${rc}25;">
              <i class="ph ph-${rarityIcons[r]}" style="font-size: 11px; color: ${rc};"></i>
              <span style="font-size: 9px; font-weight: 800; color: ${rc}; text-transform: uppercase; letter-spacing: 0.5px;">${rarityLabels[r]}</span>
            </div>
            ${frame.from_shop ? `
              <div style="display: inline-flex; align-items: center; gap: 4px; padding: 5px 10px; border-radius: 10px; background: rgba(255,184,77,0.12); border: 1px solid rgba(255,184,77,0.2);">
                <i class="ph ph-shopping-bag" style="font-size: 10px; color: #FFB84D;"></i>
                <span style="font-size: 9px; font-weight: 800; color: #FFB84D;">LOJA</span>
              </div>
            ` : ""}
          </div>

          <!-- Avatar com moldura -->
          <div class="frame-container ${frame.css_class}" style="width: 90px; height: 90px; margin: 0 auto 16px; position: relative; display: inline-flex; align-items: center; justify-content: center;">
            <img class="frame-avatar"
              src="${avatarUrl}"
              style="width: 90px; height: 90px; border-radius: 50%; object-fit: cover; position: relative; z-index: 2;">
            <div class="frame-overlay"></div>
          </div>

          <!-- Nome + desc -->
          <div style="font-size: 15px; font-weight: 800; color: #F4EDE0; margin-bottom: 4px;">${frame.name}</div>
          <div style="font-size: 11px; color: rgba(255,255,255,0.25); margin-bottom: 16px;">${frame.description || ""}</div>

          <!-- Botão -->
          <div style="padding: 11px 20px; border-radius: 12px; ${isEquipped
            ? "background: rgba(255,92,77,0.12); color: #FF5C4D; border: 1px solid rgba(255,92,77,0.2);"
            : "background: rgba(255,255,255,0.04); color: rgba(255,255,255,0.4); border: 1px solid rgba(255,255,255,0.06);"
          } font-size: 12px; font-weight: 700; display: flex; align-items: center; justify-content: center; gap: 6px;">
            <i class="ph ph-${isEquipped ? "check-circle" : "plus-circle"}" style="font-size: 15px;"></i>
            ${isEquipped ? "Equipada" : "Equipar Grátis"}
          </div>
        </div>
      `;
    }).join("");
  },

  filterByRarity: function(rarity) {
    this.selectedRarity = rarity;

    var colors = { all: "#FF5C4D", common: "#8B95A5", rare: "#3B82F6", epic: "#A855F7", legendary: "#FFB84D" };

    document.querySelectorAll(".ff-tab").forEach(function(btn) {
      var r = btn.getAttribute("data-ff-rarity");
      var isActive = r === rarity;
      var c = colors[r] || "#FF5C4D";
      btn.style.borderColor = isActive ? c + "30" : "rgba(255,255,255,0.06)";
      btn.style.background = isActive ? c + "10" : "transparent";
      btn.style.color = isActive ? c : "rgba(255,255,255,0.35)";
    });

    var filtered = rarity === "all"
      ? this.frames
      : this.frames.filter(function(f) { return f.rarity === rarity; });

    this.renderGrid(filtered);
  },

   equipFrame: function(frameId, cssClass) {
    var self = this;
    var userId = this.getUserId();

    if (!userId) {
      App.toast("error", "Erro", "Faça login primeiro");
      return;
    }

    var frame = this.frames.find(function(f) { return f.id === frameId; });

    if (frame && frame.from_shop) {
      // ═══ Moldura da loja — salva em user_equipped ═══
      _sb.from("user_equipped").select("*").eq("user_id", userId).maybeSingle()
        .then(function(result) {
          var update = { user_id: userId, frame_id: frameId, updated_at: new Date().toISOString() };
          if (result.data) {
            _sb.from("user_equipped").update(update).eq("user_id", userId).then(function() {
              self._onEquipped(frameId, cssClass);
            });
          } else {
            update.id = "eq-" + Date.now();
            _sb.from("user_equipped").insert(update).then(function() {
              self._onEquipped(frameId, cssClass);
            });
          }
        });
    } else {
      // ═══ Moldura grátis — salva em user_frames ═══
      _sb.from("user_frames").update({ is_equipped: false })
        .eq("user_id", userId)
        .then(function() {
          _sb.from("user_frames").update({ is_equipped: true, equipped_at: new Date().toISOString() })
            .eq("user_id", userId).eq("frame_id", frameId)
            .then(function() {
              self._onEquipped(frameId, cssClass);
            })
            .catch(function() {
              _sb.from("user_frames").insert({
                id: self.uid(),
                user_id: userId,
                frame_id: frameId,
                is_equipped: true
              }).then(function() {
                self._onEquipped(frameId, cssClass);
              });
            });
        });
    }
  },

  _onEquipped: function(frameId, cssClass) {
    // Atualiza perfil
    _sb.from("profiles").update({ equipped_frame: cssClass })
      .eq("id", this.getUserId())
      .then(function(){}).catch(function(){});

    // Salva local
    localStorage.setItem("brgeek_equipped_frame", cssClass);
    this.equippedFrame = cssClass;

    // Atualiza preview grande
    var preview = document.getElementById("ff-preview-container");
    if (preview) {
      preview.className = "frame-container frame-xl " + cssClass;
    }

    // Atualiza label
    var frameName = (this.frames.find(function(f) { return f.id === frameId; }) || {}).name || "";
    var label = document.getElementById("ff-preview-label");
    if (label) {
      label.innerHTML = 'Moldura <strong style="color: #FF5C4D;">' + frameName + '</strong> equipada!';
    }

    // Re-renderiza grid
    var filtered = this.selectedRarity === "all"
      ? this.frames
      : this.frames.filter(function(f) { return f.rarity === this.selectedRarity; }.bind(this));
    this.renderGrid(filtered);

    App.toast("success", "Moldura equipada!", frameName);
  },
};

// ═══════════════════════════════════════════
//  HELPERS — usar em qualquer lugar
// ═══════════════════════════════════════════

function renderFramedAvatar(avatarUrl, frameClass, size) {
  size = size || 48;
  var sizeClass = size <= 48 ? "frame-sm" : size <= 80 ? "frame-md" : size <= 120 ? "frame-lg" : "frame-xl";

  return '<div class="frame-container ' + sizeClass + ' ' + (frameClass || "") + '" style="width:' + size + 'px;height:' + size + 'px;position:relative;display:inline-flex;align-items:center;justify-content:center;">'
    + '<img class="frame-avatar" src="' + (avatarUrl || "https://api.dicebear.com/9.x/adventurer/svg?seed=geek") + '" style="width:' + size + 'px;height:' + size + 'px;border-radius:50%;object-fit:cover;position:relative;z-index:2;">'
    + '<div class="frame-overlay"></div>'
    + '</div>';
}

function getEquippedFrame() {
  return localStorage.getItem("brgeek_equipped_frame") || "";
}