// ═══════════════════════════════════════════
//  BR-GEEK — frames (TypeScript)
//  Convertido automaticamente de frames.js
// ═══════════════════════════════════════════
/// <reference path="../types/global.d.ts" />

// ═══════════════════════════════════════════
//  BR-GEEK — ANIMATED FRAMES
// ═══════════════════════════════════════════

// @ts-check
const FramesPage: Record<string, any> = {
  activeCategory: "all",

  render() {
    return `
      <div style="max-width: 900px; margin: 0 auto;">
        <!-- HEADER -->
        <div class="animate-fade-up" style="margin-bottom: 32px;">
          <h1 style="font-size: var(--fs-2xl); font-weight: 900; letter-spacing: -1px;">
            ✨ Molduras Animadas
          </h1>
          <p style="color: var(--text-muted); margin-top: 4px; font-size: var(--fs-sm);">
            Personalize seu avatar com molduras incríveis
          </p>
        </div>

        <!-- PREVIEW -->
        <div class="animate-fade-up stagger-1" style="display: flex; justify-content: center; margin-bottom: 32px;">
          <div id="frame-preview" style="position: relative; width: 160px; height: 160px;">
            <!-- Frame animation layer -->
            <div id="frame-animation" style="position: absolute; inset: -10px;"></div>
            <!-- Avatar -->
            <div style="width: 160px; height: 160px; border-radius: 50%; overflow: hidden; background: var(--bg-surface); border: 3px solid var(--border);">
              <img id="frame-avatar" src="assets/images/placeholder.svg" alt="" style="width: 100%; height: 100%; object-fit: cover;">
            </div>
          </div>
        </div>

        <!-- CATEGORIES -->
        <div class="animate-fade-up stagger-2" style="display: flex; gap: 10px; margin-bottom: 28px; overflow-x: auto;">
          ${[
            { key: "all", label: "Todas", icon: "sparkle" },
            { key: "fire", label: "Fogo", icon: "fire" },
            { key: "ice", label: "Gelo", icon: "snowflake" },
            { key: "electric", label: "Elétrica", icon: "lightning" },
            { key: "nature", label: "Natureza", icon: "leaf" },
            { key: "galaxy", label: "Galáxia", icon: "planet" },
            { key: "gold", label: "Dourada", icon: "crown" },
          ].map((cat) => `
            <button
              class="frame-cat-btn"
              data-cat="${cat.key}"
              onclick="FramesPage.setCategory('${cat.key}')"
              style="display: flex; align-items: center; gap: 6px; padding: 10px 18px; border-radius: var(--radius-full); border: 1.5px solid ${cat.key === "all" ? "var(--accent)" : "var(--border)"}; background: ${cat.key === "all" ? "var(--accent-light)" : "var(--bg-surface)"}; color: ${cat.key === "all" ? "var(--accent)" : "var(--text-muted)"}; font-size: var(--fs-xs); font-weight: 700; cursor: pointer; white-space: nowrap;"
            >
              <i class="ph ph-${cat.icon}" style="font-size: 14px;"></i>
              ${cat.label}
            </button>
          `).join("")}
        </div>

        <!-- FRAMES GRID -->
        <div id="frames-grid" class="animate-fade-up stagger-3">
          <!-- Rendered by JS -->
        </div>
      </div>
    `;
  },

  init() {
    this.renderFrames();
  },

   async loadFramesFromDB() {
    try {
      const { data: items } = await _sb
        .from("items")
        .select("*")
        .eq("type", "frame")
        .order("created_at", { ascending: false });

      return (items || []).map((item) => {
        let parsedData = item.data;
        if (typeof parsedData === "string") {
          try { parsedData = JSON.parse(parsedData); } catch { parsedData = {}; }
        }

        return {
          id: item.id,
          name: item.name,
          description: item.description || "",
          category: parsedData?.category || "all",
          rarity: item.rarity || "common",
          color: parsedData?.color || "#FFD700",
          animation: parsedData?.animation || "fire-glow",
          data: parsedData || {},
        };
      });
    } catch (e) {
      console.error("[FRAMES] Erro:", e);
      return this.getFallbackFrames();
    }
  },

  getFallbackFrames() {
    return [
      { id: "fire-1", name: "Chamas", category: "fire", rarity: "epic", color: "#ff5c4d", animation: "fire-glow", description: "Chamas animadas" },
      { id: "ice-1", name: "Nevasca", category: "ice", rarity: "rare", color: "#00d4ff", animation: "ice-pulse", description: "Pulso gelado" },
      { id: "elec-1", name: "Raio", category: "electric", rarity: "epic", color: "#FFD700", animation: "electric-flash", description: "Flash elétrico" },
      { id: "nature-1", name: "Floresta", category: "nature", rarity: "common", color: "#2ecc71", animation: "nature-pulse", description: "Verde natural" },
      { id: "galaxy-1", name: "Estelar", category: "galaxy", rarity: "epic", color: "#a855f7", animation: "galaxy-rotate", description: "Estrelas girando" },
      { id: "gold-1", name: "Ouro Real", category: "gold", rarity: "legendary", color: "#FFD700", animation: "gold-shine", description: "Brilho dourado" },
    ];
  },

  // No init, troque:
  async init() {
    this.frames = await this.loadFramesFromDB();
    if (this.frames.length === 0) {
      this.frames = this.getFallbackFrames();
    }

    // Verifica se é admin
    const userId = Api.getUserId();
    if (userId) {
      this.userProfile = await Api.getProfile(userId);
    }

    this.renderFrames();
  },

  // E no renderFrames, o botão muda pra admin:
  renderFrames() {
    const container = document.getElementById("frames-grid");
    if (!container) return;

    const isAdmin = this.userProfile?.is_admin === true || this.userProfile?.role === "admin";
    const frames = (this.frames || []).filter((f) =>
      this.activeCategory === "all" || f.category === this.activeCategory
    );

    // ... resto igual, mas o botão fica:
    // ${isAdmin ? "Equipar (Admin)" : "Usar moldura"}

    // ✅ Substitua só a parte do botão dentro do map:
    /*
    <button onclick="event.stopPropagation(); FramesPage.applyFrame('${frame.id}', '${frame.color}')">
      ${isAdmin ? '<i class="ph ph-shield-check"></i> Equipar (Admin)' : "Usar moldura"}
    </button>
    */

    // E o applyFrame pra admin é direto:
    this.renderFrames();
  },

  async applyFrame(frameId, color) {
    const userId = Api.getUserId();
    const isAdmin = this.userProfile?.is_admin === true || this.userProfile?.role === "admin";

    // Salva no banco
    try {
      await _sb.from("user_inventory").upsert({
        user_id: userId,
        item_id: frameId,
        equipped: true,
      }, { onConflict: "user_id,item_id" });

      // Unequip outros frames
      await _sb
        .from("user_inventory")
        .update({ equipped: false })
        .eq("user_id", userId)
        .neq("item_id", frameId);

    } catch (e) {
      console.error("[FRAMES] Erro salvar:", e);
    }

    localStorage.setItem("brgeek_frame", frameId);
    localStorage.setItem("brgeek_frame_color", color);

    this.previewFrame(color, "fire-glow");

    App.toast("success", "Moldura aplicada! ✨", isAdmin ? "Equipada como admin!" : "Seu avatar está mais bonito!");
  },

  renderFrames() {
    const container = document.getElementById("frames-grid");
    if (!container) return;

    const frames = this.getFrames().filter((f) =>
      this.activeCategory === "all" || f.category === this.activeCategory
    );

    // @ts-check
const rarityInfo: Record<string, any> = {
      common: { label: "COMUM", color: "#888" },
      rare: { label: "RARO", color: "#4488ff" },
      epic: { label: "ÉPICO", color: "#a855f7" },
      legendary: { label: "LENDÁRIO", color: "#FFD700" },
    };

    container.innerHTML = `
      <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 16px;">
        ${frames.map((frame, i) => {
          const rarity = rarityInfo[frame.rarity] || rarityInfo.common;

          return `
            <div
              class="card hover-lift"
              style="padding: 24px; text-align: center; cursor: pointer; animation: fadeUp 0.4s ease ${i * 0.06}s both;"
              onclick="FramesPage.previewFrame('${frame.color}', '${frame.animation}')"
            >
              <!-- Rarity -->
              <div style="margin-bottom: 12px;">
                <span style="padding: 3px 10px; border-radius: 8px; font-size: 9px; font-weight: 900; letter-spacing: 1px; background: ${rarity.color}20; color: ${rarity.color};">
                  ${rarity.label}
                </span>
              </div>

              <!-- Frame preview -->
              <div style="position: relative; width: 100px; height: 100px; margin: 0 auto 16px;">
                <!-- Animated ring -->
                <div class="frame-ring-${frame.animation}" style="position: absolute; inset: -8px; border: 3px solid ${frame.color}; border-radius: 50%; opacity: 0.6;"></div>
                <!-- Glow -->
                <div style="position: absolute; inset: -15px; border-radius: 50%; background: ${frame.color}15;"></div>
                <!-- Avatar placeholder -->
                <div style="width: 100px; height: 100px; border-radius: 50%; overflow: hidden; background: var(--bg-surface); border: 2px solid ${frame.color}50;">
                  <img src="assets/images/placeholder.svg" alt="" style="width: 100%; height: 100%; object-fit: cover;">
                </div>
              </div>

              <!-- Info -->
              <div style="font-size: var(--fs-sm); font-weight: 800; color: var(--text-primary); margin-bottom: 4px;">
                ${frame.name}
              </div>
              <div style="font-size: var(--fs-xs); color: var(--text-muted); margin-bottom: 14px;">
                ${frame.desc}
              </div>

              <!-- Apply button -->
              <button
                onclick="event.stopPropagation(); FramesPage.applyFrame('${frame.id}', '${frame.color}')"
                style="width: 100%; height: 38px; border-radius: var(--radius-md); background: ${frame.color}20; color: ${frame.color}; font-family: var(--font-display); font-size: var(--fs-xs); font-weight: 800; border: 1.5px solid ${frame.color}40; cursor: pointer; transition: all 0.2s;"
                onmouseover="(this as HTMLElement).style.background ='${frame.color}30'"
                onmouseout="(this as HTMLElement).style.background ='${frame.color}20'"
              >
                Usar moldura
              </button>
            </div>
          `;
        }).join("")}
      </div>

      <!-- CSS Animations for frames -->
      <style>
        .frame-ring-fire-glow {
          animation: framePulse 1.5s ease-in-out infinite;
        }
        .frame-ring-fire-rotate {
          animation: frameRotate 3s linear infinite;
          border-style: dashed;
        }
        .frame-ring-ice-pulse {
          animation: framePulse 2s ease-in-out infinite;
        }
        .frame-ring-ice-glow {
          animation: frameGlow 2s ease-in-out infinite;
        }
        .frame-ring-electric-flash {
          animation: frameFlash 1s ease-in-out infinite;
        }
        .frame-ring-electric-rotate {
          animation: frameRotate 2s linear infinite;
          border-style: dotted;
        }
        .frame-ring-nature-pulse {
          animation: framePulse 3s ease-in-out infinite;
        }
        .frame-ring-nature-glow {
          animation: frameGlow 2.5s ease-in-out infinite;
        }
        .frame-ring-galaxy-rotate {
          animation: frameRotate 4s linear infinite;
          border-style: dashed;
        }
        .frame-ring-galaxy-glow {
          animation: frameGlow 3s ease-in-out infinite;
        }
        .frame-ring-gold-shine {
          animation: frameShine 2s ease-in-out infinite;
        }
        .frame-ring-gold-pulse {
          animation: framePulse 1.8s ease-in-out infinite;
        }

        @keyframes framePulse {
          0%, 100% { transform: scale(1); opacity: 0.6; }
          50% { transform: scale(1.05); opacity: 1; }
        }
        @keyframes frameRotate {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes frameGlow {
          0%, 100% { box-shadow: 0 0 10px currentColor; opacity: 0.5; }
          50% { box-shadow: 0 0 30px currentColor; opacity: 1; }
        }
        @keyframes frameFlash {
          0%, 100% { opacity: 0.4; }
          10%, 30% { opacity: 1; }
          20% { opacity: 0.2; }
          50% { opacity: 0.8; }
        }
        @keyframes frameShine {
          0% { border-color: ${"#FFD700"}30; }
          50% { border-color: ${"#FFD700"}; }
          100% { border-color: ${"#FFD700"}30; }
        }
      </style>
    `;
  },

  setCategory(cat) {
    this.activeCategory = cat;

    document.querySelectorAll(".frame-cat-btn").forEach((btn) => {
      const isActive = btn.dataset.cat === cat;
      (btn as HTMLElement).style.borderColor = isActive ? "var(--accent)" : "var(--border)";
      (btn as HTMLElement).style.background = isActive ? "var(--accent-light)" : "var(--bg-surface)";
      (btn as HTMLElement).style.color = isActive ? "var(--accent)" : "var(--text-muted)";
    });

    this.renderFrames();
  },

  previewFrame(color, animation) {
    const container = document.getElementById("frame-animation");
    if (!container) return;

    container.innerHTML = `
      <div class="frame-ring-${animation}" style="
        position: absolute; inset: -10px;
        border: 4px solid ${color};
        border-radius: 50%;
      "></div>
      <div style="
        position: absolute; inset: -20px;
        border-radius: 50%;
        background: ${color}15;
      "></div>
    `;

    App.toast("info", "Preview", "Clique em 'Usar moldura' para aplicar");
  },

  applyFrame(frameId, color) {
    // Save to localStorage
    localStorage.setItem("brgeek_frame", frameId);
    localStorage.setItem("brgeek_frame_color", color);

    // Apply to preview
    this.previewFrame(color, "fire-glow");

    App.toast("success", "Moldura aplicada! ✨", "Seu avatar está mais bonito agora!");
  },
};