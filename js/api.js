// ═══════════════════════════════════════════
//  BR-GEEK — API LAYER (Supabase JS Client)
// ═══════════════════════════════════════════

const _sb = window.supabase.createClient(
  "https://jeheukhioynihfjhwxor.supabase.co",
  // ⚠️ USA SÓ A ANON KEY (nunca a service_role no frontend!)
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImplaGV1a2hpb3luaWhmamh3eG9yIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODM3NzkyNjAsImV4cCI6MjA5OTM1NTI2MH0.8b-Yr5_y4hlZAQcQeFMTOQEysyIgpZnvBr-lIXLtdlc"
);

window.sb = _sb;

const Api = {

  // ═══ AUTH (via tabela profiles — igual ao mobile) ═══

   async login(email, password) {
    try {
      console.log("[API] Login:", email);

        if (typeof App !== "undefined" && App.updateTopbarAvatar) {
        setTimeout(function() { App.updateTopbarAvatar(); }, 100);
      }

       var keysToRemove = [];
      for (var i = 0; i < localStorage.length; i++) {
        var key = localStorage.key(i);
        if (key && key.startsWith("brgeek_") && key !== "brgeek_theme") {
          keysToRemove.push(key);
        }
      }
      keysToRemove.forEach(function(key) {
        localStorage.removeItem(key);
      });

      // ═══ VERIFICA SE TUDO CARREGOU ═══
      if (typeof _sb === "undefined") {
        console.error("[API] _sb não definido! Supabase não carregou.");
        return { success: false, error: "App não carregou completamente. Recarregue a página." };
      }

      if (typeof Security !== "undefined") {
        if (Security.isSQLInjection(email) || Security.isSQLInjection(password)) {
          console.log("[API] SQL injection detectado");
          return { success: false, error: "Entrada inválida" };
        }
        if (!Security.checkRateLimit("login", 5, 60000)) {
          return { success: false, error: "Muitas tentativas. Aguarde 1 minuto." };
        }
      }

      // ═══ BUSCA COM RETRY (3 tentativas) ═══
      var data = null;
      var lastError = null;

      for (var attempt = 1; attempt <= 3; attempt++) {
        try {
          console.log("[API] Tentativa " + attempt + "/3...");

          var result = await Promise.race([
            _sb.from("profiles").select("*").eq("email", email.trim()).maybeSingle(),
            // Timeout de 10 segundos
            new Promise(function(_, reject) {
              setTimeout(function() { reject(new Error("Timeout (10s)")); }, 10000);
            })
          ]);

          if (result.error) {
            lastError = result.error;
            console.log("[API] Erro tentativa " + attempt + ":", result.error.message);

            // Se é erro de permissão/RLS, não adianta tentar de novo
            if (result.error.code === "42501" || result.error.message.includes("policy") || result.error.message.includes("permission")) {
              return { success: false, error: "Sem permissão de acesso ao banco. Verifique as configurações." };
            }

            // Espera antes de tentar de novo
            if (attempt < 3) await new Promise(function(r) { setTimeout(r, 1000 * attempt); });
            continue;
          }

          data = result.data;
          break; // Sucesso!

        } catch (retryErr) {
          lastError = retryErr;
          console.log("[API] Exceção tentativa " + attempt + ":", retryErr.message);
          if (attempt < 3) await new Promise(function(r) { setTimeout(r, 1000 * attempt); });
        }
      }

      // Se todas as tentativas falharam
      if (!data && lastError) {
        console.error("[API] Todas as tentativas falharam:", lastError);
        return {
          success: false,
          error: "Erro de conexão: " + (lastError.message || "Verifique sua internet") + ". Tente recarregar a página."
        };
      }

      if (!data) {
        return { success: false, error: "Email não encontrado" };
      }

      if (data.password !== password) {
        return { success: false, error: "Senha incorreta" };
      }
            // Sincroniza itens equipados do banco
      if (typeof syncEquippedItems === "function") {
        syncEquippedItems(data.id);
      }

      console.log("[API] Login OK:", data.id);
      localStorage.setItem("brgeek_user_id", data.id);
      localStorage.setItem("brgeek_user_name", data.name || "");
      localStorage.setItem("brgeek_user_avatar", data.avatar || "");
      localStorage.setItem("brgeek_session_ts", Date.now().toString());

      return { success: true, user: data };

    } catch (e) {
      console.error("[API] Login exceção final:", e);
      return {
        success: false,
        error: "Erro de conexão: " + (e.message || e) + " — Recarregue e tente novamente"
      };
    }
  },

  async register(email, password, name, username) {
    try {
      console.log("[API] Register:", email);

      var keysToRemove = [];
      for (var i = 0; i < localStorage.length; i++) {
        var key = localStorage.key(i);
        if (key && key.startsWith("brgeek_") && key !== "brgeek_theme") {
          keysToRemove.push(key);
        }
      }
      keysToRemove.forEach(function(key) {
        localStorage.removeItem(key);
      });

      // Proteção
      if (typeof Security !== "undefined") {
        if (Security.isSQLInjection(email) || Security.isSQLInjection(password) ||
            Security.isSQLInjection(name) || Security.isSQLInjection(username)) {
          return { success: false, error: "Entrada inválida" };
        }
        if (!Security.checkRateLimit("register", 3, 300000)) {
          return { success: false, error: "Muitas tentativas. Aguarde 5 minutos." };
        }
      }

      // Verifica se já existe
      const { data: existing } = await _sb
        .from("profiles")
        .select("id")
        .eq("email", email.trim())
        .maybeSingle();

      if (existing) {
        return { success: false, error: "Este email já está cadastrado" };
      }

      const userId = "user-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8);

      const newProfile = {
        id: userId,
        name: name.trim(),
        username: "@" + username.trim().replace("@", ""),
        email: email.trim(),
        password: password,
        avatar: "",
        banner: "",
        bio: "",
        birth_date: "",
        country: "BR",
        role: "reader",
        preferences: [],
        followers_count: 0,
        following_count: 0,
        works_count: 0,
        badges: [],
        level: 1,
        xp: 0,
        is_premium: false,
        is_verified: false,
        is_admin: false,
        is_banned: false,
        is_online: false,
        joined_at: new Date().toISOString(),
        created_at: new Date().toISOString(),
      };

      const { error } = await _sb
        .from("profiles")
        .insert(newProfile);

              // Sincroniza itens equipados
      if (typeof syncEquippedItems === "function") {
        syncEquippedItems(userId);
      }

      if (error) {
        console.error("[API] Register erro:", error.message);
        return { success: false, error: "Erro ao criar conta: " + error.message };
      }

      console.log("[API] Register OK:", userId);
      localStorage.setItem("brgeek_user_id", userId);
      localStorage.setItem("brgeek_user_name", name);
      localStorage.setItem("brgeek_user_avatar", "");
      localStorage.setItem("brgeek_session_ts", Date.now().toString());
      return { success: true, user: newProfile };
    } catch (e) {
      console.error("[API] Register exceção:", e);
      return { success: false, error: "Erro de conexão: " + e.message };
    }
  },

   logout() {
    // Limpa TODOS os dados do usuário do localStorage
    var keysToRemove = [];
    for (var i = 0; i < localStorage.length; i++) {
      var key = localStorage.key(i);
      if (key && key.startsWith("brgeek_") && key !== "brgeek_theme") {
        keysToRemove.push(key);
      }
    }
    keysToRemove.forEach(function(key) {
      localStorage.removeItem(key);
    });

    window.location.hash = "#/login";
  },

  isLoggedIn() {
    try {
      var userId = localStorage.getItem("brgeek_user_id");
      if (!userId) return false;

      // Verifica sessão expirada (30 dias)
      var ts = localStorage.getItem("brgeek_session_ts");
      if (ts) {
        var thirtyDays = 30 * 24 * 60 * 60 * 1000;
        if (Date.now() - parseInt(ts) > thirtyDays) {
          this.logout();
          return false;
        }
      }
      return true;
    } catch (e) {
      return false;
    }
  },

  getUserId() {
    return localStorage.getItem("brgeek_user_id");
  },

  // ═══ SOCIAL LOGIN (em breve) ═══

  async socialLogin(provider) {
    App.toast("warning", "Em breve", "Login social será adicionado");
    return { success: false, error: "Em breve" };
  },

  // ═══ PROFILES ═══

  async getProfile(userId) {
    try {
      const { data, error } = await _sb
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .maybeSingle();

      if (error) {
        console.error("[API] Profile erro:", error.message);
        return null;
      }

      console.log("[API] Profile loaded:", data?.name);
      return data;
    } catch (e) {
      console.error("[API] Profile exceção:", e.message);
      return null;
    }
  },

  async updateProfile(userId, updates) {
    try {
      const { data, error } = await _sb
        .from("profiles")
        .upsert({ id: userId, ...updates });

      if (error) {
        console.error("[API] Update profile:", error.message);
        return null;
      }
      return data;
    } catch (e) {
      console.error("[API] Update profile exceção:", e.message);
      return null;
    }
  },

  // ═══ WORKS ═══

  async getWorks(limit) {
    limit = limit || 20;
    try {
      const { data, error } = await _sb
        .from("works")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(limit);

      if (error) {
        console.error("[API] Works erro:", error.message);
        return [];
      }
      return data || [];
    } catch (e) {
      console.error("[API] Works exceção:", e.message);
      return [];
    }
  },

  async getWorkById(id) {
    try {
      const { data } = await _sb
        .from("works")
        .select("*")
        .eq("id", id)
        .maybeSingle();
      return data;
    } catch (e) {
      return null;
    }
  },

  async getTrending() {
    try {
      const { data } = await _sb
        .from("works")
        .select("*")
        .order("views_count", { ascending: false })
        .limit(10);
      return data || [];
    } catch (e) {
      return [];
    }
  },

  async getWorksByUser(userId) {
    try {
      const { data } = await _sb
        .from("works")
        .select("*")
        .eq("author_id", userId)
        .order("created_at", { ascending: false });
      return data || [];
    } catch (e) {
      return [];
    }
  },

  // ═══ CHAPTERS ═══

  async getChapters(workId) {
    try {
      const { data } = await _sb
        .from("chapters")
        .select("*")
        .eq("work_id", workId)
        .order("number", { ascending: true });
      return data || [];
    } catch (e) {
      return [];
    }
  },

  async getChapterById(id) {
    try {
      const { data } = await _sb
        .from("chapters")
        .select("*")
        .eq("id", id)
        .maybeSingle();
      return data;
    } catch (e) {
      return null;
    }
  },

  // ═══ POSTS ═══

  async getPosts(userId) {
    try {
      const { data } = await _sb
        .from("posts")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });
      return data || [];
    } catch (e) {
      return [];
    }
  },

  async getFeedPosts(limit) {
    limit = limit || 20;
    try {
      const { data } = await _sb
        .from("posts")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(limit);
      return data || [];
    } catch (e) {
      return [];
    }
  },

  async createPost(postData) {
    try {
      const { data, error } = await _sb
        .from("posts")
        .insert(postData);
      if (error) {
        console.error("[API] Create post:", error.message);
        return null;
      }
      return data;
    } catch (e) {
      return null;
    }
  },

    async handleLogin() {

      var keysToRemove = [];
    for (var i = 0; i < localStorage.length; i++) {
      var key = localStorage.key(i);
      if (key && key.startsWith("brgeek_") && key !== "brgeek_theme") {
        keysToRemove.push(key);
      }
    }
    keysToRemove.forEach(function(key) {
      localStorage.removeItem(key);
    });
    var email = (document.getElementById("login-email") || {}).value || "";
    var password = (document.getElementById("login-password") || {}).value || "";

    console.log("[LOGIN] Tentativa:", email);

    if (!email || !email.includes("@")) {
      this.showError("Digite um email válido");
      return;
    }
    if (!password || password.length < 1) {
      this.showError("Preencha sua senha");
      return;
    }

    // ═══ DIAGNÓSTICO RÁPIDO ═══
    var diag = [];
    if (typeof _sb === "undefined") diag.push("Supabase");
    if (typeof Api === "undefined") diag.push("API");
    if (typeof Security === "undefined") diag.push("Security");

    if (diag.length > 0) {
      console.error("[LOGIN] Módulos não carregados:", diag);
      this.showError("Erro: " + diag.join(", ") + " não carregou. Recarregue a página.");
      return;
    }

    const btn = document.querySelector(".auth-submit");
    if (btn) {
      btn.textContent = "Entrando...";
      btn.disabled = true;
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
          btn.disabled = false;
        }
      }
    } catch (e) {
      console.error("[LOGIN] Erro:", e);
      this.showError("Erro: " + (e.message || "desconhecido") + " — Tente recarregar");
      if (btn) {
        btn.textContent = "Entrar";
        btn.disabled = false;
      }
    }
  },

  // ═══ READING PROGRESS ═══

  async getProgress(userId) {
    try {
      const { data } = await _sb
        .from("reading_progress")
        .select("*")
        .eq("user_id", userId)
        .order("updated_at", { ascending: false });
      return data || [];
    } catch (e) {
      return [];
    }
  },

  async saveProgress(progress) {
    try {
      const { error } = await _sb
        .from("reading_progress")
        .upsert(progress, { onConflict: "id" });
      if (error) console.error("[API] Save progress:", error.message);
    } catch (e) {
      console.error("[API] Save progress exceção:", e.message);
    }
  },

  // ═══ BOOKMARKS ═══

  async getBookmarks(userId) {
    try {
      const { data } = await _sb
        .from("reading_bookmarks")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });
      return data || [];
    } catch (e) {
      return [];
    }
  },

  // ═══ COMMUNITIES ═══

  async getCommunities(limit) {
    limit = limit || 10;
    try {
      const { data } = await _sb
        .from("communities")
        .select("*")
        .order("members_count", { ascending: false })
        .limit(limit);
      return data || [];
    } catch (e) {
      return [];
    }
  },

  // ═══ FOLLOWERS ═══

  async getFollowersCount(userId) {
    try {
      const { count } = await _sb
        .from("follows")
        .select("id", { count: "exact", head: true })
        .eq("following_id", userId);
      return count || 0;
    } catch (e) {
      return 0;
    }
  },

  async getFollowingCount(userId) {
    try {
      const { count } = await _sb
        .from("follows")
        .select("id", { count: "exact", head: true })
        .eq("follower_id", userId);
      return count || 0;
    } catch (e) {
      return 0;
    }
  },

  // ═══ MESSAGES ═══

  async getConversations(userId) {
    try {
      const { data } = await _sb
        .from("conversations")
        .select("*")
        .or("user1_id.eq." + userId + ",user2_id.eq." + userId)
        .order("last_message_at", { ascending: false });
      return data || [];
    } catch (e) {
      return [];
    }
  },

  async getMessages(conversationId) {
    try {
      const { data } = await _sb
        .from("messages")
        .select("*")
        .eq("conversation_id", conversationId)
        .order("created_at", { ascending: true });
      return data || [];
    } catch (e) {
      return [];
    }
  },

  // ═══ NOTIFICATIONS ═══

  async getNotifications(userId) {
    try {
      const { data } = await _sb
        .from("notifications")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(50);
      return data || [];
    } catch (e) {
      return [];
    }
  },

  // ═══ SEARCH ═══

  async searchWorks(query) {
    try {
      // Proteção
      if (typeof Security !== "undefined") {
        var valid = Security.validateSearch(query);
        if (!valid.valid) return [];
        query = valid.query;
      }

      const { data } = await _sb
        .from("works")
        .select("*")
        .ilike("title", "%" + query + "%")
        .limit(20);
      return data || [];
    } catch (e) {
      return [];
    }
  },

  async searchProfiles(query) {
    try {
      if (typeof Security !== "undefined") {
        var valid = Security.validateSearch(query);
        if (!valid.valid) return [];
        query = valid.query;
      }

      const { data } = await _sb
        .from("profiles")
        .select("*")
        .or("name.ilike.%" + query + "%,username.ilike.%" + query + "%")
        .limit(20);
      return data || [];
    } catch (e) {
      return [];
    }
  },

  // ═══ SHOP / INVENTORY ═══

  async getShopItems() {
    try {
      const { data } = await _sb
        .from("shop_items")
        .select("*")
        .eq("active", true);
      return data || [];
    } catch (e) {
      return [];
    }
  },

  async getUserInventory(userId) {
    try {
      const { data } = await _sb
        .from("user_inventory")
        .select("*")
        .eq("user_id", userId);
      return data || [];
    } catch (e) {
      return [];
    }
  },

  // ═══ FAVORITES ═══

  async getFavorites(userId) {
    try {
      const { data } = await _sb
        .from("user_favorites")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });
      return data || [];
    } catch (e) {
      return [];
    }
  },
};