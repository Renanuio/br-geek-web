// ═══════════════════════════════════════════
//  BR-GEEK — EDIT PROFILE PAGE
//  Página dedicada pra editar perfil
// ═══════════════════════════════════════════

const EditProfilePage = {
  user: null,
  newAvatar: null,
  newBanner: null,

  render() {
    return `
      <div style="max-width: 680px; margin: 0 auto; padding-bottom: 100px;">

        <!-- HEADER -->
        <div class="animate-fade-up" style="display: flex; align-items: center; gap: 14px; margin-bottom: 28px;">
          <a href="#/profile" style="width: 44px; height: 44px; border-radius: 14px; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.08); display: flex; align-items: center; justify-content: center; color: rgba(255,255,255,0.5); text-decoration: none;">
            <i class="ph ph-arrow-left" style="font-size: 20px;"></i>
          </a>
          <div>
            <h1 style="font-size: 24px; font-weight: 900; letter-spacing: -0.5px; color: #F4EDE0;">Editar Perfil</h1>
            <p style="color: rgba(255,255,255,0.3); font-size: 13px; margin-top: 2px;">Personalize seu perfil</p>
          </div>
        </div>

        <!-- ═══ BANNER ═══ -->
        <div class="animate-fade-up stagger-1" style="margin-bottom: 28px;">
          <div style="font-size: 11px; font-weight: 700; color: rgba(255,255,255,0.3); letter-spacing: 1.5px; margin-bottom: 10px;">BANNER DO PERFIL</div>
          <div id="ep-banner-container" style="width: 100%; height: 160px; border-radius: 18px; overflow: hidden; border: 2px dashed rgba(255,255,255,0.1); background: linear-gradient(135deg, #1a2a4a, #14213D); position: relative; cursor: pointer; transition: border-color 0.3s;"
               onclick="EditProfilePage.pickBanner()"
               onmouseover="this.style.borderColor='rgba(255,92,77,0.4)'"
               onmouseout="this.style.borderColor='rgba(255,255,255,0.1)'">
            <img id="ep-banner-img" src="" alt="" style="width: 100%; height: 100%; object-fit: cover; display: none;">
            <div id="ep-banner-ph" style="width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; flex-direction: column; gap: 8px;">
              <div style="width: 50px; height: 50px; border-radius: 14px; background: rgba(255,255,255,0.05); display: flex; align-items: center; justify-content: center;">
                <i class="ph ph-image" style="font-size: 24px; color: rgba(255,255,255,0.2);"></i>
              </div>
              <span style="font-size: 13px; color: rgba(255,255,255,0.25); font-weight: 600;">Clique para alterar o banner</span>
              <span style="font-size: 10px; color: rgba(255,255,255,0.12);">Recomendado: 1200 x 400px</span>
            </div>
            <!-- Botão de remover banner -->
            <button id="ep-banner-remove" onclick="event.stopPropagation(); EditProfilePage.removeBanner();"
              style="position: absolute; top: 10px; right: 10px; padding: 6px 14px; border-radius: 10px; background: rgba(0,0,0,0.6); border: 1px solid rgba(255,255,255,0.1); color: #FF5C4D; font-size: 11px; font-weight: 700; cursor: pointer; display: none;">
              <i class="ph ph-trash"></i> Remover
            </button>
          </div>
        </div>

        <!-- ═══ AVATAR ═══ -->
        <div class="animate-fade-up stagger-2" style="margin-bottom: 28px;">
          <div style="font-size: 11px; font-weight: 700; color: rgba(255,255,255,0.3); letter-spacing: 1.5px; margin-bottom: 10px;">FOTO DE PERFIL</div>
          <div style="display: flex; align-items: center; gap: 20px;">
            <div style="position: relative; cursor: pointer;" onclick="EditProfilePage.pickAvatar()">
              <div id="ep-avatar-wrap" style="width: 100px; height: 100px; border-radius: 50%; overflow: hidden; border: 3px solid rgba(255,92,77,0.3); background: rgba(255,255,255,0.05); box-shadow: 0 8px 32px rgba(0,0,0,0.3);">
                <img id="ep-avatar-img" src="" alt="" style="width: 100%; height: 100%; object-fit: cover;">
              </div>
              <div style="position: absolute; bottom: 0; right: 0; width: 36px; height: 36px; border-radius: 50%; background: #FF5C4D; border: 3px solid var(--bg-primary); display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 16px rgba(255,92,77,0.3);">
                <i class="ph ph-camera" style="font-size: 16px; color: #fff;"></i>
              </div>
            </div>
            <div>
              <button onclick="EditProfilePage.pickAvatar()" style="padding: 10px 20px; border-radius: 12px; background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.1); color: #F4EDE0; font-size: 13px; font-weight: 700; cursor: pointer; margin-bottom: 8px;">
                <i class="ph ph-upload-simple"></i> Enviar foto
              </button>
              <br>
              <button onclick="EditProfilePage.removeAvatar()" style="padding: 8px 16px; border-radius: 10px; background: none; border: none; color: rgba(255,255,255,0.25); font-size: 12px; font-weight: 600; cursor: pointer;">
                <i class="ph ph-trash"></i> Remover
              </button>
              <div style="font-size: 10px; color: rgba(255,255,255,0.15); margin-top: 4px;">JPG ou PNG. Máximo 2MB.</div>
            </div>
          </div>
        </div>

        <!-- ═══ INFORMAÇÕES ═══ -->
        <div class="animate-fade-up stagger-3" style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06); border-radius: 20px; padding: 28px; margin-bottom: 20px;">
          <h3 style="font-size: 16px; font-weight: 800; color: #F4EDE0; margin-bottom: 24px; display: flex; align-items: center; gap: 8px;">
            <i class="ph ph-pencil-simple" style="color: #FF5C4D; font-size: 20px;"></i> Informações Pessoais
          </h3>

          <!-- Nome -->
          <div style="margin-bottom: 20px;">
            <div style="font-size: 11px; font-weight: 700; color: rgba(255,255,255,0.3); letter-spacing: 1.5px; margin-bottom: 8px;">NOME COMPLETO</div>
            <input type="text" id="ep-name" placeholder="Seu nome" style="width: 100%; height: 52px; padding: 0 18px; background: rgba(255,255,255,0.04); border: 1.5px solid rgba(255,255,255,0.08); border-radius: 14px; color: #F4EDE0; font-size: 15px; outline: none; transition: border-color 0.3s;"
                   onfocus="this.style.borderColor='rgba(255,92,77,0.4)'" onblur="this.style.borderColor='rgba(255,255,255,0.08)'">
          </div>

          <!-- Username -->
          <div style="margin-bottom: 20px;">
            <div style="font-size: 11px; font-weight: 700; color: rgba(255,255,255,0.3); letter-spacing: 1.5px; margin-bottom: 8px;">USERNAME</div>
            <div style="display: flex; align-items: center; height: 52px; padding: 0 18px; background: rgba(255,255,255,0.04); border: 1.5px solid rgba(255,255,255,0.08); border-radius: 14px; transition: border-color 0.3s;"
                 onfocusin="this.style.borderColor='rgba(255,92,77,0.4)'" onfocusout="this.style.borderColor='rgba(255,255,255,0.08)'">
              <span style="color: rgba(255,255,255,0.25); margin-right: 4px; font-weight: 700; font-size: 15px;">@</span>
              <input type="text" id="ep-username" placeholder="username" style="flex: 1; height: 100%; background: none; border: none; outline: none; color: #F4EDE0; font-size: 15px;">
            </div>
          </div>

          <!-- Bio -->
          <div style="margin-bottom: 20px;">
            <div style="font-size: 11px; font-weight: 700; color: rgba(255,255,255,0.3); letter-spacing: 1.5px; margin-bottom: 8px;">BIO</div>
            <textarea id="ep-bio" placeholder="Fale sobre você..." maxlength="200" style="width: 100%; min-height: 100px; padding: 14px 18px; background: rgba(255,255,255,0.04); border: 1.5px solid rgba(255,255,255,0.08); border-radius: 14px; color: #F4EDE0; font-size: 14px; outline: none; resize: vertical; font-family: var(--font-display); transition: border-color 0.3s;"
                      onfocus="this.style.borderColor='rgba(255,92,77,0.4)'" onblur="this.style.borderColor='rgba(255,255,255,0.08)'"
                      oninput="document.getElementById('ep-bio-count').textContent = this.value.length + '/200'"></textarea>
            <div id="ep-bio-count" style="font-size: 10px; color: rgba(255,255,255,0.2); margin-top: 4px; text-align: right;">0/200</div>
          </div>

          <!-- Data de nascimento -->
          <div style="margin-bottom: 20px;">
            <div style="font-size: 11px; font-weight: 700; color: rgba(255,255,255,0.3); letter-spacing: 1.5px; margin-bottom: 8px;">DATA DE NASCIMENTO</div>
            <input type="date" id="ep-birthdate" style="width: 100%; height: 52px; padding: 0 18px; background: rgba(255,255,255,0.04); border: 1.5px solid rgba(255,255,255,0.08); border-radius: 14px; color: #F4EDE0; font-size: 15px; outline: none; cursor: pointer;">
          </div>

          <!-- País -->
          <div>
            <div style="font-size: 11px; font-weight: 700; color: rgba(255,255,255,0.3); letter-spacing: 1.5px; margin-bottom: 8px;">PAÍS</div>
            <select id="ep-country" style="width: 100%; height: 52px; padding: 0 18px; background: rgba(255,255,255,0.04); border: 1.5px solid rgba(255,255,255,0.08); border-radius: 14px; color: #F4EDE0; font-size: 15px; outline: none; cursor: pointer; appearance: none;">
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
        </div>

        <!-- ═══ BOTÃO SALVAR ═══ -->
        <div class="animate-fade-up stagger-4">
          <button id="ep-save-btn" onclick="EditProfilePage.save()" style="
            width: 100%; height: 56px; border-radius: 16px;
            background: linear-gradient(135deg, #FF5C4D, #FF7A6B);
            color: #fff; font-family: var(--font-display); font-size: 15px; font-weight: 800;
            border: none; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px;
            box-shadow: 0 8px 30px rgba(255,92,77,0.3); letter-spacing: 0.5px; text-transform: uppercase;
            transition: all 0.3s;
          " onmouseover="this.style.transform='translateY(-2px)'; this.style.boxShadow='0 12px 40px rgba(255,92,77,0.4)'"
             onmouseout="this.style.transform=''; this.style.boxShadow='0 8px 30px rgba(255,92,77,0.3)'">
            <i class="ph ph-check-circle" style="font-size: 20px;"></i> Salvar Alterações
          </button>
        </div>
      </div>
    `;
  },

  // ═══════════════════════════════════════
  //  INIT
  // ═══════════════════════════════════════

  async init() {
    var userId = Api.getUserId();
    if (!userId) { window.location.hash = "#/login"; return; }

    this.user = await Api.getProfile(userId);
    if (!this.user) return;

    this.populateFields(this.user);
  },

  populateFields(p) {
    // Nome
    var nameEl = document.getElementById("ep-name");
    if (nameEl) nameEl.value = p.name || "";

    // Username
    var userEl = document.getElementById("ep-username");
    if (userEl) userEl.value = (p.username || "").replace("@", "");

    // Bio
    var bioEl = document.getElementById("ep-bio");
    if (bioEl) bioEl.value = p.bio || "";
    var bioCount = document.getElementById("ep-bio-count");
    if (bioCount) bioCount.textContent = (p.bio || "").length + "/200";

    // Data
    var birthEl = document.getElementById("ep-birthdate");
    if (birthEl) birthEl.value = p.birth_date || "";

    // País
    var countryEl = document.getElementById("ep-country");
    if (countryEl) countryEl.value = p.country || "BR";

    // Avatar
    var avatarImg = document.getElementById("ep-avatar-img");
    if (avatarImg) {
      if (p.avatar) {
        avatarImg.src = p.avatar.startsWith("data:") ? p.avatar : Utils.safeImage(p.avatar);
      } else {
        avatarImg.src = "https://api.dicebear.com/9.x/adventurer/svg?seed=geek";
      }
    }

    // Banner
    var bannerImg = document.getElementById("ep-banner-img");
    var bannerPh = document.getElementById("ep-banner-ph");
    var bannerRemove = document.getElementById("ep-banner-remove");

    if (bannerImg && p.banner) {
      bannerImg.src = p.banner.startsWith("data:") ? p.banner : Utils.safeImage(p.banner);
      bannerImg.style.display = "block";
      if (bannerPh) bannerPh.style.display = "none";
      if (bannerRemove) bannerRemove.style.display = "block";
    }
  },

  // ═══════════════════════════════════════
  //  PICK AVATAR
  // ═══════════════════════════════════════

  pickAvatar() {
    var input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.onchange = function(e) {
      var file = e.target.files[0];
      if (!file) return;
      if (file.size > 2 * 1024 * 1024) {
        App.toast("error", "Muito grande", "Máximo 2MB");
        return;
      }

      var reader = new FileReader();
      reader.onload = function(ev) {
        var dataUrl = ev.target.result;
        EditProfilePage.newAvatar = dataUrl;

        // Preview imediato
        var avatarImg = document.getElementById("ep-avatar-img");
        if (avatarImg) avatarImg.src = dataUrl;

        App.toast("info", "Foto selecionada", "Clique em Salvar para confirmar");
      };
      reader.readAsDataURL(file);
    };
    input.click();
  },

  removeAvatar() {
    this.newAvatar = "";
    var avatarImg = document.getElementById("ep-avatar-img");
    if (avatarImg) avatarImg.src = "https://api.dicebear.com/9.x/adventurer/svg?seed=geek";
    App.toast("info", "Foto removida", "Clique em Salvar para confirmar");
  },

  // ═══════════════════════════════════════
  //  PICK BANNER
  // ═══════════════════════════════════════

  pickBanner() {
    var input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.onchange = function(e) {
      var file = e.target.files[0];
      if (!file) return;
      if (file.size > 5 * 1024 * 1024) {
        App.toast("error", "Muito grande", "Máximo 5MB");
        return;
      }

      var reader = new FileReader();
      reader.onload = function(ev) {
        var dataUrl = ev.target.result;
        EditProfilePage.newBanner = dataUrl;

        // Preview imediato
        var bannerImg = document.getElementById("ep-banner-img");
        var bannerPh = document.getElementById("ep-banner-ph");
        var bannerRemove = document.getElementById("ep-banner-remove");

        if (bannerImg) {
          bannerImg.src = dataUrl;
          bannerImg.style.display = "block";
        }
        if (bannerPh) bannerPh.style.display = "none";
        if (bannerRemove) bannerRemove.style.display = "block";

        App.toast("info", "Banner selecionado", "Clique em Salvar para confirmar");
      };
      reader.readAsDataURL(file);
    };
    input.click();

        // Depois de salvar no banco com sucesso:
    if (!result.error) {
      // Força atualização
      localStorage.setItem("brgeek_user_avatar", newAvatarUrl);
      localStorage.setItem("brgeek_user_banner", newBannerUrl);

      // Atualiza topbar
      if (typeof App !== "undefined" && App.updateTopbarAvatar) {
        App.updateTopbarAvatar();
      }

      App.toast("success", "Perfil atualizado!", "");
    }
  },

  removeBanner() {
    this.newBanner = "";
    var bannerImg = document.getElementById("ep-banner-img");
    var bannerPh = document.getElementById("ep-banner-ph");
    var bannerRemove = document.getElementById("ep-banner-remove");

    if (bannerImg) bannerImg.style.display = "none";
    if (bannerPh) bannerPh.style.display = "flex";
    if (bannerRemove) bannerRemove.style.display = "none";

    App.toast("info", "Banner removido", "Clique em Salvar para confirmar");
  },

  // ═══════════════════════════════════════
  //  SAVE
  // ═══════════════════════════════════════

   async save() {
    var userId = Api.getUserId();
    if (!userId) return;

    var name = ((document.getElementById("ep-name") || {}).value || "").trim();
    var username = ((document.getElementById("ep-username") || {}).value || "").trim().replace("@", "");
    var bio = ((document.getElementById("ep-bio") || {}).value || "").trim();
    var birthdate = (document.getElementById("ep-birthdate") || {}).value;
    var country = (document.getElementById("ep-country") || {}).value;

    if (!name) { App.toast("error", "Erro", "Preencha seu nome"); return; }
    if (!username) { App.toast("error", "Erro", "Escolha um username"); return; }

    var btn = document.getElementById("ep-save-btn");
    if (btn) {
      btn.disabled = true;
      btn.innerHTML = '<i class="ph ph-spinner" style="font-size: 20px; animation: spin 1s linear infinite;"></i> Salvando...';
    }

    try {
      // ═══ DADOS DE TEXTO (sempre funciona) ═══
      var textUpdates = {
        name: name,
        username: "@" + username,
        bio: bio,
        birth_date: birthdate,
        country: country,
      };

      console.log("[EDIT] Salvando dados de texto...");
      var textResult = await Api.updateProfile(userId, textUpdates);
      console.log("[EDIT] Texto resultado:", textResult);

      // ═══ AVATAR (salva no localStorage + tenta banco) ═══
      if (this.newAvatar !== null) {
        console.log("[EDIT] Salvando avatar, tamanho:", this.newAvatar.length);

        // Salva no localStorage PRIMEIRO (sempre funciona)
        if (this.newAvatar === "") {
          localStorage.removeItem("brgeek_user_avatar");
        } else {
          localStorage.setItem("brgeek_user_avatar", this.newAvatar);
        }

        // Tenta salvar no banco (pode falhar se for muito grande)
        try {
          var avatarResult = await Api.updateProfile(userId, { avatar: this.newAvatar });
          console.log("[EDIT] Avatar no banco resultado:", avatarResult);
        } catch (avatarErr) {
          console.warn("[EDIT] Avatar NÃO salvou no banco (usando localStorage):", avatarErr.message);
        }

        if (typeof App !== "undefined" && App.updateTopbarAvatar) App.updateTopbarAvatar();
      }

      // ═══ BANNER (salva no localStorage + tenta banco) ═══
      if (this.newBanner !== null) {
        console.log("[EDIT] Salvando banner, tamanho:", this.newBanner.length);

        // Salva no localStorage PRIMEIRO (sempre funciona)
        if (this.newBanner === "") {
          localStorage.removeItem("brgeek_user_banner");
        } else {
          localStorage.setItem("brgeek_user_banner", this.newBanner);
        }

        // Tenta salvar no banco (pode falhar se for muito grande)
        try {
          var bannerResult = await Api.updateProfile(userId, { banner: this.newBanner });
          console.log("[EDIT] Banner no banco resultado:", bannerResult);
        } catch (bannerErr) {
          console.warn("[EDIT] Banner NÃO salvou no banco (usando localStorage):", bannerErr.message);
        }
      }

      // ═══ MARCA UPLOAD RECENTE ═══
      localStorage.setItem("brgeek_just_uploaded", Date.now().toString());

      // Limpa cache
      if (typeof EquippedRenderer !== "undefined") {
        EquippedRenderer.clear();
      }

      this.newAvatar = null;
      this.newBanner = null;

      App.toast("success", "Perfil salvo! ✅", "");

      setTimeout(function() {
        window.location.hash = "#/profile";
      }, 800);

    } catch (e) {
      console.error("[EDIT PROFILE] Erro:", e);
      App.toast("error", "Erro ao salvar", e.message || "Tente novamente");
    }

    if (btn) {
      btn.disabled = false;
      btn.innerHTML = '<i class="ph ph-check-circle" style="font-size: 20px;"></i> Salvar Alterações';
    }
  },
};