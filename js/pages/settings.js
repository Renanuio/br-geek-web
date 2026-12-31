// ═══════════════════════════════════════════
//  BR-GEEK — SETTINGS (igual ao mobile)
// ═══════════════════════════════════════════

const SettingsPage = {
  activeSection: "profile",
  userProfile: null,

  render() {
    return `
      <div style="max-width: 680px; margin: 0 auto;">
        <div class="animate-fade-up" style="margin-bottom: 28px;">
          <h1 style="font-size: 28px; font-weight: 900; letter-spacing: -1px; color: #F4EDE0;">
            ⚙️ Configurações
          </h1>
          <p style="color: rgba(244,237,224,0.35); margin-top: 4px; font-size: 14px;">
            Gerencie sua conta e preferências
          </p>
        </div>

        <!-- PERFIL PREVIEW -->
        <div class="animate-fade-up stagger-1" style="background: rgba(244,237,224,0.03); border: 1px solid rgba(244,237,224,0.06); border-radius: 20px; padding: 24px; margin-bottom: 24px; display: flex; align-items: center; gap: 18px;">
          <div style="position: relative;">
            <div style="width: 76px; height: 76px; border-radius: 50%; overflow: hidden; border: 3px solid rgba(255,92,77,0.3); background: rgba(244,237,224,0.05);">
              <img id="set-preview-avatar" src="assets/images/placeholder.svg" alt="" style="width: 100%; height: 100%; object-fit: cover;">
            </div>
            <div id="set-preview-online" style="position: absolute; bottom: 2px; right: 2px; width: 16px; height: 16px; border-radius: 50%; background: #2ECC71; border: 3px solid #14213D;"></div>
          </div>
          <div style="flex: 1; min-width: 0;">
            <div id="set-preview-name" style="font-size: 18px; font-weight: 800; color: #F4EDE0;">Carregando...</div>
            <div id="set-preview-username" style="color: rgba(244,237,224,0.35); font-size: 13px; margin-top: 2px;">@usuario</div>
            <div id="set-preview-email" style="color: rgba(244,237,224,0.2); font-size: 11px; margin-top: 4px;"></div>
          </div>
          <div id="set-preview-role">
            <span class="badge-tag" style="background: rgba(255,92,77,0.12); color: #FF5C4D;">
              <i class="ph ph-book"></i> LEITOR
            </span>
          </div>
        </div>

        <!-- NAV PILLS -->
        <div class="animate-fade-up stagger-2" style="display: flex; gap: 8px; margin-bottom: 24px; overflow-x: auto; padding-bottom: 4px;">
          ${[
            { key: "profile", label: "Perfil", icon: "user" },
            { key: "account", label: "Conta", icon: "shield-check" },
            { key: "appearance", label: "Aparência", icon: "palette" },
            { key: "notifications", label: "Notificações", icon: "bell" },
            { key: "privacy", label: "Privacidade", icon: "lock" },
            { key: "reading", label: "Leitura", icon: "book-open" },
            { key: "about", label: "Sobre", icon: "info" },
          ].map((nav, i) => `
            <button
              class="set-nav-btn"
              data-section="${nav.key}"
              onclick="SettingsPage.switchSection('${nav.key}')"
              style="display: flex; align-items: center; gap: 6px; padding: 10px 18px; border-radius: 999px; border: 1.5px solid ${i === 0 ? "#FF5C4D" : "rgba(244,237,224,0.08)"}; background: ${i === 0 ? "rgba(255,92,77,0.1)" : "rgba(244,237,224,0.03)"}; color: ${i === 0 ? "#FF5C4D" : "rgba(244,237,224,0.4)"}; font-size: 12px; font-weight: 700; cursor: pointer; white-space: nowrap; transition: all 0.2s;"
            >
              <i class="ph ph-${nav.icon}" style="font-size: 14px;"></i>
              ${nav.label}
            </button>
          `).join("")}
        </div>

        <!-- CONTENT -->
        <div id="settings-content" class="animate-fade-up stagger-3">
          ${this.renderSection()}
        </div>
      </div>
    `;
  },

  renderSection() {
    switch (this.activeSection) {
      case "profile": return this.renderProfile();
      case "account": return this.renderAccount();
      case "appearance": return this.renderAppearance();
      case "notifications": return this.renderNotifications();
      case "privacy": return this.renderPrivacy();
      case "reading": return this.renderReading();
      default: return this.renderAbout();
    }
  },

  // ═══════════════════════════════════════
  //  PERFIL
  // ═══════════════════════════════════════
  renderProfile() {
    return `
      <div style="background: rgba(244,237,224,0.03); border: 1px solid rgba(244,237,224,0.06); border-radius: 20px; padding: 28px; margin-bottom: 16px;">
        <h3 style="font-size: 18px; font-weight: 800; margin-bottom: 24px; display: flex; align-items: center; gap: 8px; color: #F4EDE0;">
          <i class="ph ph-user-circle" style="color: #FF5C4D; font-size: 22px;"></i>
          Foto e Banner
        </h3>
        <div style="margin-bottom: 24px;">
          <div style="font-size: 11px; font-weight: 700; color: rgba(244,237,224,0.3); letter-spacing: 1.5px; margin-bottom: 10px;">FOTO DE PERFIL</div>
          <div style="display: flex; align-items: center; gap: 20px;">
            <div style="position: relative;">
              <div style="width: 90px; height: 90px; border-radius: 50%; overflow: hidden; border: 3px solid rgba(255,92,77,0.3); background: rgba(244,237,224,0.05);">
                <img id="set-avatar" src="assets/images/placeholder.svg" alt="" style="width: 100%; height: 100%; object-fit: cover;">
              </div>
              <button onclick="SettingsPage.pickAvatar()" style="position: absolute; bottom: -2px; right: -2px; width: 32px; height: 32px; border-radius: 50%; background: #FF5C4D; border: 3px solid #14213D; color: #F4EDE0; cursor: pointer; display: flex; align-items: center; justify-content: center;">
                <i class="ph ph-camera" style="font-size: 14px;"></i>
              </button>
            </div>
            <div>
              <div style="display: flex; gap: 8px;">
                <button class="btn btn-secondary btn-sm" onclick="SettingsPage.pickAvatar()"><i class="ph ph-upload-simple"></i> Enviar foto</button>
                <button class="btn btn-ghost btn-sm" onclick="SettingsPage.removeAvatar()" style="color: #FF5C4D;"><i class="ph ph-trash"></i> Remover</button>
              </div>
              <div style="font-size: 10px; color: rgba(244,237,224,0.2); margin-top: 8px;">JPG ou PNG. Máximo 2MB.</div>
            </div>
          </div>
        </div>
        <div>
          <div style="font-size: 11px; font-weight: 700; color: rgba(244,237,224,0.3); letter-spacing: 1.5px; margin-bottom: 10px;">BANNER DO PERFIL</div>
          <div style="width: 100%; height: 130px; border-radius: 16px; overflow: hidden; border: 2px solid rgba(244,237,224,0.08); background: linear-gradient(135deg, #14213D, #1a2a4a); position: relative;">
            <img id="set-banner" src="" alt="" style="width: 100%; height: 100%; object-fit: cover; display: none;">
            <div id="set-banner-ph" style="width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; flex-direction: column; gap: 6px;">
              <i class="ph ph-image" style="font-size: 28px; color: rgba(244,237,224,0.12);"></i>
              <span style="font-size: 11px; color: rgba(244,237,224,0.18);">Nenhum banner</span>
            </div>
            <div style="position: absolute; bottom: 10px; right: 10px;">
              <button class="btn btn-secondary btn-sm" onclick="SettingsPage.pickBanner()"><i class="ph ph-upload-simple"></i> Alterar</button>
            </div>
          </div>
        </div>
      </div>

      <div style="background: rgba(244,237,224,0.03); border: 1px solid rgba(244,237,224,0.06); border-radius: 20px; padding: 28px; margin-bottom: 16px;">
        <h3 style="font-size: 18px; font-weight: 800; margin-bottom: 24px; display: flex; align-items: center; gap: 8px; color: #F4EDE0;">
          <i class="ph ph-pencil-simple" style="color: #FF5C4D; font-size: 22px;"></i>
          Informações Pessoais
        </h3>
        <div style="margin-bottom: 18px;">
          <div style="font-size: 11px; font-weight: 700; color: rgba(244,237,224,0.3); letter-spacing: 1.5px; margin-bottom: 8px;">NOME COMPLETO *</div>
          <input type="text" id="set-name" placeholder="Seu nome" style="width: 100%; height: 52px; padding: 0 18px; background: rgba(244,237,224,0.04); border: 1.5px solid rgba(244,237,224,0.08); border-radius: 14px; color: #F4EDE0; font-size: 15px; outline: none;">
        </div>
        <div style="margin-bottom: 18px;">
          <div style="font-size: 11px; font-weight: 700; color: rgba(244,237,224,0.3); letter-spacing: 1.5px; margin-bottom: 8px;">USERNAME *</div>
          <div style="display: flex; align-items: center; height: 52px; padding: 0 18px; background: rgba(244,237,224,0.04); border: 1.5px solid rgba(244,237,224,0.08); border-radius: 14px;">
            <span style="color: rgba(244,237,224,0.25); margin-right: 4px; font-weight: 700; font-size: 15px;">@</span>
            <input type="text" id="set-username" placeholder="username" style="flex: 1; height: 100%; background: none; border: none; outline: none; color: #F4EDE0; font-size: 15px;">
          </div>
        </div>
        <div style="margin-bottom: 18px;">
          <div style="font-size: 11px; font-weight: 700; color: rgba(244,237,224,0.3); letter-spacing: 1.5px; margin-bottom: 8px;">BIO</div>
          <textarea id="set-bio" placeholder="Fale sobre você..." maxlength="200" style="width: 100%; min-height: 90px; padding: 14px 18px; background: rgba(244,237,224,0.04); border: 1.5px solid rgba(244,237,224,0.08); border-radius: 14px; color: #F4EDE0; font-size: 14px; outline: none; resize: vertical; font-family: var(--font-display);" oninput="document.getElementById('set-bio-count').textContent = this.value.length + '/200'"></textarea>
          <div id="set-bio-count" style="font-size: 10px; color: rgba(244,237,224,0.2); margin-top: 4px; text-align: right;">0/200</div>
        </div>
        <div style="margin-bottom: 18px;">
          <div style="font-size: 11px; font-weight: 700; color: rgba(244,237,224,0.3); letter-spacing: 1.5px; margin-bottom: 8px;">DATA DE NASCIMENTO</div>
          <input type="date" id="set-birthdate" style="width: 100%; height: 52px; padding: 0 18px; background: rgba(244,237,224,0.04); border: 1.5px solid rgba(244,237,224,0.08); border-radius: 14px; color: #F4EDE0; font-size: 15px; outline: none; cursor: pointer;">
        </div>
        <div style="margin-bottom: 28px;">
          <div style="font-size: 11px; font-weight: 700; color: rgba(244,237,224,0.3); letter-spacing: 1.5px; margin-bottom: 8px;">PAÍS</div>
          <select id="set-country" style="width: 100%; height: 52px; padding: 0 18px; background: rgba(244,237,224,0.04); border: 1.5px solid rgba(244,237,224,0.08); border-radius: 14px; color: #F4EDE0; font-size: 15px; outline: none; cursor: pointer; appearance: none;">
            <option value="BR" style="background: #14213D;">🇧🇷 Brasil</option>
            <option value="US" style="background: #14213D;">🇺🇸 Estados Unidos</option>
            <option value="JP" style="background: #14213D;">🇯🇵 Japão</option>
            <option value="KR" style="background: #14213D;">🇰🇷 Coreia do Sul</option>
            <option value="PT" style="background: #14213D;">🇵🇹 Portugal</option>
            <option value="MX" style="background: #14213D;">🇲🇽 México</option>
            <option value="FR" style="background: #14213D;">🇫🇷 França</option>
            <option value="DE" style="background: #14213D;">🇩🇪 Alemanha</option>
            <option value="GB" style="background: #14213D;">🇬🇧 Reino Unido</option>
            <option value="ES" style="background: #14213D;">🇪🇸 Espanha</option>
          </select>
        </div>
        <button onclick="SettingsPage.saveProfile()" style="width: 100%; height: 56px; border-radius: 16px; background: #FF5C4D; color: #F4EDE0; font-family: var(--font-display); font-size: 15px; font-weight: 800; border: none; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px; box-shadow: 0 8px 30px rgba(255,92,77,0.3); letter-spacing: 0.5px; text-transform: uppercase;">
          <i class="ph ph-check-circle"></i> Salvar Alterações
        </button>
      </div>
    `;
  },

  // ═══════════════════════════════════════
  //  CONTA
  // ═══════════════════════════════════════
  renderAccount() {
    return `
      <div style="background: rgba(244,237,224,0.03); border: 1px solid rgba(244,237,224,0.06); border-radius: 20px; padding: 28px; margin-bottom: 16px;">
        <h3 style="font-size: 18px; font-weight: 800; margin-bottom: 24px; display: flex; align-items: center; gap: 8px; color: #F4EDE0;">
          <i class="ph ph-shield-check" style="color: #FF5C4D; font-size: 22px;"></i> Segurança
        </h3>
        ${[
          { icon: "envelope", label: "Email", value: '<span id="set-email-display">...</span>', action: "SettingsPage.showChangeEmail()" },
          { icon: "key", label: "Senha", value: "••••••••", action: "SettingsPage.showChangePassword()" },
          { icon: "phone", label: "Telefone", value: '<span id="set-phone-display">Não adicionado</span>', action: "SettingsPage.showChangePhone()" },
        ].map((item) => `
          <div style="display: flex; align-items: center; justify-content: space-between; padding: 18px 0; border-bottom: 1px solid rgba(244,237,224,0.05);">
            <div style="display: flex; align-items: center; gap: 14px;">
              <div style="width: 42px; height: 42px; border-radius: 12px; background: rgba(255,92,77,0.08); display: flex; align-items: center; justify-content: center;">
                <i class="ph ph-${item.icon}" style="font-size: 20px; color: #FF5C4D;"></i>
              </div>
              <div>
                <div style="font-size: 14px; font-weight: 700; color: #F4EDE0;">${item.label}</div>
                <div style="font-size: 12px; color: rgba(244,237,224,0.3); margin-top: 2px;">${item.value}</div>
              </div>
            </div>
            <button class="btn btn-secondary btn-sm" onclick="${item.action}"><i class="ph ph-pencil-simple"></i> Alterar</button>
          </div>
        `).join("")}
      </div>

      <div style="background: rgba(244,237,224,0.03); border: 1px solid rgba(244,237,224,0.06); border-radius: 20px; padding: 28px; margin-bottom: 16px;">
        <h3 style="font-size: 18px; font-weight: 800; margin-bottom: 16px; display: flex; align-items: center; gap: 8px; color: #F4EDE0;">
          <i class="ph ph-monitor" style="color: #FF5C4D; font-size: 22px;"></i> Sessões Ativas
        </h3>
        <div style="display: flex; flex-direction: column; gap: 10px;">
          <div style="display: flex; align-items: center; gap: 14px; padding: 16px; border-radius: 14px; background: rgba(255,92,77,0.05); border: 1px solid rgba(255,92,77,0.1);">
            <div style="width: 42px; height: 42px; border-radius: 12px; background: rgba(255,92,77,0.1); display: flex; align-items: center; justify-content: center;">
              <i class="ph ph-globe" style="font-size: 20px; color: #FF5C4D;"></i>
            </div>
            <div style="flex: 1;">
              <div style="font-size: 14px; font-weight: 700; color: #F4EDE0;">Navegador Web</div>
              <div style="font-size: 11px; color: rgba(244,237,224,0.3);">Brasil · Agora</div>
            </div>
            <span style="padding: 4px 12px; border-radius: 8px; background: rgba(46,204,113,0.12); color: #2ECC71; font-size: 10px; font-weight: 800;">ATUAL</span>
          </div>
          <div style="display: flex; align-items: center; gap: 14px; padding: 16px; border-radius: 14px; background: rgba(244,237,224,0.02); border: 1px solid rgba(244,237,224,0.05);">
            <div style="width: 42px; height: 42px; border-radius: 12px; background: rgba(244,237,224,0.05); display: flex; align-items: center; justify-content: center;">
              <i class="ph ph-device-mobile" style="font-size: 20px; color: rgba(244,237,224,0.4);"></i>
            </div>
            <div style="flex: 1;">
              <div style="font-size: 14px; font-weight: 700; color: #F4EDE0;">App Mobile</div>
              <div style="font-size: 11px; color: rgba(244,237,224,0.3);">Brasil · Recentemente</div>
            </div>
            <button class="btn btn-ghost btn-sm" style="color: #FF5C4D;">Encerrar</button>
          </div>
        </div>
      </div>

      <div style="background: rgba(244,237,224,0.03); border: 1px solid rgba(255,92,77,0.12); border-radius: 20px; padding: 28px;">
        <h3 style="font-size: 18px; font-weight: 800; margin-bottom: 8px; color: #FF5C4D; display: flex; align-items: center; gap: 8px;">
          <i class="ph ph-warning"></i> Zona de Perigo
        </h3>
        <p style="color: rgba(244,237,224,0.3); font-size: 13px; margin-bottom: 20px;">Estas ações são irreversíveis.</p>
        <div style="display: flex; gap: 12px; flex-wrap: wrap;">
          <button onclick="SettingsPage.logoutAll()" style="padding: 12px 24px; border-radius: 14px; background: rgba(255,92,77,0.08); border: 1px solid rgba(255,92,77,0.15); color: #FF5C4D; font-family: var(--font-display); font-size: 13px; font-weight: 700; cursor: pointer;">
            <i class="ph ph-sign-out"></i> Sair de todos dispositivos
          </button>
          <button onclick="SettingsPage.deleteAccount()" style="padding: 12px 24px; border-radius: 14px; background: rgba(255,92,77,0.15); border: 1px solid rgba(255,92,77,0.2); color: #FF5C4D; font-family: var(--font-display); font-size: 13px; font-weight: 700; cursor: pointer;">
            <i class="ph ph-trash"></i> Excluir conta
          </button>
        </div>
      </div>
    `;
  },

  // ═══════════════════════════════════════
  //  APARÊNCIA (SEM DUPLICAÇÃO!)
  // ═══════════════════════════════════════
  renderAppearance() {
    var theme = localStorage.getItem("brgeek_theme") || "dark";
    var themesList;

    if (typeof ThemeEngine !== "undefined" && ThemeEngine.themes) {
      themesList = Object.entries(ThemeEngine.themes);
    } else {
      themesList = [
        ["dark", { name: "Escuro", icon: "🌙", colors: ["#14213D","#FF5C4D","#F4EDE0","#14213D"], count: 25 }],
        ["light", { name: "Claro", icon: "☀️", colors: ["#F4EDE0","#FF5C4D","#14213D","#F4EDE0"], count: 20 }],
        ["sepia", { name: "Sépia", icon: "📜", colors: ["#2C2216","#D4A574","#F5E6D3","#D4A574"], count: 20 }],
        ["sakura", { name: "Sakura", icon: "🌸", colors: ["#1A0E1E","#FF8FAB","#FFE4EC","#FFB6C1"], count: 35 }],
        ["cosmic", { name: "Cósmico", icon: "🌌", colors: ["#0B0620","#A78BFA","#E8E0FF","#8B5CF6"], count: 40 }],
        ["ocean", { name: "Oceano", icon: "🌊", colors: ["#0A1628","#38BDF8","#E0F2FE","#0EA5E9"], count: 30 }],
        ["forest", { name: "Floresta", icon: "🌿", colors: ["#0A1A0F","#4ADE80","#E8F5E9","#22C55E"], count: 30 }],
        ["dragon", { name: "Dragão", icon: "🐉", colors: ["#1A0F05","#FBBF24","#FFF8E1","#F59E0B"], count: 30 }],
        ["neon", { name: "Neon", icon: "🎮", colors: ["#0D0D1A","#00FF88","#E0FFE8","#00E5FF"], count: 35 }],
        ["lavender", { name: "Lavanda", icon: "💜", colors: ["#150F20","#C084FC","#F3E8FF","#A855F7"], count: 30 }],
      ];
    }

    return `
      <!-- TEMAS -->
      <div style="background: rgba(244,237,224,0.03); border: 1px solid rgba(244,237,224,0.06); border-radius: 20px; padding: 28px; margin-bottom: 16px;">
        <h3 style="font-size: 18px; font-weight: 800; margin-bottom: 6px; display: flex; align-items: center; gap: 8px; color: #F4EDE0;">
          <i class="ph ph-palette" style="color: #FF5C4D; font-size: 22px;"></i>
          Temas Exclusivos Web
        </h3>
        <p style="font-size: 12px; color: rgba(244,237,224,0.3); margin-bottom: 22px;">
          Temas com partículas flutuantes — exclusivos da versão web ✨
        </p>

        <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(190px, 1fr)); gap: 12px;">
          ${themesList.map(function(item) {
            var key = item[0];
            var t = item[1];
            var isActive = theme === key;
            return `
              <button onclick="SettingsPage.applyTheme('${key}')"
                style="padding: 20px 16px; border-radius: 16px; border: 2px solid ${isActive ? "#FF5C4D" : "rgba(244,237,224,0.08)"}; background: ${isActive ? "rgba(255,92,77,0.08)" : "rgba(244,237,224,0.02)"}; cursor: pointer; text-align: center; transition: all 0.3s; position: relative; overflow: hidden;"
                onmouseover="this.style.transform='translateY(-4px)'"
                onmouseout="this.style.transform=''"
              >
                <div style="display: flex; gap: 4px; justify-content: center; margin-bottom: 12px;">
                  ${(t.colors || []).slice(0, 4).map(function(c) {
                    return '<div style="width: 18px; height: 18px; border-radius: 50%; background: ' + c + '; border: 1px solid rgba(255,255,255,0.1);"></div>';
                  }).join("")}
                </div>
                <div style="font-size: 28px; margin-bottom: 6px;">${t.icon || "🎨"}</div>
                <div style="font-size: 13px; font-weight: 800; color: ${isActive ? "#FF5C4D" : "#F4EDE0"};">${t.name || key}</div>
                <div style="font-size: 10px; color: rgba(244,237,224,0.2); margin-top: 4px;">${t.count || 25} partículas</div>
                ${isActive ? '<div style="position: absolute; top: 8px; right: 8px;"><span style="width: 22px; height: 22px; border-radius: 50%; background: #FF5C4D; display: flex; align-items: center; justify-content: center;"><i class="ph ph-check" style="font-size: 12px; color: #F4EDE0;"></i></span></div>' : ""}
              </button>
            `;
          }).join("")}
        </div>
      </div>

      <!-- ANIMAÇÕES -->
      <div style="background: rgba(244,237,224,0.03); border: 1px solid rgba(244,237,224,0.06); border-radius: 20px; padding: 28px; margin-bottom: 16px;">
        <h3 style="font-size: 18px; font-weight: 800; margin-bottom: 20px; display: flex; align-items: center; gap: 8px; color: #F4EDE0;">
          <i class="ph ph-motion" style="color: #FF5C4D; font-size: 22px;"></i> Animações
        </h3>
        ${[
          { key: "anim-particles", label: "Partículas flutuantes", desc: "Símbolos e emojis voando pelo site", checked: true },
          { key: "anim-transitions", label: "Transições de página", desc: "Fade e slide entre páginas", checked: true },
          { key: "anim-hover", label: "Efeitos de hover", desc: "Transformações ao passar o mouse", checked: true },
          { key: "anim-reduced", label: "Reduzir animações", desc: "Melhor para acessibilidade", checked: false },
        ].map((opt) => `
          <div style="display: flex; align-items: center; justify-content: space-between; padding: 16px 0; border-bottom: 1px solid rgba(244,237,224,0.05);">
            <div>
              <div style="font-size: 14px; font-weight: 700; color: #F4EDE0;">${opt.label}</div>
              <div style="font-size: 11px; color: rgba(244,237,224,0.3); margin-top: 2px;">${opt.desc}</div>
            </div>
            ${this.renderToggle(opt.key, opt.checked)}
          </div>
        `).join("")}
      </div>

      <!-- FONTE -->
      <div style="background: rgba(244,237,224,0.03); border: 1px solid rgba(244,237,224,0.06); border-radius: 20px; padding: 28px;">
        <h3 style="font-size: 18px; font-weight: 800; margin-bottom: 20px; display: flex; align-items: center; gap: 8px; color: #F4EDE0;">
          <i class="ph ph-text-aa" style="color: #FF5C4D; font-size: 22px;"></i> Tamanho da Fonte
        </h3>
        <div style="display: flex; gap: 10px;">
          ${["Pequeno", "Médio", "Grande", "Extra"].map((size, i) => `
            <button onclick="SettingsPage.setFontSize(${i})"
              style="flex: 1; padding: 16px; border-radius: 14px; border: 1.5px solid ${i === 1 ? "#FF5C4D" : "rgba(244,237,224,0.08)"}; background: ${i === 1 ? "rgba(255,92,77,0.08)" : "rgba(244,237,224,0.03)"}; color: ${i === 1 ? "#FF5C4D" : "rgba(244,237,224,0.45)"}; font-family: var(--font-display); font-size: 12px; font-weight: 700; cursor: pointer;">
              ${size}
            </button>
          `).join("")}
        </div>
      </div>
    `;
  },

  // ✅ Aplica tema
   // ═══════════════════════════════════════
  //  APLICA TEMA (TUDO EMBUTIDO — sem dependências!)
  // ═══════════════════════════════════════
  applyTheme(key) {
    // Temas definidos aqui mesmo
    var T = {
      dark: {
        bg:"#14213D", bg2:"#0f1a30", text:"#F4EDE0", text2:"rgba(244,237,224,0.65)", text3:"rgba(244,237,224,0.35)",
        accent:"#FF5C4D", surface:"rgba(244,237,224,0.05)", border:"rgba(244,237,224,0.08)",
        inputBg:"rgba(244,237,224,0.04)", sidebarBg:"rgba(15,26,48,0.95)", topbarBg:"rgba(20,33,61,0.85)",
        cardBg:"rgba(244,237,224,0.03)", glass:"rgba(15,26,48,0.9)", green:"#2ECC71",
        particles:["✦","·","✧","⋆","˚"], colors:["#F4EDE0","#FF5C4D","#F4EDE0","#F4EDE0","#FF7A6B"], pcount:25, pspeed:25
      },
      light: {
        bg:"#F4EDE0", bg2:"#E8DFD0", text:"#14213D", text2:"rgba(20,33,61,0.65)", text3:"rgba(20,33,61,0.35)",
        accent:"#FF5C4D", surface:"rgba(20,33,61,0.05)", border:"rgba(20,33,61,0.1)",
        inputBg:"rgba(20,33,61,0.04)", sidebarBg:"rgba(244,237,224,0.97)", topbarBg:"rgba(244,237,224,0.9)",
        cardBg:"rgba(20,33,61,0.03)", glass:"rgba(244,237,224,0.95)", green:"#27AE60",
        particles:["✦","·","✧","⋆","◦"], colors:["#14213D","#FF5C4D","#14213D","#14213D","#FF7A6B"], pcount:20, pspeed:28
      },
      sepia: {
        bg:"#2C2216", bg2:"#231A10", text:"#F5E6D3", text2:"rgba(245,230,211,0.65)", text3:"rgba(245,230,211,0.35)",
        accent:"#D4A574", surface:"rgba(212,165,116,0.08)", border:"rgba(212,165,116,0.12)",
        inputBg:"rgba(212,165,116,0.06)", sidebarBg:"rgba(44,34,22,0.95)", topbarBg:"rgba(44,34,22,0.85)",
        cardBg:"rgba(212,165,116,0.05)", glass:"rgba(44,34,22,0.9)", green:"#8BC34A",
        particles:["✦","·","✧","🍂","⋆"], colors:["#D4A574","#F5E6D3","#D4A574","#C4956A","#F5E6D3"], pcount:20, pspeed:28
      },
      sakura: {
        bg:"#1A0E1E", bg2:"#120918", text:"#FFE4EC", text2:"rgba(255,228,236,0.65)", text3:"rgba(255,228,236,0.35)",
        accent:"#FF8FAB", surface:"rgba(255,182,193,0.06)", border:"rgba(255,143,171,0.1)",
        inputBg:"rgba(255,143,171,0.05)", sidebarBg:"rgba(26,14,30,0.95)", topbarBg:"rgba(26,14,30,0.85)",
        cardBg:"rgba(255,143,171,0.04)", glass:"rgba(26,14,30,0.9)", green:"#69DB7C",
        particles:["🌸","💮","✿","❀","🩷","✨"], colors:["#FF8FAB","#FFB6C1","#FF8FAB","#FFC0CB","#FF69B4"], pcount:35, pspeed:18
      },
      cosmic: {
        bg:"#0B0620", bg2:"#080418", text:"#E8E0FF", text2:"rgba(232,224,255,0.65)", text3:"rgba(232,224,255,0.35)",
        accent:"#A78BFA", surface:"rgba(167,139,250,0.06)", border:"rgba(167,139,250,0.1)",
        inputBg:"rgba(167,139,250,0.05)", sidebarBg:"rgba(11,6,32,0.95)", topbarBg:"rgba(11,6,32,0.85)",
        cardBg:"rgba(167,139,250,0.04)", glass:"rgba(11,6,32,0.9)", green:"#69DB7C",
        particles:["⭐","✦","✧","💫","🌟","🔮"], colors:["#A78BFA","#C4B5FD","#A78BFA","#8B5CF6","#DDD6FE"], pcount:40, pspeed:28
      },
      ocean: {
        bg:"#0A1628", bg2:"#071020", text:"#E0F2FE", text2:"rgba(224,242,254,0.65)", text3:"rgba(224,242,254,0.35)",
        accent:"#38BDF8", surface:"rgba(56,189,248,0.06)", border:"rgba(56,189,248,0.1)",
        inputBg:"rgba(56,189,248,0.05)", sidebarBg:"rgba(10,22,40,0.95)", topbarBg:"rgba(10,22,40,0.85)",
        cardBg:"rgba(56,189,248,0.04)", glass:"rgba(10,22,40,0.9)", green:"#69DB7C",
        particles:["🫧","💧","🌊","✨","🩵","·"], colors:["#38BDF8","#7DD3FC","#38BDF8","#0EA5E9","#BAE6FD"], pcount:30, pspeed:20
      },
      forest: {
        bg:"#0A1A0F", bg2:"#07140B", text:"#E8F5E9", text2:"rgba(232,245,233,0.65)", text3:"rgba(232,245,233,0.35)",
        accent:"#4ADE80", surface:"rgba(74,222,128,0.06)", border:"rgba(74,222,128,0.1)",
        inputBg:"rgba(74,222,128,0.05)", sidebarBg:"rgba(10,26,15,0.95)", topbarBg:"rgba(10,26,15,0.85)",
        cardBg:"rgba(74,222,128,0.04)", glass:"rgba(10,26,15,0.9)", green:"#4ADE80",
        particles:["🍃","🌿","☘️","🍀","✨","🌱"], colors:["#4ADE80","#86EFAC","#4ADE80","#22C55E","#BBF7D0"], pcount:30, pspeed:20
      },
      dragon: {
        bg:"#1A0F05", bg2:"#140A03", text:"#FFF8E1", text2:"rgba(255,248,225,0.65)", text3:"rgba(255,248,225,0.35)",
        accent:"#FBBF24", surface:"rgba(251,191,36,0.06)", border:"rgba(251,191,36,0.1)",
        inputBg:"rgba(251,191,36,0.05)", sidebarBg:"rgba(26,15,5,0.95)", topbarBg:"rgba(26,15,5,0.85)",
        cardBg:"rgba(251,191,36,0.04)", glass:"rgba(26,15,5,0.9)", green:"#69DB7C",
        particles:["🔥","⚡","✦","💥","🐉","✨"], colors:["#FBBF24","#FCD34D","#FBBF24","#F59E0B","#FDE68A"], pcount:30, pspeed:14
      },
      neon: {
        bg:"#0D0D1A", bg2:"#080814", text:"#E0FFE8", text2:"rgba(224,255,232,0.65)", text3:"rgba(224,255,232,0.35)",
        accent:"#00FF88", surface:"rgba(0,255,136,0.05)", border:"rgba(0,255,136,0.1)",
        inputBg:"rgba(0,255,136,0.05)", sidebarBg:"rgba(13,13,26,0.95)", topbarBg:"rgba(13,13,26,0.85)",
        cardBg:"rgba(0,255,136,0.04)", glass:"rgba(13,13,26,0.9)", green:"#00FF88",
        particles:["⚡","◆","▲","●","■","✦"], colors:["#00FF88","#00E5FF","#FF0080","#00FF88","#00E5FF"], pcount:35, pspeed:12
      },
      lavender: {
        bg:"#150F20", bg2:"#0F0A18", text:"#F3E8FF", text2:"rgba(243,232,255,0.65)", text3:"rgba(243,232,255,0.35)",
        accent:"#C084FC", surface:"rgba(192,132,252,0.06)", border:"rgba(192,132,252,0.1)",
        inputBg:"rgba(192,132,252,0.05)", sidebarBg:"rgba(21,15,32,0.95)", topbarBg:"rgba(21,15,32,0.85)",
        cardBg:"rgba(192,132,252,0.04)", glass:"rgba(21,15,32,0.9)", green:"#69DB7C",
        particles:["💜","✿","✧","⋆","✨","🪻"], colors:["#C084FC","#D8B4FE","#C084FC","#A855F7","#E9D5FF"], pcount:30, pspeed:24
      }
    };

    var t = T[key] || T.dark;

    // Salva
    localStorage.setItem("brgeek_theme", key);
    document.documentElement.setAttribute("data-theme", key);
    if (document.body) document.body.setAttribute("data-theme", key);

    // ═══ INJETA CSS (remove o antigo primeiro) ═══
    var oldStyle = document.getElementById("brgeek-theme-style");
    if (oldStyle) oldStyle.remove();

    var s = document.createElement("style");
    s.id = "brgeek-theme-style";
    s.textContent = [
      "body{background:"+t.bg+" !important;background-image:none !important;color:"+t.text+" !important;}",
      "body::before{background:radial-gradient(ellipse at 20% 20%,"+t.accent+"0d 0%,transparent 50%),radial-gradient(ellipse at 80% 80%,"+t.accent+"08 0%,transparent 50%) !important;}",

      "/* Sidebar */",
      ".sidebar{background:"+t.sidebarBg+" !important;border-right-color:"+t.border+" !important;}",
      ".sidebar .nav-item{color:"+t.text3+" !important;}",
      ".sidebar .nav-item:hover{background:"+t.surface+" !important;color:"+t.text+" !important;}",
      ".sidebar .nav-item.active{background:"+t.accent+"1a !important;color:"+t.accent+" !important;}",
      ".sidebar .nav-item.active::before{background:"+t.accent+" !important;}",
      ".logo-geek{color:"+t.text+" !important;}",
      ".logo-br{color:"+t.accent+" !important;}",
      ".logo-dash{color:"+t.text+"26 !important;}",

      "/* Topbar */",
      ".topbar{background:"+t.topbarBg+" !important;border-bottom-color:"+t.border+" !important;}",
      ".topbar-search{background:"+t.inputBg+" !important;border-color:"+t.border+" !important;}",
      ".topbar-search input{color:"+t.text+" !important;}",
      ".topbar-search input::placeholder{color:"+t.text3+" !important;}",
      ".topbar-search i{color:"+t.text3+" !important;}",
      ".topbar-btn{background:"+t.surface+" !important;border-color:"+t.border+" !important;color:"+t.text3+" !important;}",
      ".topbar-btn:hover{background:"+t.surface+" !important;color:"+t.text+" !important;}",

      "/* Bottom nav */",
      ".bottom-nav{background:"+t.glass+" !important;border-top-color:"+t.border+" !important;}",
      ".bottom-nav-item{color:"+t.text3+" !important;}",
      ".bottom-nav-item.active{color:"+t.accent+" !important;}",
      ".bottom-nav-create{background:"+t.accent+" !important;}",

      "/* Cards */",
      ".card{background:"+t.cardBg+" !important;border-color:"+t.border+" !important;}",

      "/* Inputs */",
      ".input,input[type=text],input[type=email],input[type=password],input[type=tel],input[type=date],textarea,select{background:"+t.inputBg+" !important;border-color:"+t.border+" !important;color:"+t.text+" !important;}",
      ".input::placeholder,input::placeholder,textarea::placeholder{color:"+t.text3+" !important;}",

      "/* Textos */",
      "h1,h2,h3,h4,h5,h6{color:"+t.text+" !important;}",

      "/* Botões */",
      ".btn-primary{background:"+t.accent+" !important;color:"+t.bg+" !important;}",
      ".btn-secondary{background:"+t.surface+" !important;border-color:"+t.border+" !important;color:"+t.text+" !important;}",

      "/* Modal */",
      ".modal-overlay{background:"+t.bg+"d9 !important;}",
      ".modal-content{background:"+t.glass+" !important;border-color:"+t.border+" !important;color:"+t.text+" !important;}",

      "/* Toast */",
      ".toast{background:"+t.glass+" !important;border-color:"+t.border+" !important;}",
      ".toast-title{color:"+t.text+" !important;}",
      ".toast-message{color:"+t.text3+" !important;}",

      "/* Posts */",
      ".post-card{background:"+t.cardBg+" !important;border-color:"+t.border+" !important;}",
      ".post-content{color:"+t.text2+" !important;}",
      ".post-action-btn{color:"+t.text3+" !important;}",
      ".post-action-btn:hover{background:"+t.surface+" !important;color:"+t.text+" !important;}",
      ".post-action-btn.liked{color:"+t.accent+" !important;}",

      "/* Chat */",
      ".chat-search input{color:"+t.text+" !important;}",
      ".chat-input{background:"+t.inputBg+" !important;border-color:"+t.border+" !important;color:"+t.text+" !important;}",
      ".chat-item-name{color:"+t.text+" !important;}",
      ".chat-item-preview{color:"+t.text3+" !important;}",
      ".chat-bubble.sent{background:"+t.accent+" !important;color:"+t.bg+" !important;}",
      ".chat-bubble.received{background:"+t.surface+" !important;color:"+t.text+" !important;}",
      ".chat-send-btn{background:"+t.accent+" !important;}",

      "/* Skeleton */",
      ".skeleton{background:"+t.surface+" !important;}",

      "/* Community */",
      ".community-card{background:"+t.cardBg+" !important;border-color:"+t.border+" !important;}",

      "/* Auth */",
      ".auth-form-container{background:"+t.bg2+" !important;border:1px solid "+t.border+" !important;}",
      ".auth-form-title{color:"+t.text+" !important;}",
      ".auth-form-subtitle{color:"+t.text3+" !important;}",
      ".auth-input-wrap{background:"+t.inputBg+" !important;border-color:"+t.border+" !important;}",
      ".auth-input-wrap input{color:"+t.text+" !important;}",
      ".auth-submit{background:"+t.accent+" !important;color:"+t.bg+" !important;}",
      ".auth-footer{color:"+t.text3+" !important;}",
      ".auth-footer a{color:"+t.accent+" !important;}",
      ".auth-hero-title{color:"+t.text+" !important;}",
      ".auth-hero-title span{color:"+t.accent+" !important;}",
      ".auth-hero-subtitle{color:"+t.text2+" !important;}",
      ".auth-hero-stat-value{color:"+t.text+" !important;}",
      ".auth-hero-stat-label{color:"+t.text3+" !important;}",
      ".auth-hero-stat{background:"+t.surface+" !important;border-color:"+t.border+" !important;}",

      "/* Scrollbar */",
      "::-webkit-scrollbar-thumb{background:"+t.text+"1a !important;}",
      "::-webkit-scrollbar-thumb:hover{background:"+t.text+"33 !important;}",

      "/* Selection */",
      "::selection{background:"+t.accent+" !important;color:"+t.bg+" !important;}",

      "/* Focus */",
      "*:focus-visible{outline-color:"+t.accent+" !important;}",

      "/* Badge */",
      ".badge-tag{color:"+t.text+" !important;}",

      "/* Empty state */",
      ".empty-state-title{color:"+t.text+" !important;}",
      ".empty-state-message{color:"+t.text3+" !important;}",

      "/* Section */",
      ".section-title{color:"+t.text+" !important;}",
      ".section-subtitle{color:"+t.text3+" !important;}",

      "/* Particles */",
      ".brgeek-particles{position:fixed;inset:0;z-index:1;pointer-events:none;overflow:hidden;}",
      ".brgeek-particle{position:absolute;opacity:0;user-select:none;will-change:transform,opacity;}",
      "@keyframes bkp1{0%{opacity:0;transform:translateY(110vh) rotate(0deg) scale(.5)}10%{opacity:var(--po,.3)}90%{opacity:var(--po,.3)}100%{opacity:0;transform:translateY(-10vh) rotate(var(--pr,360deg)) scale(1)}}",
      "@keyframes bkp2{0%{opacity:0;transform:translate(0,0) rotate(0deg) scale(.3)}20%{opacity:var(--po,.3)}80%{opacity:var(--po,.3)}100%{opacity:0;transform:translate(var(--pdx,200px),var(--pdy,-300px)) rotate(var(--pr,360deg)) scale(1.2)}}",
      "@keyframes bkp3{0%{opacity:0;transform:translateY(110vh) scale(.3);filter:blur(4px)}20%{opacity:var(--po,.4);filter:blur(0)}50%{filter:blur(2px) brightness(1.5)}80%{opacity:var(--po,.4);filter:blur(0)}100%{opacity:0;transform:translateY(-10vh) scale(1);filter:blur(4px)}}",
      "@keyframes bkp4{0%{opacity:0;transform:translateX(-10vw) translateY(var(--py,50vh)) rotate(0deg)}15%{opacity:var(--po,.25)}85%{opacity:var(--po,.25)}100%{opacity:0;transform:translateX(110vw) translateY(var(--py,50vh)) rotate(var(--pr,720deg))}}"
    ].join("\n");

    document.head.appendChild(s);

    // ═══ PARTÍCULAS FLUTUANTES ═══
    var oldP = document.getElementById("brgeek-particles");
    if (oldP) oldP.remove();

    var container = document.createElement("div");
    container.id = "brgeek-particles";
    container.className = "brgeek-particles";
    document.body.appendChild(container);

    var isMobile = window.innerWidth <= 768;
    var count = isMobile ? Math.floor(t.pcount * 0.5) : t.pcount;
    var anims = ["bkp1","bkp1","bkp2","bkp3","bkp4"];

    for (var i = 0; i < count; i++) {
      var el = document.createElement("div");
      el.className = "brgeek-particle";
      el.textContent = t.particles[i % t.particles.length];
      el.style.color = t.colors[i % t.colors.length];
      el.style.left = (Math.random() * 100) + "%";
      el.style.fontSize = (12 + Math.random() * 22) + "px";
      el.style.setProperty("--po", (0.15 + Math.random() * 0.25));

      var anim = anims[Math.floor(Math.random() * anims.length)];
      var dur = t.pspeed * (0.6 + Math.random() * 0.8);
      el.style.animation = anim + " " + dur + "s linear " + (Math.random() * dur * 0.8) + "s infinite";

      el.style.setProperty("--pr", (Math.random() * 720 - 360) + "deg");
      el.style.setProperty("--pdx", (Math.random() * 400 - 200) + "px");
      el.style.setProperty("--pdy", (Math.random() * -400 - 100) + "px");
      el.style.setProperty("--py", (Math.random() * 80 + 10) + "vh");

      if (Math.random() > 0.7) {
        el.style.filter = "blur(" + (1 + Math.random() * 2) + "px)";
      }

      container.appendChild(el);
    }

    // Toast
    if (typeof App !== "undefined" && App.toast) {
      App.toast("success", "Tema aplicado!", key);
    }
            // Limpa cache do EquippedRenderer pra recarregar com banner novo
        if (typeof EquippedRenderer !== "undefined") {
          EquippedRenderer.equipped.banner = null;
        }

    // Re-renderiza a seção
    var self = this;
    setTimeout(function() { self.switchSection("appearance"); }, 200);
  },
  // ═══════════════════════════════════════
  //  NOTIFICAÇÕES
  // ═══════════════════════════════════════
  renderNotifications() {
    return `
      <div style="background: rgba(244,237,224,0.03); border: 1px solid rgba(244,237,224,0.06); border-radius: 20px; padding: 28px; margin-bottom: 16px;">
        <h3 style="font-size: 18px; font-weight: 800; margin-bottom: 20px; display: flex; align-items: center; gap: 8px; color: #F4EDE0;">
          <i class="ph ph-bell" style="color: #FF5C4D; font-size: 22px;"></i> Notificações Push
        </h3>
        ${[
          { key: "notif-likes", label: "Likes nas suas postagens", desc: "Quando alguém curte seu conteúdo", checked: true },
          { key: "notif-comments", label: "Comentários", desc: "Quando alguém comenta seus posts", checked: true },
          { key: "notif-followers", label: "Novos seguidores", desc: "Quando alguém te segue", checked: true },
          { key: "notif-messages", label: "Mensagens diretas", desc: "Quando recebe mensagem", checked: true },
          { key: "notif-updates", label: "Atualizações de obras", desc: "Novos capítulos de obras que sigo", checked: true },
          { key: "notif-mentions", label: "Menções", desc: "Quando mencionam seu nome", checked: true },
          { key: "notif-events", label: "Eventos e desafios", desc: "Novos eventos na plataforma", checked: false },
          { key: "notif-promos", label: "Promoções e novidades", desc: "Ofertas e atualizações", checked: false },
        ].map((opt) => `
          <div style="display: flex; align-items: center; justify-content: space-between; padding: 16px 0; border-bottom: 1px solid rgba(244,237,224,0.05);">
            <div>
              <div style="font-size: 14px; font-weight: 700; color: #F4EDE0;">${opt.label}</div>
              <div style="font-size: 11px; color: rgba(244,237,224,0.3); margin-top: 2px;">${opt.desc}</div>
            </div>
            ${this.renderToggle(opt.key, opt.checked)}
          </div>
        `).join("")}
      </div>
      <div style="background: rgba(244,237,224,0.03); border: 1px solid rgba(244,237,224,0.06); border-radius: 20px; padding: 28px;">
        <h3 style="font-size: 18px; font-weight: 800; margin-bottom: 20px; display: flex; align-items: center; gap: 8px; color: #F4EDE0;">
          <i class="ph ph-envelope" style="color: #FF5C4D; font-size: 22px;"></i> Notificações por Email
        </h3>
        ${[
          { key: "email-weekly", label: "Resumo semanal", desc: "Sua atividade da semana", checked: true },
          { key: "email-popular", label: "Novas obras populares", desc: "Obras em destaque", checked: true },
          { key: "email-newsletter", label: "Newsletter", desc: "Novidades do BR-GEEK", checked: false },
        ].map((opt) => `
          <div style="display: flex; align-items: center; justify-content: space-between; padding: 16px 0; border-bottom: 1px solid rgba(244,237,224,0.05);">
            <div>
              <div style="font-size: 14px; font-weight: 700; color: #F4EDE0;">${opt.label}</div>
              <div style="font-size: 11px; color: rgba(244,237,224,0.3); margin-top: 2px;">${opt.desc}</div>
            </div>
            ${this.renderToggle(opt.key, opt.checked)}
          </div>
        `).join("")}
      </div>
    `;
  },

  // ═══════════════════════════════════════
  //  PRIVACIDADE
  // ═══════════════════════════════════════
  renderPrivacy() {
    return `
      <div style="background: rgba(244,237,224,0.03); border: 1px solid rgba(244,237,224,0.06); border-radius: 20px; padding: 28px; margin-bottom: 16px;">
        <h3 style="font-size: 18px; font-weight: 800; margin-bottom: 20px; display: flex; align-items: center; gap: 8px; color: #F4EDE0;">
          <i class="ph ph-lock" style="color: #FF5C4D; font-size: 22px;"></i> Privacidade
        </h3>
        ${[
          { key: "priv-public", label: "Perfil público", desc: "Qualquer um pode ver seu perfil", checked: true },
          { key: "priv-activity", label: "Mostrar atividade de leitura", desc: "Outros veem o que você está lendo", checked: true },
          { key: "priv-dms", label: "Permitir mensagens diretas", desc: "Qualquer um pode te enviar mensagem", checked: true },
          { key: "priv-online", label: "Mostrar status online", desc: "Outros veem quando você está online", checked: true },
          { key: "priv-email", label: "Mostrar email", desc: "Seu email aparece no perfil", checked: false },
          { key: "priv-google", label: "Indexar no Google", desc: "Seu perfil aparece em buscas", checked: false },
        ].map((opt) => `
          <div style="display: flex; align-items: center; justify-content: space-between; padding: 16px 0; border-bottom: 1px solid rgba(244,237,224,0.05);">
            <div>
              <div style="font-size: 14px; font-weight: 700; color: #F4EDE0;">${opt.label}</div>
              <div style="font-size: 11px; color: rgba(244,237,224,0.3); margin-top: 2px;">${opt.desc}</div>
            </div>
            ${this.renderToggle(opt.key, opt.checked)}
          </div>
        `).join("")}
      </div>
      <div style="background: rgba(244,237,224,0.03); border: 1px solid rgba(244,237,224,0.06); border-radius: 20px; padding: 28px;">
        <h3 style="font-size: 18px; font-weight: 800; margin-bottom: 20px; display: flex; align-items: center; gap: 8px; color: #F4EDE0;">
          <i class="ph ph-eye-slash" style="color: #FF5C4D; font-size: 22px;"></i> Usuários Bloqueados
        </h3>
        <div style="text-align: center; padding: 30px;">
          <div style="font-size: 40px; margin-bottom: 12px;">🚫</div>
          <div style="font-size: 14px; color: rgba(244,237,224,0.3); margin-bottom: 16px;">Nenhum usuário bloqueado</div>
        </div>
      </div>
    `;
  },

  // ═══════════════════════════════════════
  //  LEITURA
  // ═══════════════════════════════════════
  renderReading() {
    return `
      <div style="background: rgba(244,237,224,0.03); border: 1px solid rgba(244,237,224,0.06); border-radius: 20px; padding: 28px; margin-bottom: 16px;">
        <h3 style="font-size: 18px; font-weight: 800; margin-bottom: 20px; display: flex; align-items: center; gap: 8px; color: #F4EDE0;">
          <i class="ph ph-book-open" style="color: #FF5C4D; font-size: 22px;"></i> Direção de Leitura
        </h3>
        <div style="display: flex; gap: 10px;">
          ${[
            { key: "rtl", label: "Direita → Esquerda", desc: "Mangá / Manhwa", icon: "arrow-left" },
            { key: "ltr", label: "Esquerda → Direita", desc: "HQ / Livro", icon: "arrow-right" },
            { key: "vertical", label: "Vertical", desc: "Webtoon", icon: "arrow-down" },
          ].map((dir, i) => `
            <button onclick="SettingsPage.setReadingDir('${dir.key}')"
              style="flex: 1; padding: 18px; border-radius: 14px; border: 1.5px solid ${i === 0 ? "#FF5C4D" : "rgba(244,237,224,0.08)"}; background: ${i === 0 ? "rgba(255,92,77,0.06)" : "rgba(244,237,224,0.02)"}; cursor: pointer; text-align: center;">
              <i class="ph ph-${dir.icon}" style="font-size: 24px; color: ${i === 0 ? "#FF5C4D" : "rgba(244,237,224,0.3)"};"></i>
              <div style="font-size: 12px; font-weight: 700; color: ${i === 0 ? "#FF5C4D" : "rgba(244,237,224,0.5)"}; margin-top: 6px;">${dir.label}</div>
              <div style="font-size: 10px; color: rgba(244,237,224,0.2); margin-top: 2px;">${dir.desc}</div>
            </button>
          `).join("")}
        </div>
      </div>
      <div style="background: rgba(244,237,224,0.03); border: 1px solid rgba(244,237,224,0.06); border-radius: 20px; padding: 28px; margin-bottom: 16px;">
        <h3 style="font-size: 18px; font-weight: 800; margin-bottom: 20px; display: flex; align-items: center; gap: 8px; color: #F4EDE0;">
          <i class="ph ph-image" style="color: #FF5C4D; font-size: 22px;"></i> Qualidade de Imagem
        </h3>
        <div style="display: flex; gap: 8px;">
          ${["Baixa", "Média", "Alta", "Auto"].map((q, i) => `
            <button style="flex: 1; padding: 14px; border-radius: 12px; border: 1.5px solid ${i === 3 ? "#FF5C4D" : "rgba(244,237,224,0.08)"}; background: ${i === 3 ? "rgba(255,92,77,0.06)" : "rgba(244,237,224,0.02)"}; color: ${i === 3 ? "#FF5C4D" : "rgba(244,237,224,0.45)"}; font-family: var(--font-display); font-size: 12px; font-weight: 700; cursor: pointer;">${q}</button>
          `).join("")}
        </div>
      </div>
      <div style="background: rgba(244,237,224,0.03); border: 1px solid rgba(244,237,224,0.06); border-radius: 20px; padding: 28px;">
        <h3 style="font-size: 18px; font-weight: 800; margin-bottom: 20px; display: flex; align-items: center; gap: 8px; color: #F4EDE0;">
          <i class="ph ph-sliders" style="color: #FF5C4D; font-size: 22px;"></i> Preferências do Leitor
        </h3>
        ${[
          { key: "read-night", label: "Modo noturno no leitor", desc: "Fundo escuro durante a leitura", checked: true },
          { key: "read-preload", label: "Pré-carregar páginas", desc: "Carrega próxima página antes", checked: true },
          { key: "read-progress", label: "Barra de progresso", desc: "Mostra barra no leitor", checked: true },
          { key: "read-vibrate", label: "Vibração ao virar página", desc: "Feedback tátil ao navegar", checked: true },
          { key: "read-fullscreen", label: "Tela cheia automática", desc: "Entra em tela cheia ao abrir", checked: false },
        ].map((opt) => `
          <div style="display: flex; align-items: center; justify-content: space-between; padding: 16px 0; border-bottom: 1px solid rgba(244,237,224,0.05);">
            <div>
              <div style="font-size: 14px; font-weight: 700; color: #F4EDE0;">${opt.label}</div>
              <div style="font-size: 11px; color: rgba(244,237,224,0.3); margin-top: 2px;">${opt.desc}</div>
            </div>
            ${this.renderToggle(opt.key, opt.checked)}
          </div>
        `).join("")}
      </div>
    `;
  },

  // ═══════════════════════════════════════
  //  SOBRE
  // ═══════════════════════════════════════
  renderAbout() {
    return `
      <div style="text-align: center; padding: 40px 20px 30px;">
        <div style="font-family: var(--font-display); font-size: 52px; font-weight: 900; letter-spacing: -3px; margin-bottom: 10px;">
          <span style="color: #FF5C4D;">BR</span>
          <span style="color: rgba(244,237,224,0.12); font-weight: 200; margin: 0 6px;">—</span>
          <span style="color: #F4EDE0;">GEEK</span>
        </div>
        <div style="color: rgba(244,237,224,0.35); font-size: 13px; margin-bottom: 4px;">Versão 2.0.0 (Web)</div>
        <div style="color: rgba(244,237,224,0.15); font-size: 11px;">© 2026 BR-GEEK. Todos os direitos reservados.</div>
      </div>
      <div style="background: rgba(244,237,224,0.03); border: 1px solid rgba(244,237,224,0.06); border-radius: 20px; padding: 8px; margin-bottom: 16px;">
       // No renderAbout(), substitua o array de links:
${[
  { label: "Termos de Uso", icon: "file-text", url: "legal/terms.html" },
  { label: "Política de Privacidade", icon: "shield-check", url: "legal/privacy.html" },
  { label: "Diretrizes da Comunidade", icon: "users", url: "legal/community.html" },
  { label: "Política de Cookies", icon: "cookie", url: "legal/cookies.html" },
  { label: "Reportar um problema", icon: "warning", url: "mailto:suporte@brgeek.com" },
  { label: "Fale conosco", icon: "chat-circle", url: "mailto:contato@brgeek.com" },
].map((link) => `
  <a href="${link.url}" target="_blank"
    style="display: flex; align-items: center; gap: 14px; padding: 16px; border-radius: 14px; cursor: pointer;">
    <div style="width: 40px; height: 40px; border-radius: 12px; background: rgba(244,237,224,0.04); display: flex; align-items: center; justify-content: center;">
      <i class="ph ph-${link.icon}" style="font-size: 18px; color: rgba(244,237,224,0.4);"></i>
    </div>
    <span style="flex: 1; font-size: 14px; font-weight: 600; color: rgba(244,237,224,0.65);">${link.label}</span>
    <i class="ph ph-arrow-up-right" style="font-size: 16px; color: rgba(244,237,224,0.12);"></i>
  </a>
`).join("")}
      </div>
      <div style="background: rgba(244,237,224,0.03); border: 1px solid rgba(244,237,224,0.06); border-radius: 20px; padding: 28px; text-align: center;">
        <h3 style="font-size: 16px; font-weight: 800; margin-bottom: 20px; color: #F4EDE0;">Siga o BR-GEEK</h3>
        <div style="display: flex; justify-content: center; gap: 14px;">
          ${["instagram-logo","twitter-logo","discord-logo","youtube-logo","tiktok-logo"].map((icon) => `
            <button onclick="App.toast('info', 'Rede social', 'Abrindo...')"
              style="width: 52px; height: 52px; border-radius: 16px; background: rgba(244,237,224,0.04); border: 1px solid rgba(244,237,224,0.06); color: rgba(244,237,224,0.4); cursor: pointer; display: flex; align-items: center; justify-content: center;"
              onmouseover="this.style.borderColor='#FF5C4D'; this.style.color='#FF5C4D'; this.style.transform='translateY(-3px)'"
              onmouseout="this.style.borderColor='rgba(244,237,224,0.06)'; this.style.color='rgba(244,237,224,0.4)'; this.style.transform=''">
              <i class="ph ph-${icon}" style="font-size: 24px;"></i>
            </button>
          `).join("")}
        </div>
      </div>
    `;
  },

  // ═══════════════════════════════════════
  //  HELPERS
  // ═══════════════════════════════════════
  renderToggle(key, checked) {
    return `
      <label style="position: relative; width: 52px; height: 28px; cursor: pointer; flex-shrink: 0;">
        <input type="checkbox" ${checked ? "checked" : ""} style="display: none;" onchange="SettingsPage.toggleSetting('${key}', this.checked)">
        <div style="width: 52px; height: 28px; border-radius: 14px; background: ${checked ? "#FF5C4D" : "rgba(244,237,224,0.1)"}; transition: all 0.3s;">
          <div style="width: 24px; height: 24px; border-radius: 50%; background: #F4EDE0; position: absolute; top: 2px; ${checked ? "right: 2px;" : "left: 2px;"} transition: all 0.3s; box-shadow: 0 2px 8px rgba(0,0,0,0.2);"></div>
        </div>
      </label>
    `;
  },

  // ═══════════════════════════════════════
  //  NAV & INIT
  // ═══════════════════════════════════════
  switchSection(section) {
    this.activeSection = section;

    document.querySelectorAll(".set-nav-btn").forEach((btn) => {
      var isActive = btn.dataset.section === section;
      btn.style.borderColor = isActive ? "#FF5C4D" : "rgba(244,237,224,0.08)";
      btn.style.background = isActive ? "rgba(255,92,77,0.1)" : "rgba(244,237,224,0.03)";
      btn.style.color = isActive ? "#FF5C4D" : "rgba(244,237,224,0.4)";
    });

    var container = document.getElementById("settings-content");
    if (container) {
      container.style.opacity = "0";
      container.style.transform = "translateY(10px)";
      var self = this;
      setTimeout(function() {
        container.innerHTML = self.renderSection();
        container.style.opacity = "1";
        container.style.transform = "translateY(0)";
        if (section === "profile") self.loadProfileData();
        if (section === "account") self.loadAccountData();
      }, 150);
    }
  },

  async init() {
    var userId = Api.getUserId();
    if (!userId) { window.location.hash = "#/login"; return; }

    this.userProfile = await Api.getProfile(userId);
    if (this.userProfile) {
      this.updatePreview(this.userProfile);
    }
    this.loadProfileData();
    this.loadAccountData();
  },

  updatePreview(profile) {
    var avatar = document.getElementById("set-preview-avatar");
    var name = document.getElementById("set-preview-name");
    var username = document.getElementById("set-preview-username");
    var email = document.getElementById("set-preview-email");
    var role = document.getElementById("set-preview-role");

    if (avatar && profile.avatar) avatar.src = Utils.safeImage(profile.avatar);
    if (name) name.textContent = profile.name || "Usuário";
    if (username) username.textContent = "@" + (profile.username || "usuario").replace("@", "");
    if (email) email.textContent = profile.email || "";
    if (role) {
      var isAdmin = profile.is_admin === true || profile.role === "admin";
      role.innerHTML = isAdmin
        ? '<span style="padding: 5px 12px; border-radius: 8px; background: rgba(255,92,77,0.12); color: #FF5C4D; font-size: 11px; font-weight: 800;"><i class="ph ph-shield-check"></i> ADMIN</span>'
        : profile.role === "creator"
          ? '<span style="padding: 5px 12px; border-radius: 8px; background: rgba(255,92,77,0.12); color: #FF5C4D; font-size: 11px; font-weight: 800;"><i class="ph ph-pencil-simple"></i> CRIADOR</span>'
          : '<span style="padding: 5px 12px; border-radius: 8px; background: rgba(244,237,224,0.08); color: rgba(244,237,224,0.5); font-size: 11px; font-weight: 800;"><i class="ph ph-book"></i> LEITOR</span>';
    }
  },

  loadProfileData() {
    var p = this.userProfile;
    if (!p) return;

    var fields = {
      "set-name": p.name || "",
      "set-username": (p.username || "").replace("@", ""),
      "set-bio": p.bio || "",
      "set-birthdate": p.birth_date || "",
      "set-country": p.country || "BR",
    };

    Object.keys(fields).forEach(function(id) {
      var el = document.getElementById(id);
      if (el) el.value = fields[id];
    });

    var bioCount = document.getElementById("set-bio-count");
    if (bioCount) bioCount.textContent = (p.bio || "").length + "/200";

    var avatar = document.getElementById("set-avatar");
    if (avatar && p.avatar) avatar.src = Utils.safeImage(p.avatar);

    var banner = document.getElementById("set-banner");
    var bannerPh = document.getElementById("set-banner-ph");
    if (banner && p.banner) {
      banner.src = Utils.safeImage(p.banner);
      banner.style.display = "block";
      if (bannerPh) bannerPh.style.display = "none";
    }
  },

  loadAccountData() {
    var p = this.userProfile;
    if (!p) return;

    var emailEl = document.getElementById("set-email-display");
    var phoneEl = document.getElementById("set-phone-display");

    if (emailEl) emailEl.textContent = p.email || "";
    if (phoneEl) phoneEl.textContent = p.phone || "Não adicionado";
  },

  // ═══════════════════════════════════════
  //  ACTIONS
  // ═══════════════════════════════════════
  async saveProfile() {
    var userId = Api.getUserId();
    if (!userId) return;

    var name = (document.getElementById("set-name") || {}).value;
    var usernameRaw = (document.getElementById("set-username") || {}).value || "";
    var bio = (document.getElementById("set-bio") || {}).value;
    var birthdate = (document.getElementById("set-birthdate") || {}).value;
    var country = (document.getElementById("set-country") || {}).value;

    name = (name || "").trim();
    usernameRaw = usernameRaw.trim().replace("@", "");

    if (!name) { App.toast("error", "Erro", "Preencha seu nome"); return; }
    if (!usernameRaw) { App.toast("error", "Erro", "Escolha um username"); return; }

    try {
      await Api.updateProfile(userId, {
        name: name,
        username: "@" + usernameRaw,
        bio: bio,
        birth_date: birthdate,
        country: country,
      });

      this.userProfile = await Api.getProfile(userId);
      if (this.userProfile) this.updatePreview(this.userProfile);
      App.toast("success", "Perfil atualizado! ✅", "Suas alterações foram salvas");
    } catch (e) {
      App.toast("error", "Erro", "Não foi possível salvar");
    }
  },

  setTheme(theme) {
    this.applyTheme(theme);
  },

  toggleSetting(key, value) {
    localStorage.setItem("brgeek_setting_" + key, value);
    console.log("[SETTINGS]", key, "=", value);
  },

  setReadingDir(dir) {
    localStorage.setItem("brgeek_reading_dir", dir);
    App.toast("success", "Direção alterada!", dir === "rtl" ? "Direita → Esquerda" : dir === "ltr" ? "Esquerda → Direita" : "Vertical");
    this.switchSection("reading");
  },

  setFontSize(index) {
    localStorage.setItem("brgeek_font_size", index);
    App.toast("success", "Fonte alterada!", "");
    this.switchSection("appearance");
  },

  pickAvatar() {
    var input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.onchange = async function(e) {
      var file = e.target.files[0];
      if (!file) return;
      if (file.size > 2 * 1024 * 1024) { App.toast("error", "Imagem muito grande", "Máximo 2MB"); return; }
      var reader = new FileReader();
      reader.onload = async function(ev) {
        var dataUrl = ev.target.result;
        var avatar = document.getElementById("set-avatar");
        var preview = document.getElementById("set-preview-avatar");
        if (avatar) avatar.src = dataUrl;
        if (preview) preview.src = dataUrl;
        var userId = Api.getUserId();
        if (userId) {
          await Api.updateProfile(userId, { avatar: dataUrl });
          SettingsPage.userProfile = await Api.getProfile(userId);
          App.toast("success", "Avatar atualizado! ✅", "");
                  // Limpa cache pra recarregar com avatar novo
        if (typeof EquippedRenderer !== "undefined") {
          EquippedRenderer.clear();
        }
        localStorage.setItem("brgeek_user_avatar", dataUrl);
        }
      };
      reader.readAsDataURL(file);
    };
    input.click();
  },

    pickBanner() {
    var self = this;
    var input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.onchange = async function(e) {
      var file = e.target.files[0];
      if (!file) return;
      if (file.size > 5 * 1024 * 1024) {
        App.toast("error", "Muito grande", "Máximo 5MB");
        return;
      }

      App.toast("info", "Enviando...", "Aguarde");

      var reader = new FileReader();
      reader.onload = async function(ev) {
        var dataUrl = ev.target.result;

        // Mostra preview imediato
        var banner = document.getElementById("set-banner");
        var ph = document.getElementById("set-banner-ph");
        if (banner) { banner.src = dataUrl; banner.style.display = "block"; }
        if (ph) ph.style.display = "none";

        // Salva no banco
        try {
          var userId = Api.getUserId();
          if (userId) {
            await Api.updateProfile(userId, { banner: dataUrl });
            SettingsPage.userProfile = await Api.getProfile(userId);
            localStorage.setItem("brgeek_user_banner", dataUrl);
            App.toast("success", "Banner salvo! ✅", "Vá ao perfil ver");
          }
        } catch (err) {
          console.error("[BANNER] Erro ao salvar:", err);
          App.toast("error", "Erro", "Não foi possível salvar o banner");
        }
      };
      reader.readAsDataURL(file);
    };
    input.click();
  },

  removeAvatar() {
    var avatar = document.getElementById("set-avatar");
    var preview = document.getElementById("set-preview-avatar");
    if (avatar) avatar.src = "assets/images/placeholder.svg";
    if (preview) preview.src = "assets/images/placeholder.svg";
    var userId = Api.getUserId();
    if (userId) Api.updateProfile(userId, { avatar: "" });
    App.toast("info", "Avatar removido", "");
  },

  showChangePassword() {
    App.openModal(`
      <h3 style="font-size: 18px; font-weight: 900; margin-bottom: 20px; color: #F4EDE0;">
        <i class="ph ph-key" style="color: #FF5C4D;"></i> Alterar Senha
      </h3>
      <div style="margin-bottom: 16px;">
        <div style="font-size: 11px; font-weight: 700; color: rgba(244,237,224,0.3); letter-spacing: 1.5px; margin-bottom: 8px;">SENHA ATUAL</div>
        <input type="password" id="pwd-current" placeholder="••••••••" style="width: 100%; height: 52px; padding: 0 18px; background: rgba(244,237,224,0.04); border: 1.5px solid rgba(244,237,224,0.08); border-radius: 14px; color: #F4EDE0; font-size: 15px; outline: none;">
      </div>
      <div style="margin-bottom: 16px;">
        <div style="font-size: 11px; font-weight: 700; color: rgba(244,237,224,0.3); letter-spacing: 1.5px; margin-bottom: 8px;">NOVA SENHA</div>
        <input type="password" id="pwd-new" placeholder="Mínimo 6 caracteres" style="width: 100%; height: 52px; padding: 0 18px; background: rgba(244,237,224,0.04); border: 1.5px solid rgba(244,237,224,0.08); border-radius: 14px; color: #F4EDE0; font-size: 15px; outline: none;">
      </div>
      <div style="margin-bottom: 24px;">
        <div style="font-size: 11px; font-weight: 700; color: rgba(244,237,224,0.3); letter-spacing: 1.5px; margin-bottom: 8px;">CONFIRMAR</div>
        <input type="password" id="pwd-confirm" placeholder="Repita a senha" style="width: 100%; height: 52px; padding: 0 18px; background: rgba(244,237,224,0.04); border: 1.5px solid rgba(244,237,224,0.08); border-radius: 14px; color: #F4EDE0; font-size: 15px; outline: none;">
      </div>
      <div style="display: flex; gap: 12px;">
        <button class="btn btn-secondary" style="flex: 1;" onclick="App.closeModal()">Cancelar</button>
        <button class="btn btn-primary" style="flex: 1;" onclick="SettingsPage.changePassword()"><i class="ph ph-check"></i> Salvar</button>
      </div>
    `);
  },

  async changePassword() {
    var current = (document.getElementById("pwd-current") || {}).value;
    var newPwd = (document.getElementById("pwd-new") || {}).value;
    var confirm = (document.getElementById("pwd-confirm") || {}).value;

    if (!current) return App.toast("error", "Erro", "Preencha a senha atual");
    if (!newPwd || newPwd.length < 6) return App.toast("error", "Erro", "Nova senha muito curta");
    if (newPwd !== confirm) return App.toast("error", "Erro", "As senhas não coincidem");

    var userId = Api.getUserId();
    if (userId) await Api.updateProfile(userId, { password: newPwd });
    App.closeModal();
    App.toast("success", "Senha alterada! ✅", "");
  },

  showChangeEmail() {
    App.openModal(`
      <h3 style="font-size: 18px; font-weight: 900; margin-bottom: 20px; color: #F4EDE0;">
        <i class="ph ph-envelope" style="color: #FF5C4D;"></i> Alterar Email
      </h3>
      <div style="margin-bottom: 16px;">
        <div style="font-size: 11px; font-weight: 700; color: rgba(244,237,224,0.3); letter-spacing: 1.5px; margin-bottom: 8px;">NOVO EMAIL</div>
        <input type="email" id="email-new" placeholder="novo@email.com" style="width: 100%; height: 52px; padding: 0 18px; background: rgba(244,237,224,0.04); border: 1.5px solid rgba(244,237,224,0.08); border-radius: 14px; color: #F4EDE0; font-size: 15px; outline: none;">
      </div>
      <div style="margin-bottom: 24px;">
        <div style="font-size: 11px; font-weight: 700; color: rgba(244,237,224,0.3); letter-spacing: 1.5px; margin-bottom: 8px;">CONFIRMAR COM SENHA</div>
        <input type="password" id="email-pwd" placeholder="Sua senha atual" style="width: 100%; height: 52px; padding: 0 18px; background: rgba(244,237,224,0.04); border: 1.5px solid rgba(244,237,224,0.08); border-radius: 14px; color: #F4EDE0; font-size: 15px; outline: none;">
      </div>
      <div style="display: flex; gap: 12px;">
        <button class="btn btn-secondary" style="flex: 1;" onclick="App.closeModal()">Cancelar</button>
        <button class="btn btn-primary" style="flex: 1;" onclick="SettingsPage.changeEmail()"><i class="ph ph-check"></i> Salvar</button>
      </div>
    `);
  },

  async changeEmail() {
    var newEmail = ((document.getElementById("email-new") || {}).value || "").trim();
    var pwd = (document.getElementById("email-pwd") || {}).value;

    if (!newEmail) return App.toast("error", "Erro", "Preencha o novo email");
    if (!pwd) return App.toast("error", "Erro", "Confirme com sua senha");

    var userId = Api.getUserId();
    if (userId) {
      await Api.updateProfile(userId, { email: newEmail });
      this.userProfile = await Api.getProfile(userId);
    }
    App.closeModal();
    App.toast("success", "Email alterado! ✅", "");
  },

  showChangePhone() {
    App.openModal(`
      <h3 style="font-size: 18px; font-weight: 900; margin-bottom: 20px; color: #F4EDE0;">
        <i class="ph ph-phone" style="color: #FF5C4D;"></i> Alterar Telefone
      </h3>
      <div style="margin-bottom: 24px;">
        <div style="font-size: 11px; font-weight: 700; color: rgba(244,237,224,0.3); letter-spacing: 1.5px; margin-bottom: 8px;">NÚMERO</div>
        <input type="tel" id="phone-new" placeholder="+55 (00) 00000-0000" style="width: 100%; height: 52px; padding: 0 18px; background: rgba(244,237,224,0.04); border: 1.5px solid rgba(244,237,224,0.08); border-radius: 14px; color: #F4EDE0; font-size: 15px; outline: none;">
      </div>
      <div style="display: flex; gap: 12px;">
        <button class="btn btn-secondary" style="flex: 1;" onclick="App.closeModal()">Cancelar</button>
        <button class="btn btn-primary" style="flex: 1;" onclick="SettingsPage.changePhone()"><i class="ph ph-check"></i> Salvar</button>
      </div>
    `);
  },

  async changePhone() {
    var phone = ((document.getElementById("phone-new") || {}).value || "").trim();
    if (!phone) return App.toast("error", "Erro", "Preencha o número");

    var userId = Api.getUserId();
    if (userId) {
      await Api.updateProfile(userId, { phone: phone });
      this.userProfile = await Api.getProfile(userId);
    }
    App.closeModal();
    this.loadAccountData();
    App.toast("success", "Telefone alterado! ✅", "");
  },

  logoutAll() {
    App.openModal(`
      <div style="text-align: center;">
        <div style="width: 64px; height: 64px; border-radius: 50%; background: rgba(255,92,77,0.1); display: flex; align-items: center; justify-content: center; margin: 0 auto 16px;">
          <i class="ph ph-sign-out" style="font-size: 28px; color: #FF5C4D;"></i>
        </div>
        <h3 style="font-size: 18px; font-weight: 900; margin-bottom: 8px; color: #F4EDE0;">Sair de todos os dispositivos?</h3>
        <p style="color: rgba(244,237,224,0.3); font-size: 13px; margin-bottom: 24px;">Você vai precisar fazer login novamente em todos.</p>
        <div style="display: flex; gap: 12px;">
          <button class="btn btn-secondary" style="flex: 1;" onclick="App.closeModal()">Cancelar</button>
          <button class="btn btn-primary" style="flex: 1;" onclick="App.closeModal(); Api.logout();"><i class="ph ph-check"></i> Confirmar</button>
        </div>
      </div>
    `);
  },

  deleteAccount() {
    App.openModal(`
      <h3 style="font-size: 18px; font-weight: 900; margin-bottom: 12px; color: #FF5C4D;">⚠️ Excluir conta</h3>
      <p style="color: rgba(244,237,224,0.3); font-size: 13px; margin-bottom: 24px; line-height: 1.6;">
        Esta ação é <strong style="color: #F4EDE0;">irreversível</strong>.
      </p>
      <div style="margin-bottom: 20px;">
        <div style="font-size: 11px; font-weight: 700; color: rgba(244,237,224,0.3); letter-spacing: 1.5px; margin-bottom: 8px;">DIGITE "EXCLUIR" PARA CONFIRMAR</div>
        <input type="text" id="delete-confirm-input" placeholder="EXCLUIR" style="width: 100%; height: 52px; padding: 0 18px; background: rgba(244,237,224,0.04); border: 1.5px solid rgba(255,92,77,0.2); border-radius: 14px; color: #F4EDE0; font-size: 15px; outline: none;">
      </div>
      <div style="display: flex; gap: 12px;">
        <button class="btn btn-secondary" style="flex: 1;" onclick="App.closeModal()">Cancelar</button>
        <button style="flex: 1; height: 52px; border-radius: 14px; background: #FF5C4D; color: #F4EDE0; font-family: var(--font-display); font-size: 14px; font-weight: 800; border: none; cursor: pointer;" onclick="SettingsPage.confirmDelete()">Excluir permanentemente</button>
      </div>
    `);
  },

  confirmDelete() {
    var confirm = (document.getElementById("delete-confirm-input") || {}).value;
    if (confirm !== "EXCLUIR") {
      App.toast("error", "Erro", "Digite EXCLUIR para confirmar");
      return;
    }
    App.closeModal();
    Api.logout();
    App.toast("info", "Conta excluída", "Sentiremos sua falta!");
  },
};