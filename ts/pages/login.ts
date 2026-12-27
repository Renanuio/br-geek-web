// ═══════════════════════════════════════════
//  BR-GEEK — login (TypeScript)
//  Convertido automaticamente de login.js
// ═══════════════════════════════════════════
/// <reference path="../types/global.d.ts" />

// ═══════════════════════════════════════════
//  BR-GEEK — AUTH PAGE (Login / Register / Recover)
//  ✅ Recuperação de senha com window.sb
// ═══════════════════════════════════════════


// @ts-check
const AuthPage: Record<string, any> = {
  mode: "login", // login | register | recover
  step: 1,

    render(mode) {
    this.mode = mode || "login";

    return `
      <div class="auth-page">
        <!-- ═══ CÉU ESTRELADO ═══ -->
        <div class="auth-stars">
          <div class="auth-moon"></div>
          <div class="auth-grid-overlay"></div>

          <!-- Estrelas cadentes -->
          <div class="shooting-star-css"></div>
          <div class="shooting-star-css"></div>
          <div class="shooting-star-css"></div>
          <div class="shooting-star-css"></div>
          <div class="shooting-star-css"></div>

          <!-- Estrelas glow -->
          <div class="star-glow-css"></div>
          <div class="star-glow-css"></div>
          <div class="star-glow-css"></div>
          <div class="star-glow-css"></div>
          <div class="star-glow-css"></div>
        </div>

        <!-- ═══ LEFT SIDE (Navy + estrelas) ═══ -->
        <div class="auth-hero">
          <div class="auth-hero-content">
            <div class="auth-hero-logo">
              <span class="br">BR</span>
              <span class="dash">—</span>
              <span class="geek">GEEK</span>
            </div>
            <h1 class="auth-hero-title">
              O universo geek<br>
              brasileiro na palma<br>
              da <span>sua mão</span>
            </h1>
            <p class="auth-hero-subtitle">
              Leia milhares de mangás, HQs e webtoons.
              Conecte-se com fãs. Crie suas próprias obras.
              Tudo em um só lugar.
            </p>
            <div class="auth-hero-stats">
              <div class="auth-hero-stat">
                <div class="auth-hero-stat-value">10K+</div>
                <div class="auth-hero-stat-label">Obras</div>
              </div>
              <div class="auth-hero-stat">
                <div class="auth-hero-stat-value">50K+</div>
                <div class="auth-hero-stat-label">Leitores</div>
              </div>
              <div class="auth-hero-stat">
                <div class="auth-hero-stat-value">1M+</div>
                <div class="auth-hero-stat-label">Páginas lidas</div>
              </div>
            </div>
          </div>
        </div>

        <!-- ═══ RIGHT SIDE (Creme — form card) ═══ -->
        <div class="auth-form-side">
          <div class="auth-form-container" id="auth-form-container">
            ${this.renderForm()}
          </div>
        </div>
      </div>
    `;
  },
  // ═══ GERAR ESTRELAS ═══
  generateStars() {
    const container = document.getElementById("stars-container");
    const shootingContainer = document.getElementById("shooting-stars-container");
    if (!container) return;

    // Limpa
    container.innerHTML = "";
    if (shootingContainer) shootingContainer.innerHTML = "";

    const numStars = 150;
    const numBigStars = 15;

    // Estrelas pequenas
    for (let i = 0; i < numStars; i++) {
      const star = document.createElement("div");
      star.className = "star";

      const x = Math.random() * 100;
      const y = Math.random() * 100;
      const size = Math.random() * 2.5 + 0.5;
      const duration = Math.random() * 3 + 2;
      const delay = Math.random() * 5;
      const minOpacity = Math.random() * 0.3 + 0.1;
      const maxOpacity = Math.random() * 0.5 + 0.5;
      const maxScale = Math.random() * 0.5 + 1;
      const glow = Math.random() * 3 + 1;

      (star as HTMLElement).style.cssText = `
        left: ${x}%;
        top: ${y}%;
        width: ${size}px;
        height: ${size}px;
        --duration: ${duration}s;
        --delay: ${delay}s;
        --min-opacity: ${minOpacity};
        --max-opacity: ${maxOpacity};
        --max-scale: ${maxScale};
        --glow: ${glow}px;
        --glow-max: ${glow * 3}px;
      `;

      container.appendChild(star);
    }

    // Estrelas grandes brilhantes
    for (let i = 0; i < numBigStars; i++) {
      const bigStar = document.createElement("div");
      bigStar.className = "star-big";

      const x = Math.random() * 100;
      const y = Math.random() * 100;
      const delay = Math.random() * 4;

      (bigStar as HTMLElement).style.cssText = `
        left: ${x}%;
        top: ${y}%;
        animation-delay: ${delay}s;
      `;

      container.appendChild(bigStar);
    }

    // Estrelas cadentes
    if (shootingContainer) {
      for (let i = 0; i < 5; i++) {
        const shootingStar = document.createElement("div");
        shootingStar.className = "shooting-star";

        const x = 30 + Math.random() * 60;
        const y = 5 + Math.random() * 40;
        const duration = 2.5 + Math.random() * 2;
        const delay = Math.random() * 12;

        (shootingStar as HTMLElement).style.cssText = `
          left: ${x}%;
          top: ${y}%;
          --shooting-duration: ${duration}s;
          --shooting-delay: ${delay}s;
        `;

        shootingContainer.appendChild(shootingStar);
      }
    }

    console.log("[AUTH] Estrelas geradas:", numStars + numBigStars);
  },
  renderForm() {
    if (this.mode === "login") return this.renderLogin();
    if (this.mode === "register") return this.renderRegister();
    return this.renderRecover();
  },

  // ═══ LOGIN ═══
   renderLogin() {
    return `
      <div class="auth-form-header">
        <h2 class="auth-form-title">Bem-vindo de volta! 👋</h2>
        <p class="auth-form-subtitle">Entre na sua conta para continuar</p>
      </div>

      <div class="auth-form">
        <div id="auth-error" class="auth-error hidden">
          <i class="ph ph-warning-circle"></i>
          <span id="auth-error-text"></span>
        </div>

        <div class="auth-input-wrap">
          <i class="ph ph-envelope"></i>
          <input type="email" id="login-email" placeholder="Seu email" autocomplete="email">
        </div>

        <div class="auth-input-wrap">
          <i class="ph ph-lock-key"></i>
          <input type="password" id="login-password" placeholder="Sua senha" autocomplete="current-password">
          <i class="ph ph-eye toggle-password" onclick="AuthPage.togglePassword('login-password', this)"></i>
        </div>

        <div class="auth-row" style="display: flex; align-items: center; justify-content: space-between;">
          <label class="auth-checkbox">
            <input type="checkbox" id="login-remember" checked>
            <span>Lembrar-me</span>
          </label>
          <a onclick="AuthPage.switchMode('recover')" style="
            color: #FFB84D;
            font-size: 13px;
            font-weight: 600;
            cursor: pointer;
            text-decoration: none;
            border-bottom: 1px dashed rgba(255,184,77,0.4);
            padding-bottom: 1px;
            transition: all 0.2s;
          ">
            Esqueci minha senha
          </a>
        </div>

        <button class="auth-submit" onclick="AuthPage.handleLogin()">
          Entrar
        </button>

        <div class="auth-divider">
          <span>ou continue com</span>
        </div>

        <div class="auth-social">
          <button class="auth-social-btn" onclick="AuthPage.socialLogin('google')">
            <i class="ph ph-google-logo"></i> Google
          </button>
          <button class="auth-social-btn" onclick="AuthPage.socialLogin('github')">
            <i class="ph ph-github-logo"></i> GitHub
          </button>
          <button class="auth-social-btn" onclick="AuthPage.socialLogin('discord')">
            <i class="ph ph-discord-logo"></i> Discord
          </button>
        </div>

        <div class="auth-footer">
          Não tem uma conta? <a onclick="AuthPage.switchMode('register')">Criar conta grátis</a>
        </div>
      </div>
    `;
  },

  // ═══ REGISTER ═══
  renderRegister() {
    return `
      <div class="auth-form-header">
        <!-- Steps -->
        <div class="auth-steps">
          <div class="auth-step ${this.step >= 1 ? "active" : ""} ${this.step > 1 ? "done" : ""}"></div>
          <div class="auth-step ${this.step >= 2 ? "active" : ""} ${this.step > 2 ? "done" : ""}"></div>
          <div class="auth-step ${this.step >= 3 ? "active" : ""}"></div>
        </div>

        <h2 class="auth-form-title animate-fade-up">
          ${this.step === 1 ? "Crie sua conta ✨" :
            this.step === 2 ? "Personalize seu perfil 🎨" :
            "Pronto para explorar! 🚀"}
        </h2>
        <p class="auth-form-subtitle animate-fade-up stagger-1">
          ${this.step === 1 ? "Junte-se à maior comunidade geek do Brasil" :
            this.step === 2 ? "Diga quem você é e o que gosta" :
            "Você está pronto para começar!"}
        </p>
      </div>

      <div class="auth-form animate-fade-up stagger-2">
        <!-- Error -->
        <div id="auth-error" class="auth-error hidden">
          <i class="ph ph-warning-circle"></i>
          <span id="auth-error-text"></span>
        </div>

        ${this.step === 1 ? `
          <!-- Name -->
          <div class="auth-input-wrap">
            <i class="ph ph-user"></i>
            <input type="text" id="reg-name" placeholder="Seu nome completo">
          </div>

          <!-- Username -->
          <div class="auth-input-wrap">
            <i class="ph ph-at"></i>
            <input type="text" id="reg-username" placeholder="Escolha um @username">
          </div>

          <!-- Email -->
          <div class="auth-input-wrap">
            <i class="ph ph-envelope"></i>
            <input type="email" id="reg-email" placeholder="Seu melhor email">
          </div>

          <!-- Password -->
          <div>
            <div class="auth-input-wrap">
              <i class="ph ph-lock"></i>
              <input
                type="password"
                id="reg-password"
                placeholder="Crie uma senha forte"
                oninput="AuthPage.checkStrength(this.value)"
              >
              <i
                class="ph ph-eye toggle-password"
                onclick="AuthPage.togglePassword('reg-password', this)"
              ></i>
            </div>
            <div class="auth-strength">
              <div class="auth-strength-bar" id="str-1"></div>
              <div class="auth-strength-bar" id="str-2"></div>
              <div class="auth-strength-bar" id="str-3"></div>
              <div class="auth-strength-bar" id="str-4"></div>
            </div>
            <div class="auth-strength-label" id="strength-label"></div>
          </div>

          <!-- Terms -->
          <label class="auth-checkbox">
            <input type="checkbox" id="reg-terms">
            <span style="font-size: var(--fs-xs);">
              Concordo com os <a class="auth-link">Termos de Uso</a> e
              <a class="auth-link">Política de Privacidade</a>
            </span>
          </label>

          <button class="auth-submit" onclick="AuthPage.nextStep()">
            Continuar →
          </button>
        ` : this.step === 2 ? `
          <!-- Avatar preview -->
          <div style="display: flex; align-items: center; gap: 16px; margin-bottom: 8px;">
            <div id="reg-avatar-preview" style="width: 80px; height: 80px; border-radius: 50%; background: var(--bg-surface); border: 2px solid var(--border); display: flex; align-items: center; justify-content: center; overflow: hidden;">
              <i class="ph ph-user" style="font-size: 32px; color: var(--text-muted);"></i>
            </div>
            <div>
              <button class="btn btn-secondary btn-sm" onclick="AuthPage.pickAvatar()">
                <i class="ph ph-camera"></i> Escolher foto
              </button>
              <div style="font-size: var(--fs-xs); color: var(--text-muted); margin-top: 6px;">
                Opcional — pode adicionar depois
              </div>
            </div>
          </div>

          <!-- Bio -->
          <div class="auth-input-wrap" style="height: auto; padding: 14px 18px; min-height: 80px; align-items: flex-start;">
            <i class="ph ph-chat-text" style="margin-top: 2px;"></i>
            <textarea
              id="reg-bio"
              placeholder="Fale sobre você... (opcional)"
              style="flex: 1; background: none; border: none; outline: none; color: var(--text-primary); resize: none; min-height: 60px; font-size: var(--fs-sm);"
            ></textarea>
          </div>

          <!-- Interests -->
          <div>
            <div style="font-size: var(--fs-xs); font-weight: 700; color: var(--text-muted); letter-spacing: 1.5px; margin-bottom: 10px;">
              O QUE VOCÊ GOSTA? (selecione pelo menos 3)
            </div>
            <div style="display: flex; flex-wrap: wrap; gap: 8px;">
              ${[
                "Mangá", "HQs", "Anime", "Webtoon", "Manhwa",
                "Cosplay", "Pixel Art", "Fantasia", "Ação",
                "Romance", "Comédia", "Sci-Fi", "Horror",
              ].map((tag) => `
                <button
                  class="auth-tag-btn"
                  onclick="this.classList.toggle('selected')"
                  style="padding: 8px 16px; border-radius: var(--radius-full); border: 1.5px solid var(--border); background: var(--bg-surface); color: var(--text-secondary); font-size: var(--fs-xs); font-weight: 600; cursor: pointer; transition: all 0.2s;"
                >
                  ${tag}
                </button>
              `).join("")}
            </div>
          </div>

          <div style="display: flex; gap: 12px; margin-top: var(--space-sm);">
            <button class="btn btn-secondary" style="flex: 0.4;" onclick="AuthPage.prevStep()">
              ← Voltar
            </button>
            <button class="auth-submit" style="flex: 1; margin-top: 0;" onclick="AuthPage.nextStep()">
              Continuar →
            </button>
          </div>
        ` : `
          <!-- Step 3: Success -->
          <div style="text-align: center; padding: var(--space-2xl) 0;">
            <div style="width: 120px; height: 120px; border-radius: 50%; background: var(--green-light); display: flex; align-items: center; justify-content: center; margin: 0 auto 24px; animation: bounceIn 0.6s cubic-bezier(0.34, 1.56, 0.64, 1);">
              <i class="ph ph-check-circle" style="font-size: 56px; color: var(--green);"></i>
            </div>

            <h2 style="font-size: var(--fs-xl); font-weight: 900; margin-bottom: 8px;">
              Conta criada! 🎉
            </h2>
            <p style="color: var(--text-muted); font-size: var(--fs-sm); margin-bottom: 32px;">
              Agora você faz parte da comunidade BR-GEEK!
            </p>

            <div style="display: flex; gap: 12px;">
              <button class="btn btn-secondary" style="flex: 1;" onclick="AuthPage.skipToHome()">
                Explorar agora
              </button>
              <button class="auth-submit" style="flex: 1; margin-top: 0;" onclick="AuthPage.finishSetup()">
                Meu perfil →
              </button>
            </div>
          </div>
        `}

        <!-- Footer -->
        <div class="auth-footer">
          ${this.step === 1
            ? `Já tem uma conta? <a onclick="AuthPage.switchMode('login')">Entrar</a>`
            : ""}
        </div>
      </div>
    `;
  },

    async renderResetPassword() {
    const container = document.getElementById("app-content") || document.querySelector(".page-container") || document.body;

    // Verifica se o Supabase reconheceu o token
    let hasSession = false;
    try {
      const { data: { session } } = await window.sb.auth.getSession();
      hasSession = !!session;
    } catch (e) {}

    if (!hasSession) {
      container.innerHTML = `
        <div style="min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 20px;">
          <div style="max-width: 420px; width: 100%; text-align: center;">
            <div style="width: 80px; height: 80px; border-radius: 24px; background: rgba(255,92,77,0.12); display: flex; align-items: center; justify-content: center; margin: 0 auto 20px;">
              <i class="ph ph-warning-circle" style="font-size: 40px; color: #FF5C4D;"></i>
            </div>
            <div style="font-size: 22px; font-weight: 900; color: #F4EDE0; margin-bottom: 8px;">Link inválido ou expirado</div>
            <div style="font-size: 14px; color: rgba(244,237,224,0.4); margin-bottom: 28px; line-height: 1.6;">
              Solicite um novo link de recuperação.
            </div>
            <button class="auth-submit" onclick="window.location.hash = '#/login';">
              Ir para o Login
            </button>
          </div>
        </div>
      `;
      return;
    }

    container.innerHTML = `
      <div style="min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 20px;">
        <div style="max-width: 420px; width: 100%;">
          <div style="width: 80px; height: 80px; border-radius: 24px; background: rgba(46,204,113,0.12); display: flex; align-items: center; justify-content: center; margin: 0 auto 20px;">
            <i class="ph ph-lock-key-open" style="font-size: 40px; color: #2ECC71;"></i>
          </div>
          <h2 class="auth-form-title" style="text-align: center;">Criar Nova Senha</h2>
          <p class="auth-form-subtitle" style="text-align: center; margin-bottom: 28px;">
            Escolha uma senha forte para proteger sua conta.
          </p>

          <div class="auth-input-wrap">
            <i class="ph ph-lock"></i>
            <input type="password" id="new-password" placeholder="Nova senha (mínimo 6 caracteres)" autocomplete="new-password">
            <i class="ph ph-eye toggle-password" onclick="AuthPage.togglePassword('new-password', this)"></i>
          </div>

          <div class="auth-input-wrap">
            <i class="ph ph-lock-key"></i>
            <input type="password" id="confirm-password" placeholder="Confirmar nova senha" autocomplete="new-password">
            <i class="ph ph-eye toggle-password" onclick="AuthPage.togglePassword('confirm-password', this)"></i>
          </div>

          <button class="auth-submit" id="reset-btn" onclick="AuthPage.submitNewPassword()">
            Salvar Nova Senha
          </button>

          <div class="auth-footer">
            <a onclick="window.location.hash = '#/login';">← Voltar para o login</a>
          </div>
        </div>
      </div>
    `;
  },

  async submitNewPassword() {
    const newPass = document.getElementById("new-password")?.value || "";
    const confirmPass = document.getElementById("confirm-password")?.value || "";
    const btn = document.getElementById("reset-btn");

    if (!newPass || newPass.length < 6) {
      return this.showError("Senha precisa de pelo menos 6 caracteres");
    }
    if (newPass !== confirmPass) {
      return this.showError("As senhas não conferem");
    }

    if (btn) {
      btn.textContent = "Salvando...";
      (btn as HTMLButtonElement).disabled = true;
    }

    try {
      const { data, error } = await window.sb.auth.updateUser({
        password: newPass
      });

      if (error) {
        console.error("[RESET] Erro:", error);
        if (error.message?.includes("expired") || error.message?.includes("invalid")) {
          this.showError("Sessão expirada. Solicite um novo link.");
          setTimeout(() => window.location.hash = "#/login", 2000);
        } else {
          this.showError(error.message || "Erro ao salvar senha");
        }
        if (btn) {
          btn.textContent = "Salvar Nova Senha";
          (btn as HTMLButtonElement).disabled = false;
        }
        return;
      }

      console.log("[RESET] Senha alterada!");
      App.toast("success", "Senha alterada!", "Faça login com sua nova senha");

      // Tela de sucesso
      const container = document.getElementById("app-content") || document.querySelector(".page-container") || document.body;
      container.innerHTML = `
        <div style="min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 20px;">
          <div style="max-width: 420px; width: 100%; text-align: center;">
            <div style="width: 100px; height: 100px; border-radius: 50%; background: rgba(46,204,113,0.12); display: flex; align-items: center; justify-content: center; margin: 0 auto 24px;">
              <i class="ph ph-check-circle" style="font-size: 52px; color: #2ECC71;"></i>
            </div>
            <div style="font-size: 26px; font-weight: 900; color: #F4EDE0; margin-bottom: 10px;">Pronto!</div>
            <div style="font-size: 15px; color: rgba(244,237,224,0.4); margin-bottom: 36px; line-height: 1.7;">
              Sua senha foi alterada com sucesso.
            </div>
            <button class="auth-submit" onclick="window.location.hash = '#/login';">
              Fazer Login
            </button>
          </div>
        </div>
      `;

    } catch (e) {
      console.error("[RESET] Erro:", e);
      this.showError("Algo deu errado. Tente novamente.");
      if (btn) {
        btn.textContent = "Salvar Nova Senha";
        (btn as HTMLButtonElement).disabled = false;
      }
    }
  },

  // ═══ RECOVER ═══
  renderRecover() {
    return `
      <div class="auth-form-header">
        <h2 class="auth-form-title animate-fade-up">Recuperar senha 🔑</h2>
        <p class="auth-form-subtitle animate-fade-up stagger-1">
          Enviaremos um link de recuperação para seu email
        </p>
      </div>

      <div class="auth-form animate-fade-up stagger-2">
        <div id="auth-error" class="auth-error hidden">
          <i class="ph ph-warning-circle"></i>
          <span id="auth-error-text"></span>
        </div>

        <div class="auth-input-wrap">
          <i class="ph ph-envelope"></i>
          <input type="email" id="recover-email" placeholder="Seu email cadastrado">
        </div>

        <button class="auth-submit" id="recover-btn" onclick="AuthPage.handleRecover()">
          Enviar link de recuperação
        </button>

        <div class="auth-footer">
          Lembrou sua senha?
          <a onclick="AuthPage.switchMode('login')">Voltar ao login</a>
        </div>
      </div>
    `;
  },

  // ═══ ACTIONS ═══
     switchMode(mode) {
    this.mode = mode;
    this.step = 1;

    const container = document.getElementById("auth-form-container");
    if (container) {
      (container as HTMLElement).style.opacity = "0";
      (container as HTMLElement).style.transform = "translateY(10px)";

      setTimeout(() => {
        container.innerHTML = this.renderForm();
        (container as HTMLElement).style.opacity = "1";
        (container as HTMLElement).style.transform = "translateY(0)";
      }, 150);
    }
  },
   async nextStep() {
    if (this.step === 1) {
      const name = document.getElementById("reg-name")?.value?.trim();
      const username = document.getElementById("reg-username")?.value?.trim();
      const email = document.getElementById("reg-email")?.value?.trim();
      const password = document.getElementById("reg-password")?.value;
      const terms = document.getElementById("reg-terms")?.checked;

      if (!name) return this.showError("Preencha seu nome");
      if (!username) return this.showError("Escolha um username");
      if (!email) return this.showError("Preencha seu email");
      if (!password || password.length < 6) return this.showError("Senha precisa de pelo menos 6 caracteres");
      if (!terms) return this.showError("Aceite os termos para continuar");

      // ✅ Registrar no Supabase
      const btn = document.querySelector(".auth-submit");
      if (btn) {
        btn.textContent = "Criando conta...";
        (btn as HTMLButtonElement).disabled = true;
      }

      const result = await Api.register(email, password, name, username);

      if (!result.success) {
        this.showError(result.error);
        if (btn) {
          btn.textContent = "Continuar →";
          (btn as HTMLButtonElement).disabled = false;
        }
        return;
      }

      // Criar perfil no banco
      if (result.user?.id) {
        await Api.updateProfile(result.user.id, {
          id: result.user.id,
          name,
          username: "@" + username.replace("@", ""),
          xp: 0,
          level: 1,
          created_at: new Date().toISOString(),
        });
      }
    }

    this.step++;
    const container = document.getElementById("auth-form-container");
    if (container) {
      (container as HTMLElement).style.opacity = "0";
      setTimeout(() => {
        container.innerHTML = this.renderForm();
        (container as HTMLElement).style.opacity = "1";
      }, 150);
    }
  },

  prevStep() {
    this.step--;
    const container = document.getElementById("auth-form-container");
    if (container) {
      (container as HTMLElement).style.opacity = "0";
      setTimeout(() => {
        container.innerHTML = this.renderForm();
        (container as HTMLElement).style.opacity = "1";
      }, 150);
    }
  },

   async handleLogin() {
    var email: string = (document.getElementById("login-email") || {}).value || "";
    var password: string = (document.getElementById("login-password") || {}).value || "";

    console.log("[LOGIN] Tentativa:", email);

    if (!email || !email.includes("@")) {
      this.showError("Digite um email válido");
      return;
    }
    if (!password || password.length < 1) {
      this.showError("Preencha sua senha");
      return;
    }

    const btn = document.querySelector(".auth-submit");
    if (btn) {
      btn.textContent = "Entrando...";
      (btn as HTMLButtonElement).disabled = true;
    }

    try {
      const result = await Api.login(email.trim(), password);

      if (result && result.success) {
        App.toast("success", "Bem-vindo!", "Login realizado com sucesso");
        setTimeout(function() {
          window.location.hash = "#/home";
        }, 500);
      } else {
        this.showError(result?.error || "Email ou senha incorretos");
        if (btn) {
          btn.textContent = "Entrar";
          (btn as HTMLButtonElement).disabled = false;
        }
      }
    } catch (e) {
      console.error("[LOGIN] Erro:", e);
      this.showError("Erro de conexão. Tente novamente.");
      if (btn) {
        btn.textContent = "Entrar";
        (btn as HTMLButtonElement).disabled = false;
      }
    }
  },

   async handleRecover() {
    const email = document.getElementById("recover-email")?.value?.trim();
    const btn = document.getElementById("recover-btn");

    if (!email || !email.includes("@")) {
      return this.showError("Digite um email válido");
    }

    if (btn) {
      btn.textContent = "Enviando...";
      (btn as HTMLButtonElement).disabled = true;
    }

    try {
      const { data, error } = await window.sb.auth.resetPasswordForEmail(email, {
        redirectTo: window.location.origin + "/#/reset-password",
      });

      if (error) {
        if (error.message?.includes("rate limit") || error.status === 429) {
          this.showError("Muitas tentativas. Aguarde alguns minutos.");
          if (btn) { btn.textContent = "Enviar link de recuperação"; (btn as HTMLButtonElement).disabled = false; }
          return;
        }
        this.showRecoverSuccess();
        return;
      }

      this.showRecoverSuccess();

    } catch (e) {
      console.error("[RECOVER] Erro:", e);
      this.showError("Erro de conexão. Tente novamente.");
      if (btn) { btn.textContent = "Enviar link de recuperação"; (btn as HTMLButtonElement).disabled = false; }
    }
  },

  showRecoverSuccess() {
    const container = document.getElementById("auth-form-container");
    if (!container) return;
    container.innerHTML = `
      <div style="text-align: center; padding: 32px 0;">
        <div style="width: 80px; height: 80px; border-radius: 50%; background: rgba(46,204,113,0.12); display: flex; align-items: center; justify-content: center; margin: 0 auto 20px;">
          <i class="ph ph-envelope-open" style="font-size: 36px; color: #2ECC71;"></i>
        </div>
        <h2 class="auth-form-title" style="font-size: 20px;">E-mail enviado! ✅</h2>
        <p class="auth-form-subtitle" style="margin-bottom: 8px;">
          Se existir uma conta com esse e-mail,<br>você receberá o link em instantes.
        </p>
        <p style="font-size: 12px; color: rgba(244,237,224,0.25); margin-bottom: 28px;">
          Não esqueça de verificar o spam.
        </p>
        <button class="auth-submit" onclick="AuthPage.switchMode('login')">
          <i class="ph ph-arrow-left" style="margin-right: 8px;"></i>
          Voltar para o Login
        </button>
      </div>
    `;
  },

   async socialLogin(provider) {
    try {
      App.toast("info", "Conectando...", "Abrindo " + provider);

      const result = await Api.socialLogin(provider);

      if (result && !result.success) {
        App.toast("error", "Erro", result.error || "Não foi possível conectar");
      }
    } catch (e) {
      console.error("[LOGIN] Social erro:", e);
      App.toast("error", "Erro", "Não foi possível conectar com " + provider);
    }
  },

  skipToHome() {
    window.location.hash = "#/home";
  },

  finishSetup() {
    window.location.hash = "#/profile";
  },

  pickAvatar() {
    App.toast("info", "Upload", "Funcionalidade de upload em breve");
  },

  togglePassword(inputId, icon) {
    const input = document.getElementById(inputId);
    if (!input) return;

    const isPassword = input.type === "password";
    input.type = isPassword ? "text" : "password";
    icon.className = isPassword
      ? "ph ph-eye-slash toggle-password"
      : "ph ph-eye toggle-password";
  },

  checkStrength(password) {
    const bars = [1, 2, 3, 4].map((i) => document.getElementById(`str-${i}`));
    const label = document.getElementById("strength-label");
    if (!label) return;

    let strength = 0;
    if (password.length >= 6) strength++;
    if (password.length >= 10) strength++;
    if (/[A-Z]/.test(password) && /[a-z]/.test(password)) strength++;
    if (/[0-9]/.test(password) && /[^A-Za-z0-9]/.test(password)) strength++;

    const classes = ["active-weak", "active-medium", "active-strong"];

    bars.forEach((bar, i) => {
      if (!bar) return;
      bar.className = "auth-strength-bar";
      if (i < strength) {
        bar.classList.add(
          strength <= 1 ? "active-weak" : strength <= 2 ? "active-medium" : "active-strong"
        );
      }
    });

    label.textContent = strength <= 1 ? "Fraca" : strength <= 2 ? "Média" : "Forte";
    (label as HTMLElement).style.color =
      strength <= 1 ? "#e74c3c" : strength <= 2 ? "var(--yellow)" : "var(--green)";
  },

  showError(message) {
    const errorEl = document.getElementById("auth-error");
    const errorText = document.getElementById("auth-error-text");

    if (errorEl && errorText) {
      errorText.textContent = message;
      errorEl.classList.remove("hidden");
      (errorEl as HTMLElement).style.animation = "none";
      errorEl.offsetHeight;
      (errorEl as HTMLElement).style.animation = "shake 0.4s ease";

      setTimeout(() => errorEl.classList.add("hidden"), 4000);
    }
  },
};