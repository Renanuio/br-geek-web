// ═══════════════════════════════════════════
//  BR-GEEK — user-profile (TypeScript)
//  Convertido automaticamente de user-profile.js
// ═══════════════════════════════════════════
/// <reference path="./types/global.d.ts" />

// ═══════════════════════════════════════════════════════════
//  BR-GEEK — USER PROFILE (ver outros, seguir, listas)
// ═══════════════════════════════════════════════════════════

// @ts-check
const UserProfile: Record<string, any> = {

  currentUser: null,
  viewingUser: null,
  isFollowing: false,
  activeTab: "posts",

  // ═══ HELPERS ═══

  getMe: function() {
    return {
      id: localStorage.getItem("brgeek_user_id") || "",
      name: localStorage.getItem("brgeek_user_name") || "",
      avatar: localStorage.getItem("brgeek_user_avatar") || "https://api.dicebear.com/9.x/adventurer/svg?seed=geek1"
    };
  },

  uid: function() {
    return "id-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8);
  },

  timeAgo: function(dateStr) {
    if (!dateStr) return "";
    var diff = Date.now() - new Date(dateStr).getTime();
    if (diff < 60000) return "agora";
    if (diff < 3600000) return Math.floor(diff / 60000) + "min";
    if (diff < 86400000) return Math.floor(diff / 3600000) + "h";
    if (diff < 2592000000) return Math.floor(diff / 86400000) + "d";
    return new Date(dateStr).toLocaleDateString("pt-BR");
  },

  // ═══════════════════════════════════════
  //  RENDER PERFIL DE QUALQUER USUÁRIO
  // ═══════════════════════════════════════

  render: function(userId) {
    var self = this;
    var me = this.getMe();

    // Se não passou ID, mostra o próprio perfil
    if (!userId || userId === me.id) {
      userId = me.id;
    }

    this.currentUser = me;

    // Busca dados do perfil
    _sb.from("profiles").select("*").eq("id", userId).maybeSingle().then(function(result) {
      if (!result.data) {
        App.renderInMain(`
          <div style="text-align: center; padding: 80px 20px;">
            <i class="ph ph-user-x" style="font-size: 80px; color: rgba(255,255,255,0.1);"></i>
            <div style="font-size: 22px; font-weight: 800; color: rgba(255,255,255,0.4); margin-top: 16px;">Usuário não encontrado</div>
            <a href="#/home" style="display: inline-block; margin-top: 20px; padding: 12px 24px; border-radius: 12px; background: rgba(255,92,77,0.15); color: #FF5C4D; text-decoration: none; font-weight: 700;">← Voltar</a>
          </div>
        `);
        return;
      }

      self.viewingUser = result.data;
      var isMe = result.data.id === me.id;

      // Verifica se já segue
      if (!isMe) {
        _sb.from("user_follows").select("id").eq("follower_id", me.id).eq("following_id", result.data.id).maybeSingle().then(function(followResult) {
          self.isFollowing = !!followResult.data;
          self.renderProfilePage(isMe);
        });
      } else {
        self.isFollowing = false;
        self.renderProfilePage(true);
      }
    });
  },

  renderProfilePage: function(isMe) {
    var self = this;
    var u = this.viewingUser;
    var me = this.currentUser;

    var banner = u.banner || "";
    var avatar = u.avatar || "https://api.dicebear.com/9.x/adventurer/svg?seed=" + encodeURIComponent(u.name || "user");
    var bio = u.bio || "";
    var level = u.level || 1;
    var xp = u.xp || 0;
    var followers = u.followers_count || 0;
    var following = u.following_count || 0;

    // Nível XP bar
    var xpNeeded = level * 100;
    var xpPercent = Math.min(100, Math.round((xp / xpNeeded) * 100));

    // Badges
    var badges = [];
    if (u.is_admin) badges.push({ label: "Admin", icon: "shield-check", color: "#FF5C4D", bg: "rgba(255,92,77,0.12)" });
    if (u.is_premium) badges.push({ label: "VIP", icon: "crown", color: "#FFB84D", bg: "rgba(255,184,77,0.12)" });
    if (level >= 10) badges.push({ label: "Veterano", icon: "medal", color: "#A855F7", bg: "rgba(168,85,247,0.12)" });
    if (level >= 5) badges.push({ label: "Ativo", icon: "lightning", color: "#38BDF8", bg: "rgba(56,189,248,0.12)" });

    var html = `
    <div style="max-width: 800px; margin: 0 auto;">

      <!-- ═══ BANNER ═══ -->
      <div style="position: relative; margin-bottom: 0;">
        <div style="
          width: 100%; height: 220px; border-radius: 20px 20px 0 0;
          background: ${banner ? "url(" + banner + ") center/cover" : "linear-gradient(135deg, #FF5C4D20, #A855F720, #38BDF820)"};
          position: relative; overflow: hidden;
        ">
          <!-- Padrão decorativo quando sem banner -->
          ${!banner ? `
            <div style="position: absolute; inset: 0; opacity: 0.15;">
              <div style="position: absolute; top: -30px; right: -30px; width: 200px; height: 200px; border-radius: 50%; border: 3px solid rgba(255,92,77,0.3);"></div>
              <div style="position: absolute; bottom: -50px; left: -20px; width: 150px; height: 150px; border-radius: 50%; border: 3px solid rgba(168,85,247,0.3);"></div>
              <div style="position: absolute; top: 20px; left: 30%; font-size: 60px; opacity: 0.15;">✦</div>
              <div style="position: absolute; bottom: 20px; right: 20%; font-size: 40px; opacity: 0.15;">✧</div>
            </div>
          ` : ""}

          <!-- Botão voltar -->
          <button onclick="history.back()" style="
            position: absolute; top: 16px; left: 16px;
            width: 40px; height: 40px; border-radius: 12px; border: none;
            background: rgba(0,0,0,0.4); color: #fff; cursor: pointer;
            display: flex; align-items: center; justify-content: center;
            backdrop-filter: blur(8px);
          ">
            <i class="ph ph-arrow-left" style="font-size: 20px;"></i>
          </button>

          ${isMe ? `
            <button onclick="UserProfile.editProfile()" style="
              position: absolute; top: 16px; right: 16px;
              padding: 10px 18px; border-radius: 12px; border: none;
              background: rgba(0,0,0,0.4); color: #fff; cursor: pointer;
              display: flex; align-items: center; gap: 6px;
              backdrop-filter: blur(8px); font-size: 13px; font-weight: 700;
            ">
              <i class="ph ph-pencil-simple" style="font-size: 16px;"></i>
              Editar Perfil
            </button>
          ` : ""}
        </div>

        <!-- Card do perfil -->
        <div style="
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.08);
          border-top: none;
          border-radius: 0 0 20px 20px;
          padding: 0 28px 28px;
          position: relative;
        ">
          <!-- Avatar -->
          <div style="margin-top: -55px; margin-bottom: 16px; display: flex; align-items: flex-end; justify-content: space-between;">
            <div style="position: relative;">
              <div style="
                width: 110px; height: 110px; border-radius: 28px;
                border: 4px solid rgba(10,15,30,0.9);
                overflow: hidden; box-shadow: 0 8px 32px rgba(0,0,0,0.3);
              ">
                <img src="${avatar}" style="width: 100%; height: 100%; object-fit: cover;">
              </div>
              <!-- Status online -->
              <div style="position: absolute; bottom: 4px; right: 4px; width: 18px; height: 18px; border-radius: 50%; background: #2ECC71; border: 3px solid rgba(10,15,30,0.9);"></div>
            </div>

            <!-- Botão seguir / editar -->
            <div style="padding-bottom: 8px;">
              ${isMe ? `
                <div style="display: flex; gap: 8px;">
                  <a href="#/settings" style="
                    padding: 12px 24px; border-radius: 14px; text-decoration: none;
                    background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.1);
                    color: rgba(255,255,255,0.6); font-size: 13px; font-weight: 700;
                    display: flex; align-items: center; gap: 8px;
                  ">
                    <i class="ph ph-gear" style="font-size: 18px;"></i>
                    Configurações
                  </a>
                  <button onclick="UserProfile.shareProfile('${u.id}')" style="
                    padding: 12px 24px; border-radius: 14px;
                    background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.1);
                    color: rgba(255,255,255,0.6); font-size: 13px; font-weight: 700;
                    display: flex; align-items: center; gap: 8px; cursor: pointer;
                  ">
                    <i class="ph ph-share-network" style="font-size: 18px;"></i>
                    Compartilhar
                  </button>
                </div>
              ` : `
                <div style="display: flex; gap: 8px;">
                  <button id="follow-btn" onclick="UserProfile.toggleFollow('${u.id}')" style="
                    padding: 12px 32px; border-radius: 14px;
                    background: ${this.isFollowing ? "rgba(255,255,255,0.06)" : "linear-gradient(135deg, #FF5C4D, #E04030)"};
                    border: ${this.isFollowing ? "1px solid rgba(255,255,255,0.12)" : "none"};
                    color: ${this.isFollowing ? "rgba(255,255,255,0.6)" : "#fff"};
                    font-size: 14px; font-weight: 800;
                    display: flex; align-items: center; gap: 8px; cursor: pointer;
                    transition: all 0.3s;
                    box-shadow: ${this.isFollowing ? "none" : "0 4px 20px rgba(255,92,77,0.3)"};
                  ">
                    <i class="ph ph-${this.isFollowing ? "user-minus" : "user-plus"}" style="font-size: 18px;"></i>
                    ${this.isFollowing ? "Seguindo" : "Seguir"}
                  </button>
                  <button onclick="UserProfile.openMessage('${u.id}')" style="
                    padding: 12px 24px; border-radius: 14px;
                    background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.1);
                    color: rgba(255,255,255,0.6); font-size: 13px; font-weight: 700;
                    display: flex; align-items: center; gap: 8px; cursor: pointer;
                  ">
                    <i class="ph ph-chat-circle-dots" style="font-size: 18px;"></i>
                    Mensagem
                  </button>
                  <button onclick="UserProfile.shareProfile('${u.id}')" style="
                    width: 46px; height: 46px; border-radius: 14px;
                    background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.1);
                    color: rgba(255,255,255,0.4); cursor: pointer;
                    display: flex; align-items: center; justify-content: center;
                  ">
                    <i class="ph ph-dots-three" style="font-size: 20px;"></i>
                  </button>
                </div>
              `}
            </div>
          </div>

          <!-- Nome + Username -->
          <div style="margin-bottom: 8px;">
            <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
              <div style="font-size: 28px; font-weight: 900; color: #fff;">${u.name || "Usuário"}</div>
              ${badges.map(function(b) {
                return `
                  <span style="padding: 4px 12px; border-radius: 8px; background: ${b.bg}; display: flex; align-items: center; gap: 4px;">
                    <i class="ph ph-${b.icon}" style="font-size: 13px; color: ${b.color};"></i>
                    <span style="font-size: 11px; font-weight: 800; color: ${b.color};">${b.label}</span>
                  </span>
                `;
              }).join("")}
            </div>
            <div style="font-size: 15px; color: rgba(255,255,255,0.3); margin-top: 4px;">@${u.username || "usuario"}</div>
          </div>

          <!-- Bio -->
          ${bio ? `
            <div style="font-size: 15px; color: rgba(255,255,255,0.55); line-height: 1.7; margin-bottom: 16px; max-width: 600px;">
              ${bio}
            </div>
          ` : ""}

          <!-- Info extra -->
          <div style="display: flex; gap: 18px; margin-bottom: 20px; flex-wrap: wrap;">
            ${u.location ? `
              <div style="display: flex; align-items: center; gap: 6px;">
                <i class="ph ph-map-pin" style="font-size: 16px; color: rgba(255,255,255,0.25);"></i>
                <span style="font-size: 13px; color: rgba(255,255,255,0.35);">${u.location}</span>
              </div>
            ` : ""}
            ${u.website ? `
              <a href="${u.website}" target="_blank" style="display: flex; align-items: center; gap: 6px; text-decoration: none;">
                <i class="ph ph-globe" style="font-size: 16px; color: #38BDF8;"></i>
                <span style="font-size: 13px; color: #38BDF8;">${u.website.replace("https://", "").replace("http://", "")}</span>
              </a>
            ` : ""}
            <div style="display: flex; align-items: center; gap: 6px;">
              <i class="ph ph-calendar-blank" style="font-size: 16px; color: rgba(255,255,255,0.25);"></i>
              <span style="font-size: 13px; color: rgba(255,255,255,0.35);">Entrou em ${u.created_at ? new Date(u.created_at).toLocaleDateString("pt-BR", { month: "long", year: "numeric" }) : "—"}</span>
            </div>
          </div>

          <!-- Level & XP -->
          <div style="margin-bottom: 20px;">
            <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px;">
              <div style="display: flex; align-items: center; gap: 8px;">
                <div style="width: 36px; height: 36px; border-radius: 10px; background: rgba(255,184,77,0.12); display: flex; align-items: center; justify-content: center;">
                  <i class="ph ph-star" style="font-size: 18px; color: #FFB84D;"></i>
                </div>
                <div>
                  <div style="font-size: 14px; font-weight: 800; color: #FFB84D;">Nível ${level}</div>
                  <div style="font-size: 11px; color: rgba(255,255,255,0.25);">${xp} / ${xpNeeded} XP</div>
                </div>
              </div>
              <div style="font-size: 13px; font-weight: 700; color: #FFB84D;">${xpPercent}%</div>
            </div>
            <div style="width: 100%; height: 8px; border-radius: 99px; background: rgba(255,184,77,0.1); overflow: hidden;">
              <div style="width: ${xpPercent}%; height: 100%; border-radius: 99px; background: linear-gradient(90deg, #FFB84D, #FF8FAB); transition: width 1s;"></div>
            </div>
          </div>

                   <!-- Stats: Obras / Seguindo / Seguidores -->
          <div style="display: flex; gap: 0; padding: 16px 0; border-top: 1px solid rgba(255,255,255,0.06);">
            <!-- Obras -->
            <div style="flex: 1; text-align: center; cursor: pointer; padding: 12px; border-radius: 12px; transition: background 0.2s;"
                 onclick="UserProfile.switchTab('posts')"
                 onmouseover="(this as HTMLElement).style.background ='rgba(255,255,255,0.04)'"
                 onmouseout="(this as HTMLElement).style.background ='transparent'">
              <div id="stat-works" style="font-size: 24px; font-weight: 900; color: #fff;">0</div>
              <div style="font-size: 12px; color: rgba(255,255,255,0.3); margin-top: 2px;">Obras</div>
            </div>

            <div style="width: 1px; background: rgba(255,255,255,0.06);"></div>

            <!-- Seguindo -->
            <div id="stat-following-box" style="flex: 1; text-align: center; cursor: pointer; padding: 12px; border-radius: 12px; transition: background 0.2s;"
                 onclick="UserProfile.openFollowingList('${u.id}')"
                 onmouseover="(this as HTMLElement).style.background ='rgba(56,189,248,0.08)'"
                 onmouseout="(this as HTMLElement).style.background ='transparent'">
              <div id="stat-following" style="font-size: 24px; font-weight: 900; color: #38BDF8;">0</div>
              <div style="font-size: 12px; color: rgba(255,255,255,0.3); margin-top: 2px; font-weight: 600; display: flex; align-items: center; justify-content: center; gap: 4px;">
                Seguindo <i class="ph ph-caret-right" style="font-size: 12px; opacity: 0.5;"></i>
              </div>
            </div>

            <div style="width: 1px; background: rgba(255,255,255,0.06);"></div>

            <!-- Seguidores -->
            <div id="stat-followers-box" style="flex: 1; text-align: center; cursor: pointer; padding: 12px; border-radius: 12px; transition: background 0.2s;"
                 onclick="UserProfile.openFollowersList('${u.id}')"
                 onmouseover="(this as HTMLElement).style.background ='rgba(255,92,77,0.08)'"
                 onmouseout="(this as HTMLElement).style.background ='transparent'">
              <div id="stat-followers" style="font-size: 24px; font-weight: 900; color: #FF5C4D;">0</div>
              <div style="font-size: 12px; color: rgba(255,255,255,0.3); margin-top: 2px; font-weight: 600; display: flex; align-items: center; justify-content: center; gap: 4px;">
                Seguidores <i class="ph ph-caret-right" style="font-size: 12px; opacity: 0.5;"></i>
              </div>
            </div>
          </div>

          <!-- Tabs -->
          <div style="display: flex; gap: 0; border-bottom: 1px solid rgba(255,255,255,0.06); margin-top: 4px;">
            ${[
              { id: "posts", label: "Obras", icon: "books" },
              { id: "activity", label: "Atividade", icon: "pulse" },
              { id: "about", label: "Sobre", icon: "info" },
            ].map(function(tab) {
              var active = self.activeTab === tab.id;
              return `
                <button onclick="UserProfile.switchTab('${tab.id}')" class="profile-tab-btn" data-tab="${tab.id}" style="
                  padding: 14px 20px; border: none; background: transparent;
                  color: ${active ? "#FF5C4D" : "rgba(255,255,255,0.3)"};
                  font-size: 14px; font-weight: ${active ? "800" : "600"};
                  cursor: pointer; position: relative;
                  border-bottom: 2px solid ${active ? "#FF5C4D" : "transparent"};
                  transition: all 0.2s;
                ">
                  <i class="ph ph-${tab.icon}" style="margin-right: 6px;"></i>
                  ${tab.label}
                </button>
              `;
            }).join("")}
          </div>

          <!-- Tab Content -->
          <div id="profile-tab-content" style="padding-top: 20px; min-height: 200px;">
            <div style="text-align: center; padding: 30px; color: rgba(255,255,255,0.2);">Carregando...</div>
          </div>
        </div>
      </div>

      <div style="height: 40px;"></div>
    </div>`;

    App.renderInMain(html);

    // Carrega dados extras
    setTimeout(function() {
      self.loadStats(u.id);
      self.loadTabContent(self.activeTab, u.id);
    }, 200);
  },

  // ═══════════════════════════════════════
  //  STATS (contadores)
  // ═══════════════════════════════════════

  // ═══════════════════════════════════════
  //  STATS — busca contadores REAIS do banco
  // ═══════════════════════════════════════

  loadStats: function(userId) {
    var self = this;

    // Obras
    _sb.from("works").select("id", { count: "exact", head: true }).eq("user_id", userId).then(function(result) {
      var el = document.getElementById("stat-works");
      if (el) el.textContent = result.count || 0;
    }).catch(function() {});

    // Seguidores — conta direto do user_follows
    _sb.from("user_follows").select("id", { count: "exact", head: true }).eq("following_id", userId).then(function(result) {
      var count = result.count || 0;
      self._followersCount = count;

      var el = document.getElementById("stat-followers");
      if (el) el.textContent = count;

      // Atualiza cache no perfil
      if (self.viewingUser) {
        self.viewingUser.followers_count = count;
        // Sync com profiles (sem erro se der falha)
        _sb.from("profiles").update({ followers_count: count }).eq("id", userId).then(function(){}).catch(function(){});
      }
    }).catch(function() {
      // Se tabela não existe, usa valor do profile
      var el = document.getElementById("stat-followers");
      if (el && self.viewingUser) el.textContent = self.viewingUser.followers_count || 0;
    });

    // Seguindo — conta direto do user_follows
    _sb.from("user_follows").select("id", { count: "exact", head: true }).eq("follower_id", userId).then(function(result) {
      var count = result.count || 0;
      self._followingCount = count;

      var el = document.getElementById("stat-following");
      if (el) el.textContent = count;

      if (self.viewingUser) {
        self.viewingUser.following_count = count;
        _sb.from("profiles").update({ following_count: count }).eq("id", userId).then(function(){}).catch(function(){});
      }
    }).catch(function() {
      var el = document.getElementById("stat-following");
      if (el && self.viewingUser) el.textContent = self.viewingUser.following_count || 0;
    });
  },

  // ═══════════════════════════════════════
  //  FOLLOWERS LIST — modal
  // ═══════════════════════════════════════

  openFollowersList: function(userId) {
    var self = this;

    App.openModal("Seguidores", `
      <div id="follow-list-container" style="min-height: 150px;">
        <div style="text-align: center; padding: 30px; color: rgba(255,255,255,0.2);">
          <div class="spin" style="width: 24px; height: 24px; border: 3px solid rgba(255,255,255,0.1); border-top-color: #FF5C4D; border-radius: 50%; margin: 0 auto 8px;"></div>
          Carregando seguidores...
        </div>
      </div>
    `);

    _sb.from("user_follows").select("follower_id").eq("following_id", userId).then(function(result) {
      var container = document.getElementById("follow-list-container");
      if (!container) return;

      if (result.error) {
        container.innerHTML = `
          <div style="text-align: center; padding: 30px;">
            <i class="ph ph-warning-circle" style="font-size: 40px; color: rgba(255,184,77,0.3);"></i>
            <div style="font-size: 14px; color: rgba(255,255,255,0.3); margin-top: 10px;">Rode o SQL primeiro</div>
            <div style="font-size: 12px; color: rgba(255,255,255,0.15); margin-top: 4px;">Tabela user_follows não encontrada</div>
          </div>
        `;
        return;
      }

      var follows = result.data || [];

      if (follows.length === 0) {
        container.innerHTML = `
          <div style="text-align: center; padding: 30px;">
            <div style="width: 64px; height: 64px; border-radius: 20px; background: rgba(255,92,77,0.08); display: flex; align-items: center; justify-content: center; margin: 0 auto 12px;">
              <i class="ph ph-users" style="font-size: 30px; color: rgba(255,92,77,0.3);"></i>
            </div>
            <div style="font-size: 16px; font-weight: 700; color: rgba(255,255,255,0.3);">Nenhum seguidor ainda</div>
            <div style="font-size: 12px; color: rgba(255,255,255,0.15); margin-top: 4px;">Quando alguém seguir, aparece aqui</div>
          </div>
        `;
        return;
      }

      // Pega IDs
      var ids = follows.map(function(f) { return f.follower_id; });

      _sb.from("profiles").select("id, name, username, avatar, bio, level, is_premium, is_admin").in("id", ids).then(function(profileResult) {
        var container2 = document.getElementById("follow-list-container");
        if (!container2) return;

        var profiles = profileResult.data || [];

        // Ordena igual a lista de follows
        var ordered = ids.map(function(id) {
          return profiles.find(function(p) { return p.id === id; });
        }).filter(Boolean);

        container2.innerHTML = `
          <div style="margin-bottom: 12px; font-size: 12px; color: rgba(255,255,255,0.3); font-weight: 600;">
            ${ordered.length} ${ordered.length === 1 ? "seguidor" : "seguidores"}
          </div>
          ${ordered.map(function(p) {
            return self.renderUserRow(p);
          }).join("")}
        `;
      });
    });
  },

  // ═══════════════════════════════════════
  //  FOLLOWING LIST — modal
  // ═══════════════════════════════════════

  openFollowingList: function(userId) {
    var self = this;

    App.openModal("Seguindo", `
      <div id="follow-list-container" style="min-height: 150px;">
        <div style="text-align: center; padding: 30px; color: rgba(255,255,255,0.2);">
          <div class="spin" style="width: 24px; height: 24px; border: 3px solid rgba(255,255,255,0.1); border-top-color: #38BDF8; border-radius: 50%; margin: 0 auto 8px;"></div>
          Carregando...
        </div>
      </div>
    `);

    _sb.from("user_follows").select("following_id").eq("follower_id", userId).then(function(result) {
      var container = document.getElementById("follow-list-container");
      if (!container) return;

      if (result.error) {
        container.innerHTML = `
          <div style="text-align: center; padding: 30px;">
            <i class="ph ph-warning-circle" style="font-size: 40px; color: rgba(255,184,77,0.3);"></i>
            <div style="font-size: 14px; color: rgba(255,255,255,0.3); margin-top: 10px;">Rode o SQL primeiro</div>
            <div style="font-size: 12px; color: rgba(255,255,255,0.15); margin-top: 4px;">Tabela user_follows não encontrada</div>
          </div>
        `;
        return;
      }

      var follows = result.data || [];

      if (follows.length === 0) {
        container.innerHTML = `
          <div style="text-align: center; padding: 30px;">
            <div style="width: 64px; height: 64px; border-radius: 20px; background: rgba(56,189,248,0.08); display: flex; align-items: center; justify-content: center; margin: 0 auto 12px;">
              <i class="ph ph-user-plus" style="font-size: 30px; color: rgba(56,189,248,0.3);"></i>
            </div>
            <div style="font-size: 16px; font-weight: 700; color: rgba(255,255,255,0.3);">Não segue ninguém ainda</div>
            <div style="font-size: 12px; color: rgba(255,255,255,0.15); margin-top: 4px;">Explore perfis e siga pessoas</div>
            <a href="#/search" onclick="App.closeModal()" style="display: inline-block; margin-top: 16px; padding: 10px 24px; border-radius: 12px; background: rgba(56,189,248,0.12); color: #38BDF8; text-decoration: none; font-size: 13px; font-weight: 700;">
              <i class="ph ph-magnifying-glass" style="margin-right: 4px;"></i> Descobrir pessoas
            </a>
          </div>
        `;
        return;
      }

      var ids = follows.map(function(f) { return f.following_id; });

      _sb.from("profiles").select("id, name, username, avatar, bio, level, is_premium, is_admin").in("id", ids).then(function(profileResult) {
        var container2 = document.getElementById("follow-list-container");
        if (!container2) return;

        var profiles = profileResult.data || [];
        var ordered = ids.map(function(id) {
          return profiles.find(function(p) { return p.id === id; });
        }).filter(Boolean);

        container2.innerHTML = `
          <div style="margin-bottom: 12px; font-size: 12px; color: rgba(255,255,255,0.3); font-weight: 600;">
            Seguindo ${ordered.length} ${ordered.length === 1 ? "pessoa" : "pessoas"}
          </div>
          ${ordered.map(function(p) {
            return self.renderUserRow(p);
          }).join("")}
        `;
      });
    });
  },

  // ═══════════════════════════════════════
  //  RENDER USER ROW (usado nos modais)
  // ═══════════════════════════════════════

  renderUserRow: function(p) {
    var defaultAvatar = "https://api.dicebear.com/9.x/adventurer/svg?seed=" + encodeURIComponent(p.name || p.username || "user");

    return `
      <a href="#/user/${p.id}" onclick="App.closeModal()" style="
        display: flex; align-items: center; gap: 12px; padding: 12px;
        border-radius: 14px; text-decoration: none; margin-bottom: 4px;
        transition: all 0.2s; cursor: pointer;
      " onmouseover="(this as HTMLElement).style.background ='rgba(255,255,255,0.05)'"
         onmouseout="(this as HTMLElement).style.background ='transparent'">
        <div style="width: 48px; height: 48px; border-radius: 16px; overflow: hidden; flex-shrink: 0; background: rgba(255,255,255,0.05);">
          <img src="${p.avatar || defaultAvatar}" style="width:100%;height:100%;object-fit:cover;">
        </div>
        <div style="flex: 1; min-width: 0;">
          <div style="display: flex; align-items: center; gap: 6px;">
            <span style="font-size: 15px; font-weight: 700; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${p.name || "—"}</span>
            ${p.is_admin ? '<span style="padding: 2px 7px; border-radius: 5px; background: rgba(255,92,77,0.12); color: #FF5C4D; font-size: 8px; font-weight: 800;">ADMIN</span>' : ""}
            ${p.is_premium ? '<span style="padding: 2px 7px; border-radius: 5px; background: rgba(255,184,77,0.12); color: #FFB84D; font-size: 8px; font-weight: 800;">VIP</span>' : ""}
          </div>
          <div style="font-size: 12px; color: rgba(255,255,255,0.25); margin-top: 1px;">@${p.username || ""}</div>
          ${p.bio ? `<div style="font-size: 11px; color: rgba(255,255,255,0.2); margin-top: 2px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 200px;">${p.bio}</div>` : ""}
        </div>
        <div style="display: flex; align-items: center; gap: 8px; flex-shrink: 0;">
          <div style="padding: 5px 10px; border-radius: 8px; background: rgba(255,184,77,0.08);">
            <span style="font-size: 10px; color: #FFB84D; font-weight: 700;">Nv ${p.level || 1}</span>
          </div>
          <i class="ph ph-caret-right" style="font-size: 16px; color: rgba(255,255,255,0.15);"></i>
        </div>
      </a>
    `;
  },

  // ═══════════════════════════════════════
  //  SEGUIR / DEIXAR DE SEGUIR (corrigido)
  // ═══════════════════════════════════════

  toggleFollow: function(targetId) {
    var self = this;
    var me = this.getMe();

    if (me.id === targetId) {
      App.toast("info", "Ops", "Você não pode seguir a si mesmo");
      return;
    }

    var btn = document.getElementById("follow-btn");
    if (btn) (btn as HTMLButtonElement).disabled = true;

    if (this.isFollowing) {
      // ═══ DEIXAR DE SEGUIR ═══
      _sb.from("user_follows").delete().eq("follower_id", me.id).eq("following_id", targetId).then(function(result) {
        if (result.error) {
          console.error("[FOLLOW] Erro ao deixar de seguir:", result.error);
          App.toast("error", "Erro", "Tente novamente");
          if (btn) (btn as HTMLButtonElement).disabled = false;
          return;
        }

        self.isFollowing = false;

        if (btn) {
          (btn as HTMLButtonElement).disabled = false;
          (btn as HTMLElement).style.background = "linear-gradient(135deg, #FF5C4D, #E04030)";
          (btn as HTMLElement).style.border = "none";
          (btn as HTMLElement).style.color = "#fff";
          (btn as HTMLElement).style.boxShadow = "0 4px 20px rgba(255,92,77,0.3)";
          btn.innerHTML = '<i class="ph ph-user-plus" style="font-size: 18px;"></i> Seguir';
        }

        // Atualiza contador na tela
        self.refreshFollowCounts();

        App.toast("info", "Deixou de seguir", "Você não segue mais este usuário");
      }).catch(function(err) {
        console.error("[FOLLOW] Catch:", err);
        App.toast("error", "Erro", "Verifique se o SQL foi rodado");
        if (btn) (btn as HTMLButtonElement).disabled = false;
      });

    } else {
      // ═══ SEGUIR ═══
      var followData = {
        id: self.uid(),
        follower_id: me.id,
        following_id: targetId,
        created_at: new Date().toISOString()
      };

      _sb.from("user_follows").insert(followData).then(function(result) {
        if (result.error) {
          console.error("[FOLLOW] Erro ao seguir:", result.error);
          App.toast("error", "Erro ao seguir", "Verifique se rodou o SQL do user_follows");
          if (btn) (btn as HTMLButtonElement).disabled = false;
          return;
        }

        self.isFollowing = true;

        if (btn) {
          (btn as HTMLButtonElement).disabled = false;
          (btn as HTMLElement).style.background = "rgba(255,255,255,0.06)";
          (btn as HTMLElement).style.border = "1px solid rgba(255,255,255,0.12)";
          (btn as HTMLElement).style.color = "rgba(255,255,255,0.6)";
          (btn as HTMLElement).style.boxShadow = "none";
          btn.innerHTML = '<i class="ph ph-user-minus" style="font-size: 18px;"></i> Seguindo';
        }

        // Atualiza contador na tela
        self.refreshFollowCounts();

        // Notifica
        _sb.from("notifications").insert({
          id: self.uid(),
          user_id: targetId,
          title: "Novo seguidor!",
          message: me.name + " começou a seguir você",
          type: "follow",
          read: false,
          from_user_id: me.id,
          from_user_name: me.name,
          from_user_avatar: me.avatar,
          body: "começou a seguir você",
          created_at: new Date().toISOString()
        }).then(function(){}).catch(function(){});

        App.toast("success", "Seguindo!", "Agora você segue este usuário");
      }).catch(function(err) {
        console.error("[FOLLOW] Catch:", err);
        App.toast("error", "Erro", "Verifique se o SQL do user_follows foi rodado");
        if (btn) (btn as HTMLButtonElement).disabled = false;
      });
    }
  },

  // ═══════════════════════════════════════
  //  REFRESH FOLLOW COUNTS — recarrega do banco
  // ═══════════════════════════════════════

  refreshFollowCounts: function() {
    var self = this;
    if (!this.viewingUser) return;

    var userId = this.viewingUser.id;

    // Seguidores
    _sb.from("user_follows").select("id", { count: "exact", head: true }).eq("following_id", userId).then(function(result) {
      var count = result.count || 0;
      var el = document.getElementById("stat-followers");
      if (el) {
        // Anima a mudança
        (el as HTMLElement).style.transform = "scale(1.2)";
        (el as HTMLElement).style.transition = "transform 0.3s";
        setTimeout(function() {
          el.textContent = count;
          (el as HTMLElement).style.transform = "scale(1)";
        }, 150);
      }
    }).catch(function(){});

    // Seguindo
    _sb.from("user_follows").select("id", { count: "exact", head: true }).eq("follower_id", userId).then(function(result) {
      var count = result.count || 0;
      var el = document.getElementById("stat-following");
      if (el) {
        (el as HTMLElement).style.transform = "scale(1.2)";
        (el as HTMLElement).style.transition = "transform 0.3s";
        setTimeout(function() {
          el.textContent = count;
          (el as HTMLElement).style.transform = "scale(1)";
        }, 150);
      }
    }).catch(function(){});
  },

  // ═══════════════════════════════════════
  //  TABS (mantido igual mas com fix)
  // ═══════════════════════════════════════

  switchTab: function(tab) {
    this.activeTab = tab;

    document.querySelectorAll(".profile-tab-btn").forEach(function(btn) {
      var isActive = btn.getAttribute("data-tab") === tab;
      (btn as HTMLElement).style.color = isActive ? "#FF5C4D" : "rgba(255,255,255,0.3)";
      (btn as HTMLElement).style.fontWeight = isActive ? "800" : "600";
      (btn as HTMLElement).style.borderBottom = isActive ? "2px solid #FF5C4D" : "2px solid transparent";
    });

    this.loadTabContent(tab, this.viewingUser ? this.viewingUser.id : "");
  },

  loadTabContent: function(tab, userId) {
    var container = document.getElementById("profile-tab-content");
    if (!container) return;

    switch (tab) {
      case "posts":     this.loadUserWorks(container, userId); break;
      case "activity":  this.loadUserActivity(container, userId); break;
      case "about":     this.loadAbout(container, userId); break;
    }
  },
  // ═══════════════════════════════════════
  //  EDITAR PERFIL
  // ═══════════════════════════════════════

  editProfile: function() {
    var u = this.viewingUser;

    App.openModal("Editar Perfil", `
      <div>
        <!-- Avatar -->
        <div style="text-align: center; margin-bottom: 20px;">
          <div style="width: 80px; height: 80px; border-radius: 24px; overflow: hidden; margin: 0 auto 10px; border: 3px solid rgba(255,92,77,0.3);">
            <img id="ep-avatar-preview" src="${u.avatar || "https://api.dicebear.com/9.x/adventurer/svg?seed=geek1"}" style="width:100%;height:100%;object-fit:cover;">
          </div>
          ${typeof Upload !== "undefined" ? Upload.renderCompactButton({ id: "ep-avatar-upload" }) : ""}
        </div>

        <!-- Nome -->
        <div style="margin-bottom: 14px;">
          <div style="font-size: 11px; font-weight: 700; color: rgba(255,255,255,0.4); margin-bottom: 6px;">NOME</div>
          <input id="ep-name" value="${u.name || ""}" style="width:100%;padding:12px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.08);border-radius:10px;color:#fff;font-size:14px;outline:none;">
        </div>

        <!-- Username -->
        <div style="margin-bottom: 14px;">
          <div style="font-size: 11px; font-weight: 700; color: rgba(255,255,255,0.4); margin-bottom: 6px;">USERNAME</div>
          <input id="ep-username" value="${u.username || ""}" style="width:100%;padding:12px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.08);border-radius:10px;color:#fff;font-size:14px;outline:none;">
        </div>

        <!-- Bio -->
        <div style="margin-bottom: 14px;">
          <div style="font-size: 11px; font-weight: 700; color: rgba(255,255,255,0.4); margin-bottom: 6px;">BIO</div>
          <textarea id="ep-bio" rows="3" style="width:100%;padding:12px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.08);border-radius:10px;color:#fff;font-size:14px;outline:none;resize:vertical;">${u.bio || ""}</textarea>
        </div>

        <!-- Localização -->
        <div style="margin-bottom: 14px;">
          <div style="font-size: 11px; font-weight: 700; color: rgba(255,255,255,0.4); margin-bottom: 6px;">LOCALIZAÇÃO</div>
          <input id="ep-location" value="${u.location || ""}" placeholder="Ex: São Paulo, Brasil" style="width:100%;padding:12px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.08);border-radius:10px;color:#fff;font-size:14px;outline:none;">
        </div>

        <!-- Banner -->
        ${typeof Upload !== "undefined" ? `
          <div style="margin-bottom: 20px;">
            ${Upload.renderFileInput({
              id: "ep-banner-upload",
              label: "BANNER DO PERFIL",
              height: 100,
              currentImage: u.banner || "",
            })}
          </div>
        ` : ""}

        <button onclick="UserProfile.saveProfile()" style="
          width:100%;padding:16px;border:none;border-radius:14px;
          background:linear-gradient(135deg,#FF5C4D,#E04030);
          color:#fff;font-size:16px;font-weight:800;cursor:pointer;
        ">
          <i class="ph ph-check" style="margin-right:8px;"></i>Salvar Alterações
        </button>
      </div>
    `);

    // Init upload
    setTimeout(function() {
      if (typeof Upload !== "undefined") Upload.initAll();
    }, 200);
  },

  saveProfile: function() {
    var self = this;
    var me = this.getMe();

    var name = (document.getElementById("ep-name") || {}).value || "";
    var username = (document.getElementById("ep-username") || {}).value || "";
    var bio = (document.getElementById("ep-bio") || {}).value || "";
    var location = (document.getElementById("ep-location") || {}).value || "";

    // Pega imagens
    var avatar = "";
    var banner = "";
    if (typeof Upload !== "undefined") {
      avatar = Upload.getValue("ep-avatar-upload") || "";
      banner = Upload.getValue("ep-banner-upload") || "";
    }

    var updates = {
      name: name.trim(),
      username: username.trim().toLowerCase().replace(/[^a-z0-9_]/g, ""),
      bio: bio.trim(),
      location: location.trim()
    };

    if (avatar) updates.avatar = avatar;
    if (banner) updates.banner = banner;

    _sb.from("profiles").update(updates).eq("id", me.id).then(function(result) {
      if (result.error) {
        App.toast("error", "Erro", result.error.message);
        return;
      }

      // Atualiza localStorage
      if (name) localStorage.setItem("brgeek_user_name", name.trim());
      if (avatar) localStorage.setItem("brgeek_user_avatar", avatar);

      App.closeModal();
      App.toast("success", "Perfil atualizado!", "Alterações salvas com sucesso");

      // Recarrega o perfil
      self.render(me.id);
    });
  },

  // ═══════════════════════════════════════
  //  COMPARTILHAR / MENSAGEM
  // ═══════════════════════════════════════

  shareProfile: function(userId) {
    var url = window.location.origin + window.location.pathname + "#/user/" + userId;

    if (navigator.clipboard) {
      navigator.clipboard.writeText(url).then(function() {
        App.toast("success", "Link copiado!", "Cole onde quiser compartilhar");
      });
    } else {
      App.toast("info", "Link do perfil", url);
    }
  },

  openMessage: function(userId) {
    window.location.hash = "#/messages?user=" + userId;
  },
};