// ═══════════════════════════════════════════
//  BR-GEEK — social (TypeScript)
//  Convertido automaticamente de social.js
// ═══════════════════════════════════════════
/// <reference path="./types/global.d.ts" />

// ═══════════════════════════════════════════════════════════
//  BR-GEEK — SOCIAL (seguir / deixar de seguir)
// ═══════════════════════════════════════════════════════════

// @ts-check
const Social: Record<string, any> = {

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

  timeAgo: function(dateStr) {
    if (!dateStr) return "";
    var diff = Date.now() - new Date(dateStr).getTime();
    if (diff < 60000) return "agora";
    if (diff < 3600000) return Math.floor(diff / 60000) + "min";
    if (diff < 86400000) return Math.floor(diff / 3600000) + "h";
    if (diff < 2592000000) return Math.floor(diff / 86400000) + "d";
    return new Date(dateStr).toLocaleDateString("pt-BR");
  },

  // ═══════════════════════════════════
  //  FOLLOW / UNFOLLOW
  // ═══════════════════════════════════

  toggleFollow: function(targetUserId, targetName, targetAvatar) {
    var self = this;
    var user = this.getUser();

    if (!targetUserId || targetUserId === user.id) {
      App.toast("warning", "Ops", "Você não pode seguir a si mesmo");
      return;
    }

    // Verifica se já segue
    _sb.from("follows")
      .select("*")
      .eq("follower_id", user.id)
      .eq("following_id", targetUserId)
      .maybeSingle()
      .then(function(result) {
        if (result.data) {
          // ✅ Já segue → DEIXA DE SEGUIR
          _sb.from("follows")
            .delete()
            .eq("follower_id", user.id)
            .eq("following_id", targetUserId)
            .then(function() {
              // Atualiza contadores
              self.updateFollowCounts(targetUserId, -1, user.id, -1);

              // Atualiza UI de todos os botões desse usuário
              self.updateAllFollowButtons(targetUserId, false);

              App.toast("info", "Deixou de seguir", "Você deixou de seguir " + (targetName || "este usuário"));
            });
        } else {
          // ✅ Não segue → SEGUE
          _sb.from("follows").insert({
            id: self.uid(),
            follower_id: user.id,
            following_id: targetUserId,
            created_at: new Date().toISOString()
          }).then(function(insertResult) {
            if (insertResult.error) {
              App.toast("error", "Erro", insertResult.error.message);
              return;
            }

            // Atualiza contadores
            self.updateFollowCounts(targetUserId, 1, user.id, 1);

            // Atualiza UI de todos os botões
            self.updateAllFollowButtons(targetUserId, true);

            // Cria notificação
            _sb.from("notifications").insert({
              id: self.uid(),
              user_id: targetUserId,
              title: "Novo seguidor",
              message: (user.name || "Alguém") + " começou a seguir você",
              type: "follow",
              read: false,
              from_user_id: user.id,
              from_user_name: user.name,
              from_user_avatar: user.avatar,
              body: "começou a seguir você",
              created_at: new Date().toISOString()
            });

            App.toast("success", "Seguindo!", "Você agora segue " + (targetName || "este usuário"));
          });
        }
      });
  },

  updateFollowCounts: function(targetId, targetDelta, followerId, followerDelta) {
    // Atualiza followers_count do alvo
    _sb.from("profiles").select("followers_count, following_count").eq("id", targetId).maybeSingle().then(function(r) {
      if (r.data) {
        _sb.from("profiles").update({
          followers_count: Math.max(0, (r.data.followers_count || 0) + targetDelta)
        }).eq("id", targetId);
      }
    });

    // Atualiza following_count do seguidor
    _sb.from("profiles").select("following_count").eq("id", followerId).maybeSingle().then(function(r) {
      if (r.data) {
        _sb.from("profiles").update({
          following_count: Math.max(0, (r.data.following_count || 0) + followerDelta)
        }).eq("id", followerId);
      }
    });
  },

  updateAllFollowButtons: function(targetUserId, isFollowing) {
    var btns = document.querySelectorAll("[data-follow-btn='" + targetUserId + "']");
    btns.forEach(function(btn) {
      if (isFollowing) {
        btn.innerHTML = '<i class="ph ph-check" style="font-size: 15px; margin-right: 4px;"></i>Seguindo';
        (btn as HTMLElement).style.background = "rgba(255,255,255,0.08)";
        (btn as HTMLElement).style.color = "rgba(255,255,255,0.6)";
        (btn as HTMLElement).style.border = "1px solid rgba(255,255,255,0.1)";
      } else {
        btn.innerHTML = '<i class="ph ph-plus" style="font-size: 15px; margin-right: 4px;"></i>Seguir';
        (btn as HTMLElement).style.background = "linear-gradient(135deg, #FF5C4D, #E04030)";
        (btn as HTMLElement).style.color = "#fff";
        (btn as HTMLElement).style.border = "none";
      }
    });

    // Atualiza contadores na tela
    var countEls = document.querySelectorAll("[data-followers-count='" + targetUserId + "']");
    countEls.forEach(function(el) {
      var current = parseInt(el.getAttribute("data-count") || el.textContent || "0");
      var newCount = Math.max(0, current + (isFollowing ? 1 : -1));
      el.setAttribute("data-count", newCount);
      el.textContent = self.formatCount(newCount);
    });
  },

  formatCount: function(n) {
    n = parseInt(n) || 0;
    if (n >= 1000000) return (n / 1000000).toFixed(1) + "M";
    if (n >= 1000) return (n / 1000).toFixed(1) + "K";
    return String(n);
  },

  // ═══════════════════════════════════
  //  CHECK IF FOLLOWING
  // ═══════════════════════════════════

  isFollowing: function(targetUserId) {
    var user = this.getUser();
    return _sb.from("follows")
      .select("id")
      .eq("follower_id", user.id)
      .eq("following_id", targetUserId)
      .maybeSingle()
      .then(function(r) {
        return !!r.data;
      });
  },

  // ═══════════════════════════════════
  //  RENDER FOLLOW BUTTON
  // ═══════════════════════════════════

  renderFollowButton: function(targetUserId, targetName, targetAvatar, options) {
    var self = this;
    var user = this.getUser();
    options = options || {};

    // Não mostra botão pra si mesmo
    if (!targetUserId || targetUserId === user.id) return "";

    var size = options.size || "medium"; // small, medium, large
    var showName = options.showName || false;

    var padding = size === "small" ? "6px 14px" : size === "large" ? "14px 28px" : "10px 20px";
    var fontSize = size === "small" ? "12px" : size === "large" ? "15px" : "13px";

    // Cria elemento com estado inicial "carregando"
    var el = document.createElement("span");
    el.innerHTML = `
      <button data-follow-btn="${targetUserId}" data-target-name="${targetName || ""}" data-target-avatar="${targetAvatar || ""}"
        onclick="Social.toggleFollow('${targetUserId}', '${(targetName || "").replace(/'/g, "\\'")}', '${targetAvatar || ""}')"
        style="
          padding: ${padding}; border-radius: 12px; cursor: pointer;
          font-size: ${fontSize}; font-weight: 700;
          background: rgba(255,255,255,0.05); color: rgba(255,255,255,0.3);
          border: 1px solid rgba(255,255,255,0.08);
          display: inline-flex; align-items: center; gap: 4px;
          transition: all 0.2s;
        ">
        <div style="width: 14px; height: 14px; border: 2px solid rgba(255,255,255,0.2); border-top-color: #FF5C4D; border-radius: 50%; animation: spin 0.6s linear infinite;"></div>
      </button>
    `;

    // Assíncrono: carrega estado
    this.isFollowing(targetUserId).then(function(following) {
      var btn = el.querySelector("[data-follow-btn='" + targetUserId + "']");
      if (!btn) return;

      if (following) {
        btn.innerHTML = '<i class="ph ph-check" style="font-size: 15px; margin-right: 4px;"></i>Seguindo';
        (btn as HTMLElement).style.background = "rgba(255,255,255,0.08)";
        (btn as HTMLElement).style.color = "rgba(255,255,255,0.6)";
        (btn as HTMLElement).style.border = "1px solid rgba(255,255,255,0.1)";
      } else {
        btn.innerHTML = '<i class="ph ph-plus" style="font-size: 15px; margin-right: 4px;"></i>Seguir';
        (btn as HTMLElement).style.background = "linear-gradient(135deg, #FF5C4D, #E04030)";
        (btn as HTMLElement).style.color = "#fff";
        (btn as HTMLElement).style.border = "none";
      }
    });

    return el.innerHTML;
  },

  // ═══════════════════════════════════
  //  RENDER FOLLOW STATS (followers / following)
  // ═══════════════════════════════════

  renderFollowStats: function(userId) {
    return `
      <div style="display: flex; gap: 20px;">
        <div onclick="Social.renderFollowersList('${userId}')" style="cursor: pointer; text-align: center;">
          <div data-followers-count="${userId}" data-count="0" style="font-size: 18px; font-weight: 800; color: #fff;">...</div>
          <div style="font-size: 12px; color: rgba(255,255,255,0.35);">Seguidores</div>
        </div>
        <div onclick="Social.renderFollowingList('${userId}')" style="cursor: pointer; text-align: center;">
          <div data-following-count="${userId}" data-count="0" style="font-size: 18px; font-weight: 800; color: #fff;">...</div>
          <div style="font-size: 12px; color: rgba(255,255,255,0.35);">Seguindo</div>
        </div>
      </div>
    `;
  },

  // ═══════════════════════════════════
  //  LOAD FOLLOW COUNTS (async update)
  // ═══════════════════════════════════

  loadFollowCounts: function(userId) {
    // Followers
    _sb.from("follows")
      .select("id", { count: "exact", head: true })
      .eq("following_id", userId)
      .then(function(r) {
        var els = document.querySelectorAll("[data-followers-count='" + userId + "']");
        els.forEach(function(el) {
          el.setAttribute("data-count", r.count || 0);
          el.textContent = Social.formatCount(r.count || 0);
        });
      });

    // Following
    _sb.from("follows")
      .select("id", { count: "exact", head: true })
      .eq("follower_id", userId)
      .then(function(r) {
        var els = document.querySelectorAll("[data-following-count='" + userId + "']");
        els.forEach(function(el) {
          el.setAttribute("data-count", r.count || 0);
          el.textContent = Social.formatCount(r.count || 0);
        });
      });
  },

  // ═══════════════════════════════════
  //  FOLLOWERS LIST
  // ═══════════════════════════════════

  renderFollowersList: function(userId) {
    var self = this;
    App.openModal("Seguidores", `
      <div id="followers-modal-list">
        <div style="text-align: center; padding: 30px; color: rgba(255,255,255,0.2);">
          <div style="width: 24px; height: 24px; border: 3px solid rgba(255,255,255,0.1); border-top-color: #FF5C4D; border-radius: 50%; margin: 0 auto; animation: spin 0.6s linear infinite;"></div>
        </div>
      </div>
    `);

    _sb.from("follows")
      .select("*")
      .eq("following_id", userId)
      .order("created_at", { ascending: false })
      .limit(50)
      .then(function(result) {
        var follows = result.data || [];
        var container = document.getElementById("followers-modal-list");
        if (!container) return;

        if (follows.length === 0) {
          container.innerHTML = `
            <div style="text-align: center; padding: 30px; color: rgba(255,255,255,0.2); font-size: 14px;">
              Nenhum seguidor ainda
            </div>`;
          return;
        }

        var followerIds = follows.map(function(f) { return f.follower_id; });

        _sb.from("profiles")
          .select("id, name, username, avatar, level, bio")
          .in("id", followerIds)
          .then(function(profileResult) {
            var profiles = {};
            (profileResult.data || []).forEach(function(p) { profiles[p.id] = p; });

            container.innerHTML = follows.map(function(f) {
              var p = profiles[f.follower_id] || {};
              return self.renderUserRow(p);
            }).join("");
          });
      });
  },

  // ═══════════════════════════════════
  //  FOLLOWING LIST
  // ═══════════════════════════════════

  renderFollowingList: function(userId) {
    var self = this;
    App.openModal("Seguindo", `
      <div id="following-modal-list">
        <div style="text-align: center; padding: 30px; color: rgba(255,255,255,0.2);">
          <div style="width: 24px; height: 24px; border: 3px solid rgba(255,255,255,0.1); border-top-color: #FF5C4D; border-radius: 50%; margin: 0 auto; animation: spin 0.6s linear infinite;"></div>
        </div>
      </div>
    `);

    _sb.from("follows")
      .select("*")
      .eq("follower_id", userId)
      .order("created_at", { ascending: false })
      .limit(50)
      .then(function(result) {
        var follows = result.data || [];
        var container = document.getElementById("following-modal-list");
        if (!container) return;

        if (follows.length === 0) {
          container.innerHTML = `
            <div style="text-align: center; padding: 30px; color: rgba(255,255,255,0.2); font-size: 14px;">
              Não segue ninguém ainda
            </div>`;
          return;
        }

        var followingIds = follows.map(function(f) { return f.following_id; });

        _sb.from("profiles")
          .select("id, name, username, avatar, level, bio")
          .in("id", followingIds)
          .then(function(profileResult) {
            var profiles = {};
            (profileResult.data || []).forEach(function(p) { profiles[p.id] = p; });

            container.innerHTML = follows.map(function(f) {
              var p = profiles[f.following_id] || {};
              return self.renderUserRow(p);
            }).join("");
          });
      });
  },

  // ═══════════════════════════════════
  //  USER ROW (lista de usuários)
  // ═══════════════════════════════════

  renderUserRow: function(profile) {
    if (!profile || !profile.id) return "";
    var self = this;
    var user = this.getUser();
    var isMe = profile.id === user.id;

    return `
      <div style="display: flex; align-items: center; gap: 12px; padding: 12px; border-radius: 14px; transition: background 0.2s;"
           onmouseover="(this as HTMLElement).style.background ='rgba(255,255,255,0.04)'"
           onmouseout="(this as HTMLElement).style.background ='transparent'">

        <a href="#/profile/${profile.id}" onclick="App.closeModal()" style="
          width: 46px; height: 46px; border-radius: 14px; overflow: hidden; flex-shrink: 0; display: block;
        ">
          <img src="${profile.avatar || "https://api.dicebear.com/9.x/adventurer/svg?seed=geek1"}"
               style="width:100%;height:100%;object-fit:cover;" alt="">
        </a>

        <a href="#/profile/${profile.id}" onclick="App.closeModal()" style="flex: 1; text-decoration: none; min-width: 0;">
          <div style="font-size: 14px; font-weight: 700; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
            ${profile.name || "Usuário"}
          </div>
          <div style="font-size: 12px; color: rgba(255,255,255,0.35); display: flex; align-items: center; gap: 8px;">
            <span>${profile.username || ""}</span>
            <span>Nível ${profile.level || 1}</span>
          </div>
        </a>

        ${!isMe ? `
          <div>
            ${this.renderFollowButton(profile.id, profile.name, profile.avatar, { size: "small" })}
          </div>
        ` : ""}
      </div>
    `;
  },

  // ═══════════════════════════════════
  //  SUGGESTIONS (pessoas que você talvez conheça)
  // ═══════════════════════════════════

  renderSuggestions: function(limit) {
    var self = this;
    var user = this.getUser();
    limit = limit || 5;

    return new Promise(function(resolve) {
      // Pega quem já segue
      _sb.from("follows")
        .select("following_id")
        .eq("follower_id", user.id)
        .then(function(followingResult) {
          var alreadyFollowing = (followingResult.data || []).map(function(f) { return f.following_id; });
          alreadyFollowing.push(user.id); // exclui si mesmo

          // Pega usuários aleatórios que não segue
          _sb.from("profiles")
            .select("id, name, username, avatar, level, bio, followers_count")
            .not("id", "in", "(" + alreadyFollowing.map(function(id) { return "'" + id + "'"; }).join(",") + ")")
            .limit(limit)
            .then(function(profileResult) {
              var profiles = profileResult.data || [];

              if (profiles.length === 0) {
                resolve("");
                return;
              }

              var html = `
                <div style="margin-bottom: 24px;">
                  <div style="font-size: 18px; font-weight: 800; color: #fff; margin-bottom: 16px; display: flex; align-items: center; gap: 8px;">
                    <i class="ph ph-user-plus" style="color: #FF5C4D;"></i>
                    Pessoas que você talvez conheça
                  </div>
                  <div style="display: flex; gap: 12px; overflow-x: auto; padding-bottom: 8px;">
                    ${profiles.map(function(p) {
                      return `
                        <div style="min-width: 180px; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); border-radius: 18px; padding: 20px; text-align: center; flex-shrink: 0;">
                          <a href="#/profile/${p.id}" style="display: block;">
                            <div style="width: 60px; height: 60px; border-radius: 18px; overflow: hidden; margin: 0 auto 10px;">
                              <img src="${p.avatar || "https://api.dicebear.com/9.x/adventurer/svg?seed=geek1"}" style="width:100%;height:100%;object-fit:cover;">
                            </div>
                            <div style="font-size: 14px; font-weight: 700; color: #fff; margin-bottom: 2px;">${p.name || "Usuário"}</div>
                            <div style="font-size: 11px; color: rgba(255,255,255,0.3);">${p.username || ""}</div>
                          </a>
                          <div style="margin-top: 12px;">
                            ${self.renderFollowButton(p.id, p.name, p.avatar, { size: "small" })}
                          </div>
                        </div>
                      `;
                    }).join("")}
                  </div>
                </div>
              `;

              resolve(html);
            });
        });
    });
  },

  // ═══════════════════════════════════
  //  CONTACTS PICKER (para convidar em comunidades)
  // ═══════════════════════════════════

  contactsPicker: function(containerId, onChange) {
    var self = this;
    var selected = [];

    function render() {
      var container = document.getElementById(containerId);
      if (!container) return;

      container.innerHTML = `
        <!-- Busca -->
        <div style="position: relative; margin-bottom: 12px;">
          <i class="ph ph-magnifying-glass" style="position: absolute; left: 14px; top: 50%; transform: translateY(-50%); font-size: 18px; color: rgba(255,255,255,0.25);"></i>
          <input id="${containerId}-search" oninput="Social._searchContacts(this.value, '${containerId}')" placeholder="Buscar pessoas para convidar..." style="
            width: 100%; padding: 12px 12px 12px 42px;
            background: rgba(255,255,255,0.05); border: 1.5px solid rgba(255,255,255,0.08);
            border-radius: 12px; color: #fff; font-size: 14px; outline: none;
          ">
        </div>

        <!-- Selecionados -->
        <div id="${containerId}-selected" style="display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 12px;"></div>

        <!-- Resultados -->
        <div id="${containerId}-results" style="max-height: 250px; overflow-y: auto;">
          <div style="text-align: center; padding: 16px; color: rgba(255,255,255,0.2); font-size: 13px;">
            Digite para buscar pessoas...
          </div>
        </div>
      `;
    }

    render();

    return {
      getSelected: function() { return selected; },
      clear: function() { selected = []; render(); }
    };
  },

  _searchContacts: function(query, containerId) {
    var self = this;
    var results = document.getElementById(containerId + "-results");
    if (!results) return;

    if (!query || query.length < 2) {
      results.innerHTML = `
        <div style="text-align: center; padding: 16px; color: rgba(255,255,255,0.2); font-size: 13px;">
          Digite para buscar pessoas...
        </div>`;
      return;
    }

    _sb.from("profiles")
      .select("id, name, username, avatar")
      .or("name.ilike.%" + query + "%,username.ilike.%" + query + "%")
      .limit(15)
      .then(function(result) {
        var users = result.data || [];
        var selectedContainer = document.getElementById(containerId + "-selected");

        if (users.length === 0) {
          results.innerHTML = `
            <div style="text-align: center; padding: 16px; color: rgba(255,255,255,0.2); font-size: 13px;">
              Nenhum usuário encontrado
            </div>`;
          return;
        }

        results.innerHTML = users.map(function(u) {
          return `
            <div onclick="Social._toggleContact('${u.id}', '${u.name}', '${u.avatar || ""}', '${containerId}')" style="
              display: flex; align-items: center; gap: 12px; padding: 10px; border-radius: 12px;
              cursor: pointer; transition: background 0.2s;
            " onmouseover="(this as HTMLElement).style.background ='rgba(255,255,255,0.06)'"
               onmouseout="(this as HTMLElement).style.background ='transparent'">
              <div style="width: 40px; height: 40px; border-radius: 12px; overflow: hidden;">
                <img src="${u.avatar || "https://api.dicebear.com/9.x/adventurer/svg?seed=geek1"}" style="width:100%;height:100%;object-fit:cover;">
              </div>
              <div style="flex: 1;">
                <div style="font-size: 14px; font-weight: 700; color: #fff;">${u.name}</div>
                <div style="font-size: 12px; color: rgba(255,255,255,0.3);">${u.username || ""}</div>
              </div>
              <i class="ph ph-plus-circle" style="font-size: 22px; color: rgba(255,255,255,0.2);"></i>
            </div>
          `;
        }).join("");
      });
  },

  _contactsSelected: {},

  _toggleContact: function(userId, userName, userAvatar, containerId) {
    if (!this._contactsSelected[containerId]) {
      this._contactsSelected[containerId] = [];
    }

    var selected = this._contactsSelected[containerId];
    var index = selected.findIndex(function(c) { return c.id === userId; });

    if (index >= 0) {
      selected.splice(index, 1);
    } else {
      selected.push({ id: userId, name: userName, avatar: userAvatar });
    }

    // Atualiza UI
    var selectedContainer = document.getElementById(containerId + "-selected");
    if (selectedContainer) {
      selectedContainer.innerHTML = selected.map(function(c) {
        return `
          <div style="display: flex; align-items: center; gap: 6px; padding: 6px 12px; background: rgba(255,92,77,0.12); border: 1px solid rgba(255,92,77,0.2); border-radius: 10px;">
            <div style="width: 22px; height: 22px; border-radius: 8px; overflow: hidden;">
              <img src="${c.avatar || "https://api.dicebear.com/9.x/adventurer/svg?seed=geek1"}" style="width:100%;height:100%;object-fit:cover;">
            </div>
            <span style="font-size: 12px; color: #FF5C4D; font-weight: 600;">${c.name}</span>
            <button onclick="Social._toggleContact('${c.id}', '${c.name}', '${c.avatar || ""}', '${containerId}')" style="
              width: 18px; height: 18px; border-radius: 50%; border: none;
              background: rgba(255,92,77,0.2); color: #FF5C4D; cursor: pointer;
              font-size: 10px; display: flex; align-items: center; justify-content: center;
            ">✕</button>
          </div>
        `;
      }).join("");
    }
  },

  getSelectedContacts: function(containerId) {
    return this._contactsSelected[containerId] || [];
  },
};