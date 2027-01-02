// ═══════════════════════════════════════════════════════════════
//  BR-GEEK — RECUPERAÇÃO DE SENHA (Supabase Auth) — CORRIGIDO
//  Esqueci senha → Email → Link → Nova senha
// ═══════════════════════════════════════════════════════════════

const AuthRecovery = {

  _recoverySession: null,

  // ═══════════════════════════════════════
  //  DETECTA SE VEIO DE LINK DE RECUPERAÇÃO
  //  Chamar no início do app.js ANTES do router
  // ═══════════════════════════════════════

  async detectRecoveryFromURL() {
    // O Supabase coloca os tokens na URL assim:
    // https://site.com/#access_token=xxx&expires_in=3600&refresh_token=yyy&token_type=bearer&type=recovery
    // OU assim:
    // https://site.com/#error=access_denied&error_code=otp_expired&error_description=Email+link+is+invalid+or+has+expired

    var fullURL = window.location.href;
    console.log("[RECOVERY] URL completa:", fullURL);

    // Verifica se tem tokens de recovery na URL
    var hashPart = window.location.hash || "";
    var searchPart = window.location.search || "";
    var fullParams = hashPart + searchPart;

    // ═══ CASO 1: Link com ERRO ═══
    if (fullParams.indexOf("error=") >= 0 || fullParams.indexOf("error_code=") >= 0) {
      console.log("[RECOVERY] Link de recuperação com erro!");

      // Limpa a URL
      window.history.replaceState(null, "", window.location.pathname);

      // Mostra erro
      setTimeout(function() {
        App.toast("error", "Link expirado", "Solicite um novo link de recuperação");
        AuthRecovery.showLinkExpiredPage();
      }, 500);
      return true;
    }

    // ═══ CASO 2: Link com TOKEN DE RECOVERY ═══
    if (fullParams.indexOf("type=recovery") >= 0 || fullParams.indexOf("access_token=") >= 0) {
      console.log("[RECOVERY] Detectado token de recovery na URL!");

      try {
        // O Supabase JS client detecta automaticamente os tokens na URL
        // e cria uma sessão. Mas precisamos esperar um pouco.

        // Força o client a processar os tokens da URL
        var sessionResult = await window.supabase.auth.getSession();
        console.log("[RECOVERY] Sessão após processar URL:", sessionResult);

        if (sessionResult.data && sessionResult.data.session) {
          this._recoverySession = sessionResult.data.session;
          console.log("[RECOVERY] ✅ Sessão de recovery criada!");

          // Limpa a URL (remove os tokens feios)
          window.history.replaceState(null, "", window.location.pathname);

          // Mostra a tela de nova senha
          setTimeout(function() {
            AuthRecovery.renderResetPasswordPage();
          }, 300);
          return true;
        } else {
          // Tenta extrair o token manualmente
          console.log("[RECOVERY] Tentando extrair token manualmente...");
          var tokens = this.extractTokensFromURL(fullURL);

          if (tokens.access_token) {
            // Define a sessão manualmente
            var setResult = await window.supabase.auth.setSession({
              access_token: tokens.access_token,
              refresh_token: tokens.refresh_token || ""
            });
            console.log("[RECOVERY] setSession resultado:", setResult);

            if (setResult.data && setResult.data.session) {
              this._recoverySession = setResult.data.session;
              window.history.replaceState(null, "", window.location.pathname);
              setTimeout(function() {
                AuthRecovery.renderResetPasswordPage();
              }, 300);
              return true;
            }
          }

          console.error("[RECOVERY] Não conseguiu criar sessão com os tokens");
          window.history.replaceState(null, "", window.location.pathname);
          setTimeout(function() {
            AuthRecovery.showLinkExpiredPage();
          }, 500);
          return true;
        }
      } catch (e) {
        console.error("[RECOVERY] Erro ao processar tokens:", e);
        window.history.replaceState(null, "", window.location.pathname);
        setTimeout(function() {
          AuthRecovery.showLinkExpiredPage();
        }, 500);
        return true;
      }
    }

    return false; // Não é link de recovery
  },

  // ═══ Extrai tokens manualmente da URL ═══
  extractTokensFromURL: function(url) {
    var result = { access_token: "", refresh_token: "", type: "" };

    // Procura no hash
    var hash = url.split("#")[1] || "";
    if (hash) {
      // Pode ter #access_token=xxx&refresh_token=yyy&type=recovery
      // Ou #/reset-password?access_token=xxx
      var paramString = hash;

      // Remove caminho de rota se tiver (ex: /reset-password?)
      if (paramString.indexOf("?") >= 0) {
        paramString = paramString.split("?")[1];
      } else if (paramString.indexOf("/") === 0) {
        // É uma rota tipo #/algo, procura params depois
        var parts = paramString.split("?");
        if (parts[1]) paramString = parts[1];
        else paramString = "";
      }

      if (paramString) {
        var params = new URLSearchParams(paramString);
        result.access_token = params.get("access_token") || "";
        result.refresh_token = params.get("refresh_token") || "";
        result.type = params.get("type") || "";
      }
    }

    // Procura no query string também
    var search = url.split("?")[1] || "";
    if (search && !result.access_token) {
      var searchClean = search.split("#")[0];
      var searchParams = new URLSearchParams(searchClean);
      if (!result.access_token) result.access_token = searchParams.get("access_token") || "";
      if (!result.refresh_token) result.refresh_token = searchParams.get("refresh_token") || "";
      if (!result.type) result.type = searchParams.get("type") || "";
    }

    console.log("[RECOVERY] Tokens extraídos:", {
      hasAccessToken: !!result.access_token,
      hasRefreshToken: !!result.refresh_token,
      type: result.type
    });

    return result;
  },

  // ═══════════════════════════════════════
  //  PÁGINA DE LINK EXPIRADO
  // ═══════════════════════════════════════

  showLinkExpiredPage() {
    var container = document.getElementById("app-content") || document.querySelector(".page-container") || document.body;
    container.innerHTML = `
      <div style="min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 20px; background: #0a0a0a;">
        <div style="max-width: 420px; width: 100%; text-align: center;">
          <div style="width: 80px; height: 80px; border-radius: 24px; background: rgba(255,92,77,0.12); display: flex; align-items: center; justify-content: center; margin: 0 auto 20px;">
            <i class="ph ph-warning-circle" style="font-size: 40px; color: #FF5C4D;"></i>
          </div>
          <div style="font-size: 22px; font-weight: 900; color: #F4EDE0; margin-bottom: 8px;">Link inválido ou expirado</div>
          <div style="font-size: 14px; color: rgba(244,237,224,0.4); margin-bottom: 28px; line-height: 1.6;">
            O link de recuperação pode ter expirado.<br>
            Solicite um novo link de recuperação.
          </div>
          <button onclick="window.location.hash = '#/login'; setTimeout(function(){ AuthRecovery.openForgotPassword(); }, 500);" style="
            width: 100%; padding: 16px; border: none; border-radius: 14px;
            background: linear-gradient(135deg, #FFB84D, #E8A33D);
            color: #0C1528; font-size: 16px; font-weight: 800;
            cursor: pointer; display: flex;
            align-items: center; justify-content: center; gap: 10px;
            margin-bottom: 12px;
          ">
            <i class="ph ph-arrow-clockwise" style="font-size: 20px;"></i>
            Solicitar Novo Link
          </button>
          <button onclick="window.location.hash = '#/login';" style="
            width: 100%; padding: 16px; border: 1px solid rgba(255,255,255,0.1); border-radius: 14px;
            background: rgba(255,255,255,0.04);
            color: rgba(244,237,224,0.5); font-size: 14px; font-weight: 700;
            cursor: pointer; display: flex;
            align-items: center; justify-content: center; gap: 10px;
          ">
            <i class="ph ph-arrow-left" style="font-size: 18px;"></i>
            Voltar para o Login
          </button>
        </div>
      </div>
    `;
  },

  // ═══════════════════════════════════════
  //  ETAPA 1: Modal "Esqueci minha senha"
  // ═══════════════════════════════════════
  openForgotPassword() {
    App.openModal("Recuperar Senha", `
      <style>
        .recovery-icon {
          width: 80px; height: 80px; border-radius: 24px;
          background: rgba(255, 184, 77, 0.12);
          display: flex; align-items: center; justify-content: center;
          margin: 0 auto 20px;
        }
        .recovery-title {
          font-size: 22px; font-weight: 900; color: #F4EDE0;
          text-align: center; margin-bottom: 8px;
        }
        .recovery-desc {
          font-size: 14px; color: rgba(244, 237, 224, 0.4);
          text-align: center; margin-bottom: 28px;
          line-height: 1.6;
        }
        .recovery-input-group { margin-bottom: 20px; }
        .recovery-label {
          font-size: 11px; font-weight: 700;
          color: rgba(244, 237, 224, 0.4);
          text-transform: uppercase; letter-spacing: 0.5px;
          margin-bottom: 8px; display: block;
        }
        .recovery-input {
          width: 100%; padding: 16px 18px;
          background: rgba(255, 255, 255, 0.06);
          border: 2px solid rgba(255, 255, 255, 0.1);
          border-radius: 14px;
          color: #F4EDE0; font-size: 16px;
          font-family: var(--font-display);
          outline: none; box-sizing: border-box;
          transition: all 0.25s ease;
        }
        .recovery-input:focus {
          border-color: #FFB84D;
          background: rgba(255, 184, 77, 0.05);
          box-shadow: 0 0 0 4px rgba(255, 184, 77, 0.1);
        }
        .recovery-input::placeholder { color: rgba(244, 237, 224, 0.15); }
        .recovery-btn {
          width: 100%; padding: 18px;
          border: none; border-radius: 14px;
          background: linear-gradient(135deg, #FFB84D, #E8A33D);
          color: #0C1528; font-size: 16px; font-weight: 800;
          cursor: pointer; display: flex;
          align-items: center; justify-content: center; gap: 10px;
          transition: all 0.3s;
          box-shadow: 0 8px 32px rgba(255, 184, 77, 0.25);
          margin-top: 8px;
        }
        .recovery-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 14px 44px rgba(255, 184, 77, 0.35);
        }
        .recovery-btn:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }
        .recovery-back { text-align: center; margin-top: 20px; }
        .recovery-back a {
          color: rgba(244, 237, 224, 0.35);
          font-size: 13px; cursor: pointer;
          text-decoration: underline; text-underline-offset: 3px;
          transition: color 0.2s;
        }
        .recovery-back a:hover { color: #FFB84D; }
      </style>

      <div id="recovery-step-email">
        <div class="recovery-icon">
          <i class="ph ph-key" style="font-size: 40px; color: #FFB84D;"></i>
        </div>
        <div class="recovery-title">Esqueceu sua senha?</div>
        <div class="recovery-desc">
          Digite seu e-mail e enviaremos um link<br>para você criar uma nova senha.
        </div>
        <div class="recovery-input-group">
          <label class="recovery-label">E-mail</label>
          <input class="recovery-input" id="recovery-email" type="email"
            placeholder="seu@email.com" autocomplete="email">
        </div>
        <button class="recovery-btn" id="recovery-send-btn"
          onclick="AuthRecovery.sendResetEmail()">
          <i class="ph ph-paper-plane-tilt" style="font-size: 20px;"></i>
          Enviar Link de Recuperação
        </button>
        <div class="recovery-back">
          <a onclick="App.closeModal()">← Voltar para o login</a>
        </div>
      </div>

      <div id="recovery-step-success" style="display: none;">
        <div style="text-align: center; padding: 20px 0;">
          <div style="width: 80px; height: 80px; border-radius: 50%; background: rgba(46, 204, 113, 0.12); display: flex; align-items: center; justify-content: center; margin: 0 auto 20px;">
            <i class="ph ph-envelope-open" style="font-size: 36px; color: #2ECC71;"></i>
          </div>
          <div class="recovery-title" style="font-size: 20px;">E-mail enviado!</div>
          <div class="recovery-desc">
            Se existir uma conta com esse e-mail,<br>você receberá o link de recuperação em instantes.
            <br><br>
            <span style="font-size: 12px; color: rgba(244,237,224,0.25);">Não esqueça de verificar a caixa de spam.</span>
          </div>
          <button class="recovery-btn" onclick="App.closeModal()"
            style="background: rgba(255,255,255,0.06); color: #F4EDE0; box-shadow: none;">
            <i class="ph ph-arrow-left" style="font-size: 20px;"></i>
            Voltar para o Login
          </button>
        </div>
      </div>
    `);
  },

  // ═══════════════════════════════════════
  //  ETAPA 2: Envia e-mail de recuperação
  // ═══════════════════════════════════════
  async sendResetEmail() {
    const emailInput = document.getElementById("recovery-email");
    const btn = document.getElementById("recovery-send-btn");
    const email = emailInput?.value?.trim();

    if (!email || !email.includes("@")) {
      App.toast("warning", "E-mail inválido", "Digite um e-mail válido");
      emailInput?.focus();
      return;
    }

    if (btn) {
      btn.disabled = true;
      btn.innerHTML = '<div style="width:22px;height:22px;border:2.5px solid rgba(0,0,0,0.2);border-top-color:#0C1528;border-radius:50%;animation:spin 0.8s linear infinite;"></div> Enviando...';
    }

    try {
      console.log("[RECOVERY] Enviando e-mail para:", email);

      // ✅ CORRIGIDO: redirectTo aponta pro origin SEM hash route
      // O Supabase vai colocar os tokens no hash automaticamente
      // e o detectRecoveryFromURL() vai capturar
      const { data, error } = await window.supabase.auth.resetPasswordForEmail(email, {
        redirectTo: window.location.origin,
      });

      if (error) {
        console.error("[RECOVERY] Erro:", error);

        if (error.message?.includes("rate limit") || error.status === 429) {
          App.toast("warning", "Muitas tentativas", "Aguarde alguns minutos e tente de novo");
        } else if (error.message?.includes("invalid") || error.message?.includes("not found")) {
          this.showSuccess();
          return;
        } else {
          App.toast("error", "Erro", error.message || "Não foi possível enviar o e-mail");
        }

        if (btn) {
          btn.disabled = false;
          btn.innerHTML = '<i class="ph ph-paper-plane-tilt" style="font-size: 20px;"></i> Enviar Link de Recuperação';
        }
        return;
      }

      console.log("[RECOVERY] E-mail enviado com sucesso!");
      this.showSuccess();

    } catch (e) {
      console.error("[RECOVERY] Erro:", e);
      App.toast("error", "Erro", "Não foi possível enviar o e-mail");
      if (btn) {
        btn.disabled = false;
        btn.innerHTML = '<i class="ph ph-paper-plane-tilt" style="font-size: 20px;"></i> Enviar Link de Recuperação';
      }
    }
  },

  showSuccess() {
    const stepEmail = document.getElementById("recovery-step-email");
    const stepSuccess = document.getElementById("recovery-step-success");
    if (stepEmail) stepEmail.style.display = "none";
    if (stepSuccess) stepSuccess.style.display = "block";
    App.toast("success", "E-mail enviado!", "Verifique sua caixa de entrada");
  },

  // ═══════════════════════════════════════
  //  ETAPA 3: Página de redefinir senha
  // ═══════════════════════════════════════
  async renderResetPasswordPage() {
    var container = document.getElementById("app-content") || document.querySelector(".page-container") || document.body;

    // Verifica se tem sessão (do recovery ou normal)
    var hasSession = false;
    try {
      if (this._recoverySession) {
        hasSession = true;
        console.log("[RECOVERY] Usando sessão de recovery salva");
      } else {
        var sessionResult = await window.supabase.auth.getSession();
        hasSession = !!(sessionResult.data && sessionResult.data.session);
        console.log("[RECOVERY] Sessão do getSession:", hasSession);
      }
    } catch (e) {
      console.error("[RECOVERY] Erro ao verificar sessão:", e);
    }

    if (!hasSession) {
      this.showLinkExpiredPage();
      return;
    }

    // Tem sessão — mostra formulário de nova senha
    container.innerHTML = `
      <div style="min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 20px; background: #0a0a0a;">
        <div style="max-width: 420px; width: 100%;">
          <div style="width: 80px; height: 80px; border-radius: 24px; background: rgba(46,204,113,0.12); display: flex; align-items: center; justify-content: center; margin: 0 auto 20px;">
            <i class="ph ph-lock-key-open" style="font-size: 40px; color: #2ECC71;"></i>
          </div>
          <div style="font-size: 24px; font-weight: 900; color: #F4EDE0; text-align: center; margin-bottom: 8px;">Criar Nova Senha</div>
          <div style="font-size: 14px; color: rgba(244,237,224,0.4); text-align: center; margin-bottom: 32px; line-height: 1.6;">Escolha uma senha forte para proteger sua conta.</div>

          <div style="margin-bottom: 18px;">
            <label style="font-size: 11px; font-weight: 700; color: rgba(244,237,224,0.4); text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 8px; display: block;">Nova Senha</label>
            <div style="position: relative;">
              <input id="new-password" type="password" placeholder="Mínimo 6 caracteres" autocomplete="new-password"
                style="width: 100%; padding: 16px 48px 16px 18px; background: rgba(255,255,255,0.06); border: 2px solid rgba(255,255,255,0.1); border-radius: 14px; color: #F4EDE0; font-size: 16px; font-family: var(--font-display); outline: none; box-sizing: border-box; transition: all 0.25s;"
                onfocus="this.style.borderColor='#2ECC71'; this.style.boxShadow='0 0 0 4px rgba(46,204,113,0.1)';"
                onblur="this.style.borderColor='rgba(255,255,255,0.1)'; this.style.boxShadow='none';">
              <button onclick="AuthRecovery.togglePasswordVisibility('new-password', this)" style="position: absolute; right: 12px; top: 50%; transform: translateY(-50%); background: none; border: none; color: rgba(244,237,224,0.3); font-size: 20px; cursor: pointer; padding: 4px;">
                <i class="ph ph-eye"></i>
              </button>
            </div>
          </div>

          <div style="margin-bottom: 24px;">
            <label style="font-size: 11px; font-weight: 700; color: rgba(244,237,224,0.4); text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 8px; display: block;">Confirmar Nova Senha</label>
            <div style="position: relative;">
              <input id="confirm-password" type="password" placeholder="Digite a senha novamente" autocomplete="new-password"
                style="width: 100%; padding: 16px 48px 16px 18px; background: rgba(255,255,255,0.06); border: 2px solid rgba(255,255,255,0.1); border-radius: 14px; color: #F4EDE0; font-size: 16px; font-family: var(--font-display); outline: none; box-sizing: border-box; transition: all 0.25s;"
                onfocus="this.style.borderColor='#2ECC71'; this.style.boxShadow='0 0 0 4px rgba(46,204,113,0.1)';"
                onblur="this.style.borderColor='rgba(255,255,255,0.1)'; this.style.boxShadow='none';">
              <button onclick="AuthRecovery.togglePasswordVisibility('confirm-password', this)" style="position: absolute; right: 12px; top: 50%; transform: translateY(-50%); background: none; border: none; color: rgba(244,237,224,0.3); font-size: 20px; cursor: pointer; padding: 4px;">
                <i class="ph ph-eye"></i>
              </button>
            </div>
          </div>

          <div id="password-strength" style="margin-bottom: 24px;"></div>

          <button id="reset-password-btn" onclick="AuthRecovery.submitNewPassword()" style="width: 100%; padding: 18px; border: none; border-radius: 14px; background: linear-gradient(135deg, #2ECC71, #27AE60); color: #fff; font-size: 16px; font-weight: 800; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 10px; box-shadow: 0 8px 32px rgba(46,204,113,0.25); transition: all 0.3s;">
            <i class="ph ph-check-circle" style="font-size: 20px;"></i>
            Salvar Nova Senha
          </button>

          <div style="text-align: center; margin-top: 20px;">
            <a onclick="window.location.hash = '#/login';" style="color: rgba(244,237,224,0.35); font-size: 13px; cursor: pointer; text-decoration: underline; text-underline-offset: 3px;">← Voltar para o login</a>
          </div>
        </div>
      </div>
    `;

    var newPassInput = document.getElementById("new-password");
    if (newPassInput) {
      newPassInput.addEventListener("input", function() {
        AuthRecovery.updatePasswordStrength(this.value);
      });
    }
  },

  togglePasswordVisibility(inputId, btn) {
    const input = document.getElementById(inputId);
    if (!input) return;
    const isPassword = input.type === "password";
    input.type = isPassword ? "text" : "password";
    const icon = btn.querySelector("i");
    if (icon) icon.className = isPassword ? "ph ph-eye-slash" : "ph ph-eye";
  },

  updatePasswordStrength(password) {
    const container = document.getElementById("password-strength");
    if (!container) return;
    if (!password) { container.innerHTML = ""; return; }

    let score = 0;
    if (password.length >= 6) score++;
    if (password.length >= 10) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    let label, color;
    if (score <= 1) { label = "Fraca"; color = "#FF5C4D"; }
    else if (score <= 2) { label = "Razoável"; color = "#FFB84D"; }
    else if (score <= 3) { label = "Boa"; color = "#3B82F6"; }
    else { label = "Forte"; color = "#2ECC71"; }

    const percentage = Math.min((score / 5) * 100, 100);
    container.innerHTML = `
      <div style="display: flex; align-items: center; gap: 10px;">
        <div style="flex: 1; height: 4px; background: rgba(255,255,255,0.08); border-radius: 4px; overflow: hidden;">
          <div style="width: ${percentage}%; height: 100%; background: ${color}; border-radius: 4px; transition: all 0.3s;"></div>
        </div>
        <div style="font-size: 11px; font-weight: 700; color: ${color}; min-width: 60px; text-align: right;">${label}</div>
      </div>
    `;
  },

  // ═══════════════════════════════════════
  //  ETAPA 4: Salva a nova senha
  // ═══════════════════════════════════════
  async submitNewPassword() {
    const newPass = document.getElementById("new-password")?.value || "";
    const confirmPass = document.getElementById("confirm-password")?.value || "";
    const btn = document.getElementById("reset-password-btn");

    if (!newPass || newPass.length < 6) {
      App.toast("warning", "Senha muito curta", "A senha precisa ter pelo menos 6 caracteres");
      return;
    }
    if (newPass !== confirmPass) {
      App.toast("warning", "Senhas não conferem", "As duas senhas precisam ser iguais");
      return;
    }

    if (btn) {
      btn.disabled = true;
      btn.innerHTML = '<div style="width:22px;height:22px;border:2.5px solid rgba(255,255,255,0.3);border-top-color:#fff;border-radius:50%;animation:spin 0.8s linear infinite;"></div> Salvando...';
    }

    try {
      console.log("[RECOVERY] Salvando nova senha...");
      const { data, error } = await window.supabase.auth.updateUser({ password: newPass });

      if (error) {
        console.error("[RECOVERY] Erro ao salvar:", error);
        if (error.message?.includes("same")) {
          App.toast("warning", "Senha igual", "Escolha uma senha diferente da atual");
        } else if (error.message?.includes("weak") || error.message?.includes("short")) {
          App.toast("warning", "Senha fraca", "Use pelo menos 6 caracteres com letras e números");
        } else if (error.message?.includes("expired") || error.message?.includes("invalid")) {
          App.toast("error", "Sessão expirada", "Solicite um novo link de recuperação");
          setTimeout(() => { window.location.hash = "#/login"; }, 2000);
        } else {
          App.toast("error", "Erro", error.message || "Não foi possível salvar a senha");
        }
        if (btn) { btn.disabled = false; btn.innerHTML = '<i class="ph ph-check-circle" style="font-size: 20px;"></i> Salvar Nova Senha'; }
        return;
      }

      console.log("[RECOVERY] Senha alterada com sucesso!");
      App.toast("success", "Senha alterada!", "Faça login com sua nova senha");
      this._recoverySession = null;

      // Tela de sucesso
      var container = document.getElementById("app-content") || document.querySelector(".page-container") || document.body;
      container.innerHTML = `
        <div style="min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 20px; background: #0a0a0a;">
          <div style="max-width: 420px; width: 100%; text-align: center;">
            <div style="width: 100px; height: 100px; border-radius: 50%; background: rgba(46,204,113,0.12); display: flex; align-items: center; justify-content: center; margin: 0 auto 24px; animation: fadeUp 0.5s ease;">
              <i class="ph ph-check-circle" style="font-size: 52px; color: #2ECC71;"></i>
            </div>
            <div style="font-size: 26px; font-weight: 900; color: #F4EDE0; margin-bottom: 10px; animation: fadeUp 0.5s ease 0.1s both;">Pronto!</div>
            <div style="font-size: 15px; color: rgba(244,237,224,0.4); margin-bottom: 36px; line-height: 1.7; animation: fadeUp 0.5s ease 0.2s both;">
              Sua senha foi alterada com sucesso.<br>Faça login com sua nova senha.
            </div>
            <button onclick="window.location.hash = '#/login';" style="width: 100%; padding: 18px; border: none; border-radius: 14px; background: linear-gradient(135deg, #2ECC71, #27AE60); color: #fff; font-size: 16px; font-weight: 800; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 10px; box-shadow: 0 8px 32px rgba(46,204,113,0.25); animation: fadeUp 0.5s ease 0.3s both;">
              <i class="ph ph-sign-in" style="font-size: 20px;"></i> Fazer Login
            </button>
          </div>
        </div>
      `;

    } catch (e) {
      console.error("[RECOVERY] Erro:", e);
      App.toast("error", "Erro", "Algo deu errado. Tente novamente.");
      if (btn) { btn.disabled = false; btn.innerHTML = '<i class="ph ph-check-circle" style="font-size: 20px;"></i> Salvar Nova Senha'; }
    }
  },
};

console.log("[RECOVERY] Sistema de Recuperação carregado!");