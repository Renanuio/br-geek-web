// ═══════════════════════════════════════════
//  BR-GEEK — search (TypeScript)
//  Convertido automaticamente de search.js
// ═══════════════════════════════════════════
/// <reference path="../types/global.d.ts" />

// ═══════════════════════════════════════════════════════════
//  BR-GEEK — SEARCH (usuários + obras + comunidades)
// ═══════════════════════════════════════════════════════════

// @ts-check
const SearchPage: Record<string, any> = {

  query: "",
  activeTab: "all",
  results: {
    users: [],
    works: [],
    communities: [],
    posts: []
  },
  isSearching: false,

  // ═══ HELPERS ═══

  uid: function() {
    return "id-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8);
  },

  timeAgo: function(dateStr) {
    if (!dateStr) return "";
    var diff = Date.now() - new Date(dateStr).getTime();
    if (diff < 60000) return "agora";
    if (diff < 3600000) return Math.floor(diff / 60000) + "min";
    if (diff < 86400000) return Math.floor(diff / 3600000) + "h";
    return new Date(dateStr).toLocaleDateString("pt-BR");
  },

  // ═══════════════════════════════════════
  //  RENDER — página principal de busca
  // ═══════════════════════════════════════

  render: function() {
    var self = this;
    var query = sessionStorage.getItem("bg_search_query") || "";
    this.query = query;

    var html = `
    <div style="max-width: 900px; margin: 0 auto;">

      <!-- ═══ SEARCH HEADER ═══ -->
      <div style="margin-bottom: 28px;">
        <div style="font-size: 28px; font-weight: 900; color: #fff; margin-bottom: 16px;">
          ${query ? `Resultados para "<span style="color: #FF5C4D;">${query}</span>"` : "Buscar"}
        </div>

        <!-- Barra de busca -->
        <div style="position: relative;">
          <i class="ph ph-magnifying-glass" style="position: absolute; left: 18px; top: 50%; transform: translateY(-50%); font-size: 22px; color: rgba(255,255,255,0.2);"></i>
          <input id="search-input" value="${query}" placeholder="Buscar usuários, obras, comunidades..." onkeydown="if(event.key==='Enter') SearchPage.doSearch()" style="
            width: 100%; padding: 18px 18px 18px 54px;
            background: rgba(255,255,255,0.05);
            border: 2px solid rgba(255,255,255,0.08);
            border-radius: 18px;
            color: #fff; font-size: 17px; outline: none;
            transition: border-color 0.3s;
          " onfocus="(this as HTMLElement).style.borderColor ='rgba(255,92,77,0.4)'"
             onblur="(this as HTMLElement).style.borderColor ='rgba(255,255,255,0.08)'">
          ${query ? `
            <button onclick="SearchPage.clearSearch()" style="
              position: absolute; right: 14px; top: 50%; transform: translateY(-50%);
              width: 36px; height: 36px; border-radius: 10px; border: none;
              background: rgba(255,255,255,0.08); color: rgba(255,255,255,0.4);
              cursor: pointer; display: flex; align-items: center; justify-content: center;
            ">
              <i class="ph ph-x" style="font-size: 18px;"></i>
            </button>
          ` : ""}
        </div>

        <!-- Sugestões rápidas -->
        ${!query ? `
          <div style="margin-top: 16px;">
            <div style="font-size: 12px; font-weight: 700; color: rgba(255,255,255,0.25); margin-bottom: 10px; letter-spacing: 0.5px;">BUSCAS POPULARES</div>
            <div style="display: flex; gap: 8px; flex-wrap: wrap;">
              ${["Naruto", "One Piece", "Mangá", "Anime", "Gaming", "Cosplay", "HQ", "Webtoon"].map(function(tag) {
                return `
                  <button onclick="SearchPage.quickSearch('${tag}')" style="
                    padding: 8px 18px; border-radius: 12px;
                    border: 1px solid rgba(255,255,255,0.08);
                    background: rgba(255,255,255,0.03);
                    color: rgba(255,255,255,0.4); font-size: 13px;
                    font-weight: 600; cursor: pointer; transition: all 0.2s;
                  " onmouseover="(this as HTMLElement).style.background ='rgba(255,92,77,0.1)'; (this as HTMLElement).style.color ='#FF5C4D'; (this as HTMLElement).style.borderColor ='rgba(255,92,77,0.2)'"
                     onmouseout="(this as HTMLElement).style.background ='rgba(255,255,255,0.03)'; (this as HTMLElement).style.color ='rgba(255,255,255,0.4)'; (this as HTMLElement).style.borderColor ='rgba(255,255,255,0.08)'">
                    <i class="ph ph-hash" style="font-size: 12px; margin-right: 4px;"></i>${tag}
                  </button>
                `;
              }).join("")}
            </div>
          </div>
        ` : ""}
      </div>

      ${query ? `
        <!-- ═══ TABS DE FILTRO ═══ -->
        <div id="search-tabs" style="display: flex; gap: 8px; margin-bottom: 24px; overflow-x: auto; padding-bottom: 4px;">
          ${[
            { id: "all",          label: "Tudo",       icon: "squares-four",     color: "#FF5C4D" },
            { id: "users",        label: "Pessoas",    icon: "users",            color: "#3B82F6" },
            { id: "works",        label: "Obras",      icon: "books",            color: "#A855F7" },
            { id: "communities",  label: "Comunidades", icon: "users-three",     color: "#FF8FAB" },
            { id: "posts",        label: "Posts",      icon: "chat-circle-text", color: "#2ECC71" },
          ].map(function(tab) {
            var active = self.activeTab === tab.id;
            return `
              <button onclick="SearchPage.switchTab('${tab.id}')" class="search-tab-btn" data-tab="${tab.id}" style="
                padding: 10px 20px; border-radius: 14px;
                border: 1px solid ${active ? tab.color + "40" : "rgba(255,255,255,0.08)"};
                background: ${active ? tab.color + "15" : "transparent"};
                color: ${active ? tab.color : "rgba(255,255,255,0.35)"};
                font-size: 13px; font-weight: ${active ? "800" : "600"};
                cursor: pointer; white-space: nowrap;
                display: flex; align-items: center; gap: 6px;
                transition: all 0.2s;
              ">
                <i class="ph ph-${tab.icon}" style="font-size: 16px;"></i>
                ${tab.label}
                <span id="search-count-${tab.id}" style="
                  padding: 2px 8px; border-radius: 6px;
                  background: ${active ? tab.color + "20" : "rgba(255,255,255,0.06)"};
                  font-size: 10px; font-weight: 800;
                ">0</span>
              </button>
            `;
          }).join("")}
        </div>

        <!-- ═══ RESULTS ═══ -->
        <div id="search-results">
          <div style="text-align: center; padding: 60px 20px; color: rgba(255,255,255,0.2);">
            <div class="spin" style="width: 32px; height: 32px; border: 3px solid rgba(255,255,255,0.1); border-top-color: #FF5C4D; border-radius: 50%; margin: 0 auto 12px;"></div>
            Buscando...
          </div>
        </div>
      ` : `
        <!-- ═══ SEM BUSCA — DESCUBRA ═══ -->
        <div>
          <div style="font-size: 18px; font-weight: 800; color: #fff; margin-bottom: 16px;">
            <i class="ph ph-sparkle" style="color: #FFB84D; margin-right: 6px;"></i>
            Descubra Pessoas
          </div>
          <div id="discover-users" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 12px; margin-bottom: 32px;">
            <div style="grid-column: 1/-1; text-align: center; padding: 20px; color: rgba(255,255,255,0.15);">Carregando...</div>
          </div>

          <div style="font-size: 18px; font-weight: 800; color: #fff; margin-bottom: 16px;">
            <i class="ph ph-fire" style="color: #FF5C4D; margin-right: 6px;"></i>
            Obras em Alta
          </div>
          <div id="discover-works" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); gap: 14px;">
            <div style="grid-column: 1/-1; text-align: center; padding: 20px; color: rgba(255,255,255,0.15);">Carregando...</div>
          </div>
        </div>
      `}
    </div>`;

    App.renderInMain(html);

    // Se tem query, busca. Se não, mostra descobrir
    if (query) {
      setTimeout(function() { self.doSearch(); }, 300);
    } else {
      setTimeout(function() {
        self.loadDiscover();
        var input = document.getElementById("search-input");
        if (input) input.focus();
      }, 300);
    }
  },

  // ═══════════════════════════════════════
  //  DO SEARCH — busca em tudo
  // ═══════════════════════════════════════

  doSearch: function() {
    var self = this;
    var input = document.getElementById("search-input");
    var query = (input ? input.value : "").trim();

    if (!query) return;

    // Validações
    if (typeof Security !== "undefined") {
      if (Security.isSQLInjection(query)) {
        App.toast("error", "Busca bloqueada", "Caracteres não permitidos");
        return;
      }
    }

    if (query.length > 100) {
      App.toast("error", "Busca muito longa", "Máximo de 100 caracteres");
      return;
    }

    this.query = query;
    sessionStorage.setItem("bg_search_query", query);

    // Mostra loading
    var resultsContainer = document.getElementById("search-results");
    if (resultsContainer) {
      resultsContainer.innerHTML = `
        <div style="text-align: center; padding: 60px 20px; color: rgba(255,255,255,0.2);">
          <div class="spin" style="width: 32px; height: 32px; border: 3px solid rgba(255,255,255,0.1); border-top-color: #FF5C4D; border-radius: 50%; margin: 0 auto 12px;"></div>
          Buscando "${query}"...
        </div>
      `;
    }

    // Busca em paralelo: usuários, obras, comunidades, posts
    Promise.all([
      this.searchUsers(query),
      this.searchWorks(query),
      this.searchCommunities(query),
      this.searchPosts(query)
    ]).then(function(results) {
      self.results = {
        users: results[0] || [],
        works: results[1] || [],
        communities: results[2] || [],
        posts: results[3] || []
      };

      // Atualiza contadores nas tabs
      self.updateTabCounts();

      // Renderiza resultados
      self.renderResults();
    });
  },

  // ═══════════════════════════════════════
  //  SEARCH USERS
  // ═══════════════════════════════════════

  searchUsers: function(query) {
    return new Promise(function(resolve) {
      _sb.from("profiles")
        .select("id, name, username, avatar, bio, level, is_premium, is_admin, followers_count")
        .or("name.ilike.%" + query + "%,username.ilike.%" + query + "%,bio.ilike.%" + query + "%")
        .limit(20)
        .then(function(result) {
          resolve(result.data || []);
        })
        .catch(function() { resolve([]); });
    });
  },

  // ═══════════════════════════════════════
  //  SEARCH WORKS
  // ═══════════════════════════════════════

  searchWorks: function(query) {
    return new Promise(function(resolve) {
      _sb.from("works")
        .select("*")
        .or("title.ilike.%" + query + "%,description.ilike.%" + query + "%,author.ilike.%" + query + "%,tags.cs.{\"\"}\" + query + "/"}")
        .limit(20)
        .then(function(result) {
          resolve(result.data || []);
        })
        .catch(function() {
          // Fallback: busca só por título
          _sb.from("works").select("*").ilike("title", "%" + query + "%").limit(20).then(function(result2) {
            resolve(result2.data || []);
          }).catch(function() { resolve([]); });
        });
    });
  },

  // ═══════════════════════════════════════
  //  SEARCH COMMUNITIES
  // ═══════════════════════════════════════

  searchCommunities: function(query) {
    return new Promise(function(resolve) {
      _sb.from("communities")
        .select("*")
        .or("name.ilike.%" + query + "%,description.ilike.%" + query + "%,category.ilike.%" + query + "%")
        .limit(20)
        .then(function(result) {
          resolve(result.data || []);
        })
        .catch(function() { resolve([]); });
    });
  },

  // ═══════════════════════════════════════
  //  SEARCH POSTS
  // ═══════════════════════════════════════

  searchPosts: function(query) {
    return new Promise(function(resolve) {
      if (typeof _sb === "undefined") { resolve([]); return; }

      _sb.from("posts")
        .select("*")
        .ilike("content", "%" + query + "%")
        .limit(20)
        .then(function(result) {
          resolve(result.data || []);
        })
        .catch(function() { resolve([]); });
    });
  },

  // ═══════════════════════════════════════
  //  UPDATE TAB COUNTS
  // ═══════════════════════════════════════

  updateTabCounts: function() {
    var counts = {
      all: this.results.users.length + this.results.works.length + this.results.communities.length + this.results.posts.length,
      users: this.results.users.length,
      works: this.results.works.length,
      communities: this.results.communities.length,
      posts: this.results.posts.length
    };

    Object.keys(counts).forEach(function(key) {
      var el = document.getElementById("search-count-" + key);
      if (el) el.textContent = counts[key];
    });
  },

  // ═══════════════════════════════════════
  //  RENDER RESULTS
  // ═══════════════════════════════════════

  renderResults: function() {
    var container = document.getElementById("search-results");
    if (!container) return;

    var html = "";

    if (this.activeTab === "all" || this.activeTab === "users") {
      html += this.renderUsersSection(this.results.users);
    }
    if (this.activeTab === "all" || this.activeTab === "works") {
      html += this.renderWorksSection(this.results.works);
    }
    if (this.activeTab === "all" || this.activeTab === "communities") {
      html += this.renderCommunitiesSection(this.results.communities);
    }
    if (this.activeTab === "all" || this.activeTab === "posts") {
      html += this.renderPostsSection(this.results.posts);
    }

    // Se nada encontrado
    var total = this.results.users.length + this.results.works.length + this.results.communities.length + this.results.posts.length;
    if (total === 0) {
      html = `
        <div style="text-align: center; padding: 60px 20px;">
          <i class="ph ph-magnifying-glass" style="font-size: 64px; color: rgba(255,255,255,0.06);"></i>
          <div style="font-size: 20px; font-weight: 800; color: rgba(255,255,255,0.3); margin-top: 16px;">Nada encontrado</div>
          <div style="font-size: 14px; color: rgba(255,255,255,0.15); margin-top: 6px;">Tente buscar com outras palavras</div>
        </div>
      `;
    }

    container.innerHTML = html;
  },

  // ═══════════════════════════════════════
  //  RENDER: USUÁRIOS
  // ═══════════════════════════════════════

  renderUsersSection: function(users) {
    if (users.length === 0) return "";

    return `
      <div style="margin-bottom: 32px;">
        <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 16px;">
          <div style="width: 32px; height: 32px; border-radius: 10px; background: rgba(59,130,246,0.12); display: flex; align-items: center; justify-content: center;">
            <i class="ph ph-users" style="font-size: 16px; color: #3B82F6;"></i>
          </div>
          <div style="font-size: 18px; font-weight: 800; color: #fff;">Pessoas</div>
          <div style="padding: 3px 10px; border-radius: 8px; background: rgba(59,130,246,0.1); color: #3B82F6; font-size: 11px; font-weight: 800;">${users.length}</div>
        </div>

        <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 12px;">
          ${users.map(function(u) {
            return `
              <a href="#/user/${u.id}" style="text-decoration: none; display: block;">
                <div style="
                  background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06);
                  border-radius: 16px; padding: 16px;
                  display: flex; align-items: center; gap: 14px;
                  transition: all 0.2s;
                " onmouseover="(this as HTMLElement).style.background ='rgba(59,130,246,0.06)'; (this as HTMLElement).style.borderColor ='rgba(59,130,246,0.15)'; (this as HTMLElement).style.transform ='translateY(-2px)'"
                   onmouseout="(this as HTMLElement).style.background ='rgba(255,255,255,0.03)'; (this as HTMLElement).style.borderColor ='rgba(255,255,255,0.06)'; (this as HTMLElement).style.transform ='translateY(0)'">

                  <!-- Avatar -->
                  <div style="width: 52px; height: 52px; border-radius: 16px; overflow: hidden; flex-shrink: 0; position: relative;">
                    <img src="${u.avatar || "https://api.dicebear.com/9.x/adventurer/svg?seed=" + encodeURIComponent(u.name || "user")}" style="width:100%;height:100%;object-fit:cover;">
                    ${u.is_premium ? `
                      <div style="position: absolute; bottom: -2px; right: -2px; width: 18px; height: 18px; border-radius: 50%; background: #FFB84D; border: 2px solid #14213D; display: flex; align-items: center; justify-content: center;">
                        <i class="ph ph-crown" style="font-size: 8px; color: #fff;"></i>
                      </div>
                    ` : ""}
                  </div>

                  <!-- Info -->
                  <div style="flex: 1; min-width: 0;">
                    <div style="display: flex; align-items: center; gap: 6px;">
                      <span style="font-size: 15px; font-weight: 800; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${u.name || "—"}</span>
                      ${u.is_admin ? '<span style="padding: 2px 6px; border-radius: 4px; background: rgba(255,92,77,0.12); color: #FF5C4D; font-size: 8px; font-weight: 800;">ADMIN</span>' : ""}
                    </div>
                    <div style="font-size: 12px; color: rgba(255,255,255,0.25); margin-top: 2px;">@${u.username || "—"}</div>
                    ${u.bio ? `
                      <div style="font-size: 12px; color: rgba(255,255,255,0.3); margin-top: 4px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 200px;">
                        ${u.bio}
                      </div>
                    ` : ""}
                  </div>

                  <!-- Stats -->
                  <div style="text-align: right; flex-shrink: 0;">
                    <div style="font-size: 12px; font-weight: 700; color: #FF5C4D;">${u.followers_count || 0}</div>
                    <div style="font-size: 9px; color: rgba(255,255,255,0.2);">seguidores</div>
                    <div style="margin-top: 6px; font-size: 10px; color: rgba(255,255,255,0.2);">Nv ${u.level || 1}</div>
                  </div>
                </div>
              </a>
            `;
          }).join("")}
        </div>
      </div>
    `;
  },

  // ═══════════════════════════════════════
  //  RENDER: OBRAS
  // ═══════════════════════════════════════

  renderWorksSection: function(works) {
    if (works.length === 0) return "";

    return `
      <div style="margin-bottom: 32px;">
        <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 16px;">
          <div style="width: 32px; height: 32px; border-radius: 10px; background: rgba(168,85,247,0.12); display: flex; align-items: center; justify-content: center;">
            <i class="ph ph-books" style="font-size: 16px; color: #A855F7;"></i>
          </div>
          <div style="font-size: 18px; font-weight: 800; color: #fff;">Obras</div>
          <div style="padding: 3px 10px; border-radius: 8px; background: rgba(168,85,247,0.1); color: #A855F7; font-size: 11px; font-weight: 800;">${works.length}</div>
        </div>

        <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(170px, 1fr)); gap: 14px;">
          ${works.map(function(w) {
            return `
              <a href="#/work/${w.id}" style="text-decoration: none; display: block;">
                <div style="
                  border-radius: 16px; overflow: hidden;
                  background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06);
                  transition: all 0.2s;
                " onmouseover="(this as HTMLElement).style.transform ='translateY(-4px)'; (this as HTMLElement).style.borderColor ='rgba(168,85,247,0.2)'"
                   onmouseout="(this as HTMLElement).style.transform ='translateY(0)'; (this as HTMLElement).style.borderColor ='rgba(255,255,255,0.06)'">
                  <div style="aspect-ratio: 2/3; overflow: hidden; background: rgba(255,255,255,0.03);">
                    ${w.cover
                      ? `<img src="${w.cover}" style="width:100%;height:100%;object-fit:cover;">`
                      : `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;"><i class="ph ph-book" style="font-size:32px;color:rgba(255,255,255,0.08);"></i></div>`
                    }
                  </div>
                  <div style="padding: 10px 12px;">
                    <div style="font-size: 13px; font-weight: 700; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${w.title || "Sem título"}</div>
                    <div style="font-size: 11px; color: rgba(255,255,255,0.25); margin-top: 2px;">${w.content_type || w.type || ""} · ${w.status || ""}</div>
                  </div>
                </div>
              </a>
            `;
          }).join("")}
        </div>
      </div>
    `;
  },

  // ═══════════════════════════════════════
  //  RENDER: COMUNIDADES
  // ═══════════════════════════════════════

  renderCommunitiesSection: function(communities) {
    if (communities.length === 0) return "";

    return `
      <div style="margin-bottom: 32px;">
        <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 16px;">
          <div style="width: 32px; height: 32px; border-radius: 10px; background: rgba(255,143,171,0.12); display: flex; align-items: center; justify-content: center;">
            <i class="ph ph-users-three" style="font-size: 16px; color: #FF8FAB;"></i>
          </div>
          <div style="font-size: 18px; font-weight: 800; color: #fff;">Comunidades</div>
          <div style="padding: 3px 10px; border-radius: 8px; background: rgba(255,143,171,0.1); color: #FF8FAB; font-size: 11px; font-weight: 800;">${communities.length}</div>
        </div>

        <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 12px;">
          ${communities.map(function(c) {
            return `
              <a href="#/community/${c.id}" style="text-decoration: none; display: block;">
                <div style="
                  background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06);
                  border-radius: 16px; overflow: hidden; transition: all 0.2s;
                " onmouseover="(this as HTMLElement).style.transform ='translateY(-2px)'; (this as HTMLElement).style.borderColor ='rgba(255,143,171,0.15)'"
                   onmouseout="(this as HTMLElement).style.transform ='translateY(0)'; (this as HTMLElement).style.borderColor ='rgba(255,255,255,0.06)'">

                  <!-- Cover -->
                  <div style="height: 80px; background: ${c.cover ? "url(" + c.cover + ") center/cover" : "linear-gradient(135deg, rgba(255,92,77,0.15), rgba(168,85,247,0.15))"};">
                  </div>

                  <div style="padding: 14px; display: flex; align-items: center; gap: 12px;">
                    <div style="width: 44px; height: 44px; border-radius: 14px; overflow: hidden; margin-top: -28px; border: 3px solid rgba(10,15,30,0.9); background: rgba(255,255,255,0.05);">
                      ${c.icon
                        ? `<img src="${c.icon}" style="width:100%;height:100%;object-fit:cover;">`
                        : `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;"><i class="ph ph-users-three" style="font-size:18px;color:#FF8FAB;"></i></div>`
                      }
                    </div>
                    <div style="flex: 1; min-width: 0;">
                      <div style="font-size: 14px; font-weight: 700; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${c.name || "—"}</div>
                      <div style="font-size: 11px; color: rgba(255,255,255,0.25);">${c.category || ""} · ${c.member_count || c.members_count || 0} membros</div>
                    </div>
                  </div>
                </div>
              </a>
            `;
          }).join("")}
        </div>
      </div>
    `;
  },

  // ═══════════════════════════════════════
  //  RENDER: POSTS
  // ═══════════════════════════════════════

  renderPostsSection: function(posts) {
    if (posts.length === 0) return "";

    return `
      <div style="margin-bottom: 32px;">
        <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 16px;">
          <div style="width: 32px; height: 32px; border-radius: 10px; background: rgba(46,204,113,0.12); display: flex; align-items: center; justify-content: center;">
            <i class="ph ph-chat-circle-text" style="font-size: 16px; color: #2ECC71;"></i>
          </div>
          <div style="font-size: 18px; font-weight: 800; color: #fff;">Posts</div>
          <div style="padding: 3px 10px; border-radius: 8px; background: rgba(46,204,113,0.1); color: #2ECC71; font-size: 11px; font-weight: 800;">${posts.length}</div>
        </div>

        <div style="display: flex; flex-direction: column; gap: 10px;">
          ${posts.map(function(p) {
            return `
              <div style="
                background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06);
                border-radius: 16px; padding: 16px;
              ">
                <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 10px;">
                  <div style="width: 36px; height: 36px; border-radius: 12px; overflow: hidden;">
                    <img src="${p.user_avatar || "https://api.dicebear.com/9.x/adventurer/svg?seed=geek1"}" style="width:100%;height:100%;object-fit:cover;">
                  </div>
                  <div>
                    <div style="font-size: 13px; font-weight: 700; color: #fff;">${p.user_name || "Usuário"}</div>
                    <div style="font-size: 11px; color: rgba(255,255,255,0.2);">${SearchPage.timeAgo(p.created_at)}</div>
                  </div>
                </div>
                <div style="font-size: 14px; color: rgba(255,255,255,0.55); line-height: 1.7;">
                  ${p.content || ""}
                </div>
              </div>
            `;
          }).join("")}
        </div>
      </div>
    `;
  },

  // ═══════════════════════════════════════
  //  SWITCH TAB
  // ═══════════════════════════════════════

  switchTab: function(tab) {
    this.activeTab = tab;

    // Atualiza visual das tabs
    var colors = {
      all: "#FF5C4D", users: "#3B82F6", works: "#A855F7",
      communities: "#FF8FAB", posts: "#2ECC71"
    };

    document.querySelectorAll(".search-tab-btn").forEach(function(btn) {
      var btnTab = btn.getAttribute("data-tab");
      var isActive = btnTab === tab;
      var color = colors[btnTab] || "#FF5C4D";

      (btn as HTMLElement).style.borderColor = isActive ? color + "40" : "rgba(255,255,255,0.08)";
      (btn as HTMLElement).style.background = isActive ? color + "15" : "transparent";
      (btn as HTMLElement).style.color = isActive ? color : "rgba(255,255,255,0.35)";
      (btn as HTMLElement).style.fontWeight = isActive ? "800" : "600";
    });

    // Re-renderiza
    this.renderResults();
  },

  // ═══════════════════════════════════════
  //  QUICK SEARCH
  // ═══════════════════════════════════════

  quickSearch: function(tag) {
    var input = document.getElementById("search-input");
    if (input) (input as HTMLInputElement).value = tag;
    this.doSearch();
  },

  clearSearch: function() {
    sessionStorage.removeItem("bg_search_query");
    this.query = "";
    this.render();
  },

  // ═══════════════════════════════════════
  //  DISCOVER (sem query)
  // ═══════════════════════════════════════

  loadDiscover: function() {
    var self = this;

    // Usuários sugeridos
    _sb.from("profiles").select("id, name, username, avatar, bio, level, is_premium, followers_count").order("followers_count", { ascending: false }).limit(6).then(function(result) {
      var container = document.getElementById("discover-users");
      if (!container) return;

      var users = result.data || [];
      if (users.length === 0) {
        container.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:20px;color:rgba(255,255,255,0.15);">Nenhum usuário encontrado</div>';
        return;
      }

      container.innerHTML = users.map(function(u) {
        return `
          <a href="#/user/${u.id}" style="text-decoration: none; display: block;">
            <div style="
              background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06);
              border-radius: 16px; padding: 16px;
              display: flex; align-items: center; gap: 12px;
              transition: all 0.2s;
            " onmouseover="(this as HTMLElement).style.background ='rgba(59,130,246,0.06)'; (this as HTMLElement).style.transform ='translateY(-2px)'"
               onmouseout="(this as HTMLElement).style.background ='rgba(255,255,255,0.03)'; (this as HTMLElement).style.transform ='translateY(0)'">
              <div style="width: 48px; height: 48px; border-radius: 14px; overflow: hidden; flex-shrink: 0;">
                <img src="${u.avatar || "https://api.dicebear.com/9.x/adventurer/svg?seed=" + encodeURIComponent(u.name || "user")}" style="width:100%;height:100%;object-fit:cover;">
              </div>
              <div style="flex: 1; min-width: 0;">
                <div style="font-size: 14px; font-weight: 700; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${u.name || "—"}</div>
                <div style="font-size: 11px; color: rgba(255,255,255,0.25);">@${u.username || ""}</div>
              </div>
              <div style="text-align: right;">
                <div style="font-size: 12px; font-weight: 700; color: #FF5C4D;">${u.followers_count || 0}</div>
                <div style="font-size: 9px; color: rgba(255,255,255,0.2);">seguidores</div>
              </div>
            </div>
          </a>
        `;
      }).join("");
    });

    // Obras em alta
    _sb.from("works").select("*").order("views_count", { ascending: false }).limit(8).then(function(result) {
      var container = document.getElementById("discover-works");
      if (!container) return;

      var works = result.data || [];
      if (works.length === 0) {
        container.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:20px;color:rgba(255,255,255,0.15);">Nenhuma obra ainda</div>';
        return;
      }

      container.innerHTML = works.map(function(w) {
        return `
          <a href="#/work/${w.id}" style="text-decoration: none; display: block;">
            <div style="border-radius: 14px; overflow: hidden; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06); transition: transform 0.2s;"
                 onmouseover="(this as HTMLElement).style.transform ='translateY(-4px)'" onmouseout="(this as HTMLElement).style.transform ='translateY(0)'">
              <div style="aspect-ratio: 2/3; overflow: hidden;">
                ${w.cover
                  ? `<img src="${w.cover}" style="width:100%;height:100%;object-fit:cover;">`
                  : `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;"><i class="ph ph-book" style="font-size:28px;color:rgba(255,255,255,0.08);"></i></div>`
                }
              </div>
              <div style="padding: 10px;">
                <div style="font-size: 12px; font-weight: 700; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${w.title || "Sem título"}</div>
                <div style="font-size: 10px; color: rgba(255,255,255,0.2);">${w.content_type || ""}</div>
              </div>
            </div>
          </a>
        `;
      }).join("");
    });
  },
};