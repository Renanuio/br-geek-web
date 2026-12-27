// ═══════════════════════════════════════════
//  BR-GEEK — communities (TypeScript)
//  Convertido automaticamente de communities.js
// ═══════════════════════════════════════════
/// <reference path="./types/global.d.ts" />

// ═══════════════════════════════════════════════════════════
//  BR-GEEK — COMMUNITIES MODULE v2
//  Criação com convites, público/privado, posts com mídia
// ═══════════════════════════════════════════════════════════

// @ts-check
const Communities: Record<string, any> = {

  currentCommunity: null,
  activeTab: "discover",
  activeDetailTab: "posts",
  posts: [],
  members: [],
  invites: [],
  pendingImages: [],
  pendingVideo: "",
  _createIsPublic: true,
  _createSelectedContacts: [],

  // ═══ HELPERS ═══

  getUser: function() {
    return {
      id: localStorage.getItem("brgeek_user_id") || "",
      name: localStorage.getItem("brgeek_user_name") || "",
      avatar: localStorage.getItem("brgeek_user_avatar") || "https://api.dicebear.com/9.x/adventurer/svg?seed=geek1"
    };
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

  uid: function() {
    return "id-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8);
  },

  // ═══════════════════════════════════
  //  MAIN PAGE
  // ═══════════════════════════════════

  render: function() {
    var self = this;

    var html = `
    <div id="communities-page" style="max-width: 900px; margin: 0 auto;">
      <!-- HEADER -->
      <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 24px; flex-wrap: wrap; gap: 12px;">
        <div>
          <div style="font-size: 28px; font-weight: 900; color: #fff;">Comunidades</div>
          <div style="font-size: 13px; color: rgba(255,255,255,0.4);">Conecte-se com outros geeks</div>
        </div>
        <button onclick="Communities.renderCreate()" style="
          padding: 12px 24px; border-radius: 14px; border: none;
          background: linear-gradient(135deg, #FF5C4D, #E04030);
          color: #fff; font-weight: 800; font-size: 14px; cursor: pointer;
          display: flex; align-items: center; gap: 8px;
        ">
          <i class="ph ph-plus-circle" style="font-size: 18px;"></i>
          Criar Comunidade
        </button>
      </div>

      <!-- TABS -->
      <div style="display: flex; gap: 8px; margin-bottom: 20px; overflow-x: auto;">
        ${["discover", "my", "invites"].map(function(tab) {
          var labels = { discover: "Descobrir", my: "Minhas", invites: "Convites" };
          var icons = { discover: "compass", my: "users-three", invites: "envelope-open" };
          var active = self.activeTab === tab;
          return `
            <button onclick="Communities.switchTab('${tab}')" style="
              padding: 10px 20px; border-radius: 12px; border: none;
              background: ${active ? "rgba(255,92,77,0.15)" : "rgba(255,255,255,0.05)"};
              color: ${active ? "#FF5C4D" : "rgba(255,255,255,0.4)"};
              font-weight: 700; font-size: 13px; cursor: pointer;
              display: flex; align-items: center; gap: 6px; white-space: nowrap;
            ">
              <i class="ph ph-${icons[tab]}" style="font-size: 16px;"></i>
              ${labels[tab]}
              ${tab === "invites" ? '<span id="invite-badge" style="background:#FF5C4D; color:#fff; border-radius: 8px; padding: 1px 6px; font-size: 10px; display: none;">0</span>' : ""}
            </button>
          `;
        }).join("")}
      </div>

      <!-- SEARCH -->
      <div style="position: relative; margin-bottom: 20px;">
        <i class="ph ph-magnifying-glass" style="position: absolute; left: 16px; top: 50%; transform: translateY(-50%); font-size: 18px; color: rgba(255,255,255,0.25);"></i>
        <input id="community-search" oninput="Communities.handleSearch(this.value)" placeholder="Buscar comunidades..." style="
          width: 100%; padding: 14px 16px 14px 46px;
          background: rgba(255,255,255,0.05); border: 1.5px solid rgba(255,255,255,0.08);
          border-radius: 14px; color: #fff; font-size: 14px; outline: none;
        ">
      </div>

      <!-- CATEGORY -->
      <div style="display: flex; gap: 8px; margin-bottom: 24px; overflow-x: auto; padding-bottom: 4px;">
        ${["Todos", "Mangá", "HQ", "Webtoon", "Anime", "Gaming", "Arte", "Discussão", "Fanfic"].map(function(cat, i) {
          return `
            <button onclick="Communities.filterCategory('${cat}')" id="cat-${i}" class="cat-btn" style="
              padding: 8px 16px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.08);
              background: ${i === 0 ? "rgba(255,255,255,0.1)" : "transparent"};
              color: ${i === 0 ? "#fff" : "rgba(255,255,255,0.4)"};
              font-size: 12px; font-weight: 600; cursor: pointer; white-space: nowrap;
            ">${cat}</button>
          `;
        }).join("")}
      </div>

      <!-- CONTENT -->
      <div id="communities-content">
        <div style="text-align: center; padding: 60px 0; color: rgba(255,255,255,0.3);">
          <div class="spin" style="width: 32px; height: 32px; border: 3px solid rgba(255,255,255,0.1); border-top-color: #FF5C4D; border-radius: 50%; margin: 0 auto 12px;"></div>
          Carregando...
        </div>
      </div>
    </div>`;

    App.renderInMain(html);
    this.loadCommunities();
    this.loadInviteBadge();
  },

  switchTab: function(tab) {
    this.activeTab = tab;
    this.render();
  },

  filterCategory: function(cat) {
    document.querySelectorAll(".cat-btn").forEach(function(btn, i) {
      var labels = ["Todos", "Mangá", "HQ", "Webtoon", "Anime", "Gaming", "Arte", "Discussão", "Fanfic"];
      var active = labels[i] === cat;
      (btn as HTMLElement).style.background = active ? "rgba(255,255,255,0.1)" : "transparent";
      (btn as HTMLElement).style.color = active ? "#fff" : "rgba(255,255,255,0.4)";
    });
    this._activeCategory = cat;
    this.loadCommunities();
  },

  handleSearch: function(query) {
    this._searchQuery = query;
    clearTimeout(this._searchTimeout);
    var self = this;
    this._searchTimeout = setTimeout(function() { self.loadCommunities(); }, 300);
  },

  // ═══════════════════════════════════
  //  LOAD COMMUNITIES
  // ═══════════════════════════════════

  loadCommunities: function() {
    var self = this;
    var user = this.getUser();
    var container = document.getElementById("communities-content");
    if (!container) return;

    if (this.activeTab === "invites") {
      this.loadInvites();
      return;
    }

    _sb.from("communities")
      .select("*")
      .order("member_count", { ascending: false, nullsFirst: false })
      .limit(50)
      .then(function(result) {
        var communities = result.data || [];

        if (self._searchQuery) {
          var q = self._searchQuery.toLowerCase();
          communities = communities.filter(function(c) {
            return (c.name || "").toLowerCase().includes(q) ||
                   (c.description || "").toLowerCase().includes(q);
          });
        }

        if (self._activeCategory && self._activeCategory !== "Todos") {
          communities = communities.filter(function(c) {
            return (c.category || "") === self._activeCategory;
          });
        }

        if (self.activeTab === "my") {
          var userId = user.id;
          // Filtra: minhas comunidades + sou membro
          _sb.from("community_members")
            .select("community_id")
            .eq("user_id", userId)
            .then(function(memberResult) {
              var memberOf = (memberResult.data || []).map(function(m) { return m.community_id; });

              communities = communities.filter(function(c) {
                return c.created_by === userId || c.creator_id === userId || memberOf.indexOf(c.id) >= 0;
              });

              self._renderCommunityList(communities, container);
            });
          return;
        }

        self._renderCommunityList(communities, container);
      });
  },

  _renderCommunityList: function(communities, container) {
    var self = this;

    if (communities.length === 0) {
      container.innerHTML = `
        <div style="text-align: center; padding: 60px 20px;">
          <i class="ph ph-users-three" style="font-size: 64px; color: rgba(255,255,255,0.1);"></i>
          <div style="font-size: 18px; font-weight: 700; color: rgba(255,255,255,0.4); margin: 16px 0 8px;">
            ${this.activeTab === "my" ? "Você não participa de nenhuma comunidade" : "Nenhuma comunidade encontrada"}
          </div>
          <div style="font-size: 13px; color: rgba(255,255,255,0.2);">
            ${this.activeTab === "my" ? "Crie ou entre em uma comunidade!" : "Tente outra busca ou crie uma nova"}
          </div>
        </div>`;
      return;
    }

    container.innerHTML = `
      <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 16px;">
        ${communities.map(function(c) {
          return self.renderCommunityCard(c);
        }).join("")}
      </div>`;
  },

  renderCommunityCard: function(c) {
    var isPrivate = !c.is_public;
    return `
      <div onclick="Communities.renderDetail('${c.id}')" style="
        background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08);
        border-radius: 18px; overflow: hidden; cursor: pointer; transition: all 0.3s ease;
      " onmouseover="(this as HTMLElement).style.borderColor ='rgba(255,92,77,0.3)'; (this as HTMLElement).style.transform ='translateY(-2px)'"
         onmouseout="(this as HTMLElement).style.borderColor ='rgba(255,255,255,0.08)'; (this as HTMLElement).style.transform ='translateY(0)'">
        <div style="height: 120px; background: ${c.cover ? "url(" + c.cover + ") center/cover" : "linear-gradient(135deg, rgba(255,92,77,0.2), rgba(255,184,77,0.1))"}; position: relative;">
          <div style="position: absolute; top: 10px; right: 10px; background: rgba(0,0,0,0.6); padding: 4px 10px; border-radius: 8px; display: flex; align-items: center; gap: 4px;">
            <i class="ph ph-${isPrivate ? "lock" : "globe"}" style="font-size: 12px; color: ${isPrivate ? "#FFB84D" : "#2ECC71"};"></i>
            <span style="font-size: 11px; color: ${isPrivate ? "#FFB84D" : "#2ECC71"}; font-weight: 700;">${isPrivate ? "Privada" : "Pública"}</span>
          </div>
        </div>
        <div style="padding: 16px; margin-top: -24px; position: relative;">
          <div style="width: 48px; height: 48px; border-radius: 14px; border: 3px solid #1a1a2e; overflow: hidden; margin-bottom: 10px;">
            ${c.icon
              ? `<img src="${c.icon}" style="width:100%;height:100%;object-fit:cover;">`
              : `<div style="width:100%;height:100%;background:linear-gradient(135deg,#FF5C4D,#FFB84D);display:flex;align-items:center;justify-content:center;font-size:20px;font-weight:900;color:#fff;">${(c.name || "C").charAt(0).toUpperCase()}</div>`
            }
          </div>
          <div style="font-size: 16px; font-weight: 800; color: #fff; margin-bottom: 4px;">${c.name || "Sem nome"}</div>
          <div style="font-size: 12px; color: rgba(255,255,255,0.4); margin-bottom: 12px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;">
            ${c.description || "Sem descrição"}
          </div>
          <div style="display: flex; align-items: center; gap: 12px; font-size: 11px; color: rgba(255,255,255,0.3);">
            <span><i class="ph ph-users" style="margin-right: 4px;"></i>${c.member_count || c.members_count || 0} membros</span>
            ${c.category ? `<span><i class="ph ph-tag" style="margin-right: 4px;"></i>${c.category}</span>` : ""}
          </div>
        </div>
      </div>`;
  },

  // ═══════════════════════════════════
  //  CREATE — Passo a passo com convites
  // ═══════════════════════════════════
  renderCreate: function() {
    App.renderInMain(`
      <style>
        @keyframes cfFadeUp { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
        .cf-action-btn { transition: all 0.2s ease; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; }
        .cf-action-btn:hover { transform: translateY(-1px); }
        .cf-upload-zone {
          transition: all 0.25s ease; cursor: pointer;
          border: 2px dashed rgba(255,92,77,0.2);
          overflow: hidden; position: relative;
        }
        .cf-upload-zone:hover {
          border-color: rgba(255,92,77,0.45);
          background: rgba(255,92,77,0.05);
        }
        .cf-upload-zone.dragover {
          border-color: rgba(255,92,77,0.6);
          background: rgba(255,92,77,0.1);
          transform: scale(1.01);
        }
        .cf-type-option {
          transition: all 0.2s ease; cursor: pointer;
        }
        .cf-type-option:hover {
          transform: translateY(-2px);
        }
      </style>

      <div style="max-width: 700px; margin: 0 auto;">

        <!-- Header -->
        <div style="text-align: center; margin-bottom: 32px; animation: cfFadeUp 0.4s ease both;">
          <div style="display: inline-flex; align-items: center; gap: 8px; padding: 6px 16px; border-radius: 99px; background: rgba(255,143,171,0.1); border: 1px solid rgba(255,143,171,0.15); margin-bottom: 12px;">
            <i class="ph ph-users-three" style="font-size: 14px; color: #FF8FAB;"></i>
            <span style="font-size: 11px; font-weight: 700; color: #FF8FAB; letter-spacing: 0.5px;">NOVA COMUNIDADE</span>
          </div>
          <h1 style="font-size: 28px; font-weight: 900; color: #F4EDE0; margin: 0;">Criar Comunidade</h1>
          <p style="color: rgba(244,237,224,0.3); font-size: 14px; margin: 8px 0 0;">
            Monte seu espaço e reúna pessoas com os mesmos gostos
          </p>
        </div>

        <!-- ═══════════════════════════════════ -->
        <!--  CAPA DA COMUNIDADE (upload)        -->
        <!-- ═══════════════════════════════════ -->
        <div style="margin-bottom: 24px; animation: cfFadeUp 0.5s ease 0.1s both;">
          <div style="font-size: 11px; font-weight: 700; color: rgba(255,255,255,0.35); margin-bottom: 10px; text-transform: uppercase; letter-spacing: 0.5px;">
            Capa da Comunidade
          </div>

          <div id="community-cover-zone" class="cf-upload-zone"
            style="width: 100%; height: 200px; border-radius: 20px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px;"
            onclick="Communities._pickCover()"
            ondragover="event.preventDefault(); this.classList.add('dragover')"
            ondragleave="this.classList.remove('dragover')"
            ondrop="event.preventDefault(); this.classList.remove('dragover'); Communities._handleDropCover(event)">

            <!-- Placeholder (quando vazio) -->
            <div id="community-cover-placeholder" style="display: flex; flex-direction: column; align-items: center; gap: 10px;">
              <div style="width: 64px; height: 64px; border-radius: 20px; background: rgba(255,92,77,0.08); display: flex; align-items: center; justify-content: center;">
                <i class="ph ph-image-square" style="font-size: 30px; color: rgba(255,92,77,0.3);"></i>
              </div>
              <div style="font-size: 14px; font-weight: 700; color: rgba(255,255,255,0.35);">
                Clique para escolher ou arraste aqui
              </div>
              <div style="font-size: 11px; color: rgba(255,255,255,0.15);">
                PNG, JPG, WebP — até 5MB
              </div>
            </div>

            <!-- Preview (quando tem imagem) -->
            <img id="community-cover-preview"
              style="display: none; width: 100%; height: 100%; object-fit: cover; border-radius: 18px;">

            <!-- Botão remover (só aparece com imagem) -->
            <button id="community-cover-remove"
              onclick="event.stopPropagation(); Communities._removeCover()"
              style="display: none; position: absolute; top: 12px; right: 12px; width: 32px; height: 32px; border-radius: 10px; border: none; background: rgba(0,0,0,0.6); backdrop-filter: blur(10px); color: #fff; cursor: pointer; z-index: 5;">
              <i class="ph ph-x" style="font-size: 16px;"></i>
            </button>
          </div>

          <!-- Botões extras -->
          <div style="display: flex; gap: 8px; margin-top: 10px;">
            <button onclick="event.stopPropagation(); Communities._pickCover()" class="cf-action-btn"
              style="flex: 1; padding: 12px; border: 1px solid rgba(255,92,77,0.2); border-radius: 12px; background: rgba(255,92,77,0.06); color: #FF5C4D; font-family: var(--font-display); font-size: 12px; font-weight: 700; justify-content: center;">
              <i class="ph ph-folder-open" style="font-size: 16px;"></i>
              Escolher do Dispositivo
            </button>
            <button onclick="event.stopPropagation(); Communities._pickCoverCamera()" class="cf-action-btn"
              style="flex: 1; padding: 12px; border: 1px solid rgba(59,130,246,0.2); border-radius: 12px; background: rgba(59,130,246,0.06); color: #3B82F6; font-family: var(--font-display); font-size: 12px; font-weight: 700; justify-content: center;">
              <i class="ph ph-camera" style="font-size: 16px;"></i>
              Tirar Foto
            </button>
          </div>

          <input type="hidden" id="community-cover-data" value="">
        </div>

        <!-- ═══════════════════════════════════ -->
        <!--  ÍCONE DA COMUNIDADE (upload)       -->
        <!-- ═══════════════════════════════════ -->
        <div style="margin-bottom: 24px; animation: cfFadeUp 0.5s ease 0.15s both;">
          <div style="font-size: 11px; font-weight: 700; color: rgba(255,255,255,0.35); margin-bottom: 10px; text-transform: uppercase; letter-spacing: 0.5px;">
            Ícone / Avatar
          </div>

          <div style="display: flex; gap: 18px; align-items: flex-start;">

            <!-- Upload zone do ícone (quadrado) -->
            <div id="community-icon-zone" class="cf-upload-zone"
              style="width: 110px; height: 110px; border-radius: 24px; flex-shrink: 0; display: flex; align-items: center; justify-content: center;"
              onclick="Communities._pickIcon()"
              ondragover="event.preventDefault(); this.classList.add('dragover')"
              ondragleave="this.classList.remove('dragover')"
              ondrop="event.preventDefault(); this.classList.remove('dragover'); Communities._handleDropIcon(event)">

              <!-- Placeholder -->
              <div id="community-icon-placeholder" style="display: flex; flex-direction: column; align-items: center; gap: 6px;">
                <i class="ph ph-image" style="font-size: 28px; color: rgba(255,92,77,0.25);"></i>
                <div style="font-size: 9px; color: rgba(255,255,255,0.15);">Ícone</div>
              </div>

              <!-- Preview -->
              <img id="community-icon-preview"
                style="display: none; width: 100%; height: 100%; object-fit: cover; border-radius: 22px;">

              <!-- Botão remover -->
              <button id="community-icon-remove"
                onclick="event.stopPropagation(); Communities._removeIcon()"
                style="display: none; position: absolute; top: 4px; right: 4px; width: 24px; height: 24px; border-radius: 8px; border: none; background: rgba(0,0,0,0.6); backdrop-filter: blur(10px); color: #fff; cursor: pointer; z-index: 5;">
                <i class="ph ph-x" style="font-size: 12px;"></i>
              </button>
            </div>

            <!-- Info + botões -->
            <div style="flex: 1;">
              <div style="font-size: 12px; color: rgba(255,255,255,0.25); line-height: 1.6; margin-bottom: 12px;">
                O ícone aparece nos cards, buscas e no perfil da comunidade.<br>
                <strong style="color: rgba(255,255,255,0.35);">Recomendado:</strong> imagem quadrada, mínimo 200x200px.
              </div>

              <div style="display: flex; gap: 8px;">
                <button onclick="Communities._pickIcon()" class="cf-action-btn"
                  style="padding: 10px 18px; border: 1px solid rgba(255,92,77,0.2); border-radius: 12px; background: rgba(255,92,77,0.06); color: #FF5C4D; font-family: var(--font-display); font-size: 12px; font-weight: 700;">
                  <i class="ph ph-folder-open" style="font-size: 15px;"></i>
                  Escolher
                </button>
                <button onclick="Communities._pickIconCamera()" class="cf-action-btn"
                  style="padding: 10px 18px; border: 1px solid rgba(59,130,246,0.2); border-radius: 12px; background: rgba(59,130,246,0.06); color: #3B82F6; font-family: var(--font-display); font-size: 12px; font-weight: 700;">
                  <i class="ph ph-camera" style="font-size: 15px;"></i>
                  Câmera
                </button>
              </div>
            </div>
          </div>

          <input type="hidden" id="community-icon-data" value="">
        </div>

        <!-- ═══════════════════════════════════ -->
        <!--  NOME                                -->
        <!-- ═══════════════════════════════════ -->
        <div style="margin-bottom: 20px; animation: cfFadeUp 0.5s ease 0.2s both;">
          <div style="font-size: 11px; font-weight: 700; color: rgba(255,255,255,0.35); margin-bottom: 8px; text-transform: uppercase; letter-spacing: 0.5px;">
            Nome da Comunidade
          </div>
          <input id="community-name" placeholder="Ex: Clube do Mangá Brasileiro"
            maxlength="50"
            style="width: 100%; padding: 15px 18px; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); border-radius: 16px; color: #fff; font-size: 15px; font-weight: 600; outline: none; transition: border-color 0.2s;"
            onfocus="(this as HTMLElement).style.borderColor ='rgba(255,92,77,0.3)'"
            onblur="(this as HTMLElement).style.borderColor ='rgba(255,255,255,0.08)'">
        </div>

        <!-- ═══════════════════════════════════ -->
        <!--  DESCRIÇÃO                           -->
        <!-- ═══════════════════════════════════ -->
        <div style="margin-bottom: 20px; animation: cfFadeUp 0.5s ease 0.25s both;">
          <div style="font-size: 11px; font-weight: 700; color: rgba(255,255,255,0.35); margin-bottom: 8px; text-transform: uppercase; letter-spacing: 0.5px;">
            Descrição
          </div>
          <textarea id="community-desc" placeholder="Sobre o que é a comunidade? Quem pode participar?" rows="4"
            maxlength="500"
            style="width: 100%; padding: 15px 18px; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); border-radius: 16px; color: #fff; font-size: 14px; outline: none; resize: vertical; line-height: 1.6; transition: border-color 0.2s;"
            onfocus="(this as HTMLElement).style.borderColor ='rgba(255,92,77,0.3)'"
            onblur="(this as HTMLElement).style.borderColor ='rgba(255,255,255,0.08)'"></textarea>
        </div>

        <!-- ═══════════════════════════════════ -->
        <!--  CATEGORIA                           -->
        <!-- ═══════════════════════════════════ -->
        <div style="margin-bottom: 20px; animation: cfFadeUp 0.5s ease 0.3s both;">
          <div style="font-size: 11px; font-weight: 700; color: rgba(255,255,255,0.35); margin-bottom: 10px; text-transform: uppercase; letter-spacing: 0.5px;">
            Categoria
          </div>
          <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(130px, 1fr)); gap: 8px;">
            ${[
              { id: "anime", icon: "play-circle", label: "Anime", color: "#3B82F6" },
              { id: "manga", icon: "book-open", label: "Mangá", color: "#FF5C4D" },
              { id: "games", icon: "game-controller", label: "Games", color: "#2ECC71" },
              { id: "hq", icon: "scroll", label: "HQs", color: "#FFB84D" },
              { id: "cosplay", icon: "dress", label: "Cosplay", color: "#FF8FAB" },
              { id: "tech", icon: "cpu", label: "Tech", color: "#38BDF8" },
              { id: "music", icon: "music-note", label: "Música", color: "#A855F7" },
              { id: "other", icon: "sparkle", label: "Outro", color: "#69DB7C" },
            ].map(function(c, i) {
              return `
                <div onclick="Communities._selectCategory('${c.id}', this)" class="cf-type-option"
                  data-cat="${c.id}"
                  style="padding: 14px 10px; border: 2px solid ${i === 0 ? c.color + "40" : "rgba(255,255,255,0.06)"}; border-radius: 14px; text-align: center; background: ${i === 0 ? c.color + "08" : "transparent"};">
                  <i class="ph ph-${c.icon}" style="font-size: 22px; color: ${i === 0 ? c.color : "rgba(255,255,255,0.25)"};"></i>
                  <div style="font-size: 11px; font-weight: 700; color: ${i === 0 ? c.color : "rgba(255,255,255,0.35)"}; margin-top: 5px;">${c.label}</div>
                </div>
              `;
            }).join("")}
          </div>
          <input type="hidden" id="community-category" value="anime">
        </div>

        <!-- ═══════════════════════════════════ -->
        <!--  PRIVACIDADE                         -->
        <!-- ═══════════════════════════════════ -->
        <div style="margin-bottom: 28px; animation: cfFadeUp 0.5s ease 0.35s both;">
          <div style="font-size: 11px; font-weight: 700; color: rgba(255,255,255,0.35); margin-bottom: 10px; text-transform: uppercase; letter-spacing: 0.5px;">
            Privacidade
          </div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
            <div onclick="Communities._selectPrivacy('public', this)" id="cf-privacy-public"
              style="padding: 16px; border: 2px solid rgba(46,204,113,0.3); border-radius: 16px; cursor: pointer; text-align: center; background: rgba(46,204,113,0.06); transition: all 0.2s;">
              <i class="ph ph-globe" style="font-size: 24px; color: #2ECC71;"></i>
              <div style="font-size: 13px; font-weight: 700; color: #2ECC71; margin-top: 6px;">Pública</div>
              <div style="font-size: 10px; color: rgba(46,204,113,0.5); margin-top: 3px;">Qualquer um pode ver e entrar</div>
            </div>
            <div onclick="Communities._selectPrivacy('private', this)" id="cf-privacy-private"
              style="padding: 16px; border: 2px solid rgba(255,255,255,0.06); border-radius: 16px; cursor: pointer; text-align: center; transition: all 0.2s;">
              <i class="ph ph-lock" style="font-size: 24px; color: rgba(255,255,255,0.35);"></i>
              <div style="font-size: 13px; font-weight: 700; color: rgba(255,255,255,0.35); margin-top: 6px;">Privada</div>
              <div style="font-size: 10px; color: rgba(255,255,255,0.18); margin-top: 3px;">Apenas membros aprovados</div>
            </div>
          </div>
          <input type="hidden" id="community-privacy" value="public">
        </div>

        <!-- ═══════════════════════════════════ -->
        <!--  BOTÃO CRIAR                         -->
        <!-- ═══════════════════════════════════ -->
        <button onclick="Communities.createCommunity()" class="cf-action-btn"
          style="width: 100%; padding: 18px; border: none; border-radius: 18px; background: linear-gradient(135deg, #FF5C4D, #E04030); color: #fff; font-family: var(--font-display); font-size: 17px; font-weight: 800; justify-content: center; box-shadow: 0 12px 40px rgba(255,92,77,0.3); animation: cfFadeUp 0.5s ease 0.4s both;">
          <i class="ph ph-users-three" style="font-size: 22px;"></i>
          Criar Comunidade
        </button>

        <div style="height: 40px;"></div>
      </div>
    `);
  },

  // ═══════════════════════════════════════════
  //  FILE PICKER — CAPA
  // ═══════════════════════════════════════════

  _coverData: "",
  _iconData: "",

  _pickCover: function() {
    FilePicker.pickImage(function(result) {
      var preview = document.getElementById("community-cover-preview");
      var placeholder = document.getElementById("community-cover-placeholder");
      var removeBtn = document.getElementById("community-cover-remove");
      var hidden = document.getElementById("community-cover-data");

      if (preview) {
        preview.src = result.dataUrl;
        (preview as HTMLElement).style.display = "block";
      }
      if (placeholder) (placeholder as HTMLElement).style.display = "none";
      if (removeBtn) (removeBtn as HTMLElement).style.display = "flex";
      if (hidden) (hidden as HTMLInputElement).value = result.dataUrl;

      Communities._coverData = result.dataUrl;
      App.toast("success", "Capa selecionada!", result.name);
    }, { maxSize: 5 * 1024 * 1024 });
  },

  _pickCoverCamera: function() {
    FilePicker.pickImage(function(result) {
      var preview = document.getElementById("community-cover-preview");
      var placeholder = document.getElementById("community-cover-placeholder");
      var removeBtn = document.getElementById("community-cover-remove");
      var hidden = document.getElementById("community-cover-data");

      if (preview) {
        preview.src = result.dataUrl;
        (preview as HTMLElement).style.display = "block";
      }
      if (placeholder) (placeholder as HTMLElement).style.display = "none";
      if (removeBtn) (removeBtn as HTMLElement).style.display = "flex";
      if (hidden) (hidden as HTMLInputElement).value = result.dataUrl;

      Communities._coverData = result.dataUrl;
      App.toast("success", "Foto capturada!", result.name);
    }, { capture: true, maxSize: 5 * 1024 * 1024 });
  },

  _removeCover: function() {
    var preview = document.getElementById("community-cover-preview");
    var placeholder = document.getElementById("community-cover-placeholder");
    var removeBtn = document.getElementById("community-cover-remove");
    var hidden = document.getElementById("community-cover-data");

    if (preview) { preview.src = ""; (preview as HTMLElement).style.display = "none"; }
    if (placeholder) (placeholder as HTMLElement).style.display = "flex";
    if (removeBtn) (removeBtn as HTMLElement).style.display = "none";
    if (hidden) (hidden as HTMLInputElement).value = "";

    Communities._coverData = "";
  },

  _handleDropCover: function(event) {
    var files = Array.from(event.dataTransfer.files || []).filter(function(f) {
      return f.type.startsWith("image/");
    });

    if (files.length === 0) return;

    var file = files[0];
    if (file.size > 5 * 1024 * 1024) {
      App.toast("error", "Muito grande", "Máximo 5MB");
      return;
    }

    var reader = new FileReader();
    reader.onload = function(ev) {
      var preview = document.getElementById("community-cover-preview");
      var placeholder = document.getElementById("community-cover-placeholder");
      var removeBtn = document.getElementById("community-cover-remove");
      var hidden = document.getElementById("community-cover-data");

      if (preview) { preview.src = (ev.target as FileReader).result; (preview as HTMLElement).style.display = "block"; }
      if (placeholder) (placeholder as HTMLElement).style.display = "none";
      if (removeBtn) (removeBtn as HTMLElement).style.display = "flex";
      if (hidden) (hidden as HTMLInputElement).value = (ev.target as FileReader).result;

      Communities._coverData = (ev.target as FileReader).result;
      App.toast("success", "Capa adicionada!", file.name);
    };
    reader.readAsDataURL(file);
  },

  // ═══════════════════════════════════════════
  //  FILE PICKER — ÍCONE
  // ═══════════════════════════════════════════

  _pickIcon: function() {
    FilePicker.pickImage(function(result) {
      var preview = document.getElementById("community-icon-preview");
      var placeholder = document.getElementById("community-icon-placeholder");
      var removeBtn = document.getElementById("community-icon-remove");
      var hidden = document.getElementById("community-icon-data");

      if (preview) {
        preview.src = result.dataUrl;
        (preview as HTMLElement).style.display = "block";
      }
      if (placeholder) (placeholder as HTMLElement).style.display = "none";
      if (removeBtn) (removeBtn as HTMLElement).style.display = "flex";
      if (hidden) (hidden as HTMLInputElement).value = result.dataUrl;

      Communities._iconData = result.dataUrl;
      App.toast("success", "Ícone selecionado!", result.name);
    }, { maxSize: 2 * 1024 * 1024 });
  },

  _pickIconCamera: function() {
    FilePicker.pickImage(function(result) {
      var preview = document.getElementById("community-icon-preview");
      var placeholder = document.getElementById("community-icon-placeholder");
      var removeBtn = document.getElementById("community-icon-remove");
      var hidden = document.getElementById("community-icon-data");

      if (preview) {
        preview.src = result.dataUrl;
        (preview as HTMLElement).style.display = "block";
      }
      if (placeholder) (placeholder as HTMLElement).style.display = "none";
      if (removeBtn) (removeBtn as HTMLElement).style.display = "flex";
      if (hidden) (hidden as HTMLInputElement).value = result.dataUrl;

      Communities._iconData = result.dataUrl;
      App.toast("success", "Foto capturada!", result.name);
    }, { capture: true, maxSize: 2 * 1024 * 1024 });
  },

  _removeIcon: function() {
    var preview = document.getElementById("community-icon-preview");
    var placeholder = document.getElementById("community-icon-placeholder");
    var removeBtn = document.getElementById("community-icon-remove");
    var hidden = document.getElementById("community-icon-data");

    if (preview) { preview.src = ""; (preview as HTMLElement).style.display = "none"; }
    if (placeholder) (placeholder as HTMLElement).style.display = "flex";
    if (removeBtn) (removeBtn as HTMLElement).style.display = "none";
    if (hidden) (hidden as HTMLInputElement).value = "";

    Communities._iconData = "";
  },

  _handleDropIcon: function(event) {
    var files = Array.from(event.dataTransfer.files || []).filter(function(f) {
      return f.type.startsWith("image/");
    });

    if (files.length === 0) return;

    var file = files[0];
    if (file.size > 2 * 1024 * 1024) {
      App.toast("error", "Muito grande", "Máximo 2MB");
      return;
    }

    var reader = new FileReader();
    reader.onload = function(ev) {
      var preview = document.getElementById("community-icon-preview");
      var placeholder = document.getElementById("community-icon-placeholder");
      var removeBtn = document.getElementById("community-icon-remove");
      var hidden = document.getElementById("community-icon-data");

      if (preview) { preview.src = (ev.target as FileReader).result; (preview as HTMLElement).style.display = "block"; }
      if (placeholder) (placeholder as HTMLElement).style.display = "none";
      if (removeBtn) (removeBtn as HTMLElement).style.display = "flex";
      if (hidden) (hidden as HTMLInputElement).value = (ev.target as FileReader).result;

      Communities._iconData = (ev.target as FileReader).result;
      App.toast("success", "Ícone adicionado!", file.name);
    };
    reader.readAsDataURL(file);
  },

  // ═══════════════════════════════════════════
  //  SELECT CATEGORY
  // ═══════════════════════════════════════════

  _selectCategory: function(cat, el) {
    document.getElementById("community-category").value = cat;

    var colors = {
      anime: "#3B82F6", manga: "#FF5C4D", games: "#2ECC71", hq: "#FFB84D",
      cosplay: "#FF8FAB", tech: "#38BDF8", music: "#A855F7", other: "#69DB7C"
    };

    document.querySelectorAll("[data-cat]").forEach(function(opt) {
      var c = opt.getAttribute("data-cat");
      var isActive = c === cat;
      var color = colors[c] || "#FF5C4D";

      (opt as HTMLElement).style.borderColor = isActive ? color + "40" : "rgba(255,255,255,0.06)";
      (opt as HTMLElement).style.background = isActive ? color + "08" : "transparent";

      var icon = opt.querySelector("i");
      if (icon) (icon as HTMLElement).style.color = isActive ? color : "rgba(255,255,255,0.25)";

      var label = opt.querySelector("div");
      if (label) (label as HTMLElement).style.color = isActive ? color : "rgba(255,255,255,0.35)";
    });
  },

  // ═══════════════════════════════════════════
  //  SELECT PRIVACY
  // ═══════════════════════════════════════════

  _selectPrivacy: function(val, el) {
    document.getElementById("community-privacy").value = val;

    var pubEl = document.getElementById("cf-privacy-public");
    var privEl = document.getElementById("cf-privacy-private");

    if (val === "public") {
      (pubEl as HTMLElement).style.borderColor = "rgba(46,204,113,0.3)";
      (pubEl as HTMLElement).style.background = "rgba(46,204,113,0.06)";
      (privEl as HTMLElement).style.borderColor = "rgba(255,255,255,0.06)";
      (privEl as HTMLElement).style.background = "transparent";
    } else {
      (privEl as HTMLElement).style.borderColor = "rgba(255,184,77,0.3)";
      (privEl as HTMLElement).style.background = "rgba(255,184,77,0.06)";
      (pubEl as HTMLElement).style.borderColor = "rgba(255,255,255,0.06)";
      (pubEl as HTMLElement).style.background = "transparent";
    }
  },

  // ═══════════════════════════════════════════
  //  CREATE COMMUNITY (com upload de imagens)
  // ═══════════════════════════════════════════

  createCommunity: function() {
    var self = this;

    var name = (document.getElementById("community-name") || {}).value || "";
    var desc = (document.getElementById("community-desc") || {}).value || "";
    var category = (document.getElementById("community-category") || {}).value || "anime";
    var privacy = (document.getElementById("community-privacy") || {}).value || "public";
    var coverData = this._coverData || "";
    var iconData = this._iconData || "";

    if (!name.trim()) {
      App.toast("error", "Nome obrigatório", "Dê um nome à comunidade");
      return;
    }

    if (name.trim().length < 3) {
      App.toast("error", "Nome muito curto", "Mínimo 3 caracteres");
      return;
    }

    var userId = (typeof Api !== "undefined" && Api.getUserId) ? Api.getUserId() : (localStorage.getItem("brgeek_user_id") || "");
    if (!userId) {
      App.toast("error", "Erro", "Faça login novamente");
      return;
    }

    var commId = "comm-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8);

    App.toast("info", "Criando comunidade...", "Aguarde");

    // ── Cria a comunidade primeiro ──
    _sb.from("communities").insert({
      id: commId,
      name: name.trim(),
      description: desc.trim(),
      category: category,
      is_private: privacy === "private",
      cover_url: "",
      icon_url: "",
      owner_id: userId,
      member_count: 1,
      created_at: new Date().toISOString()
    }).then(function(result) {
      if (result.error) {
        console.error("[COMM] Erro:", result.error);
        App.toast("error", "Erro", "Não foi possível criar");
        return;
      }

      // ── Upload da capa ──
      if (coverData) {
        FilePicker.uploadToStorage(coverData, "communities", commId + "/cover.png", function(url) {
          _sb.from("communities").update({ cover_url: url }).eq("id", commId).then(function(){});
        });
      }

      // ── Upload do ícone ──
      if (iconData) {
        FilePicker.uploadToStorage(iconData, "communities", commId + "/icon.png", function(url) {
          _sb.from("communities").update({ icon_url: url }).eq("id", commId).then(function(){});
        });
      }

      // ── Adiciona o dono como membro ──
      _sb.from("community_members").insert({
        id: "cm-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8),
        community_id: commId,
        user_id: userId,
        role: "owner",
        joined_at: new Date().toISOString()
      }).then(function() {
        App.toast("success", "Comunidade criada!", name.trim());
        window.location.hash = "#/community/" + commId;
      }).catch(function() {
        App.toast("success", "Comunidade criada!", name.trim());
        window.location.hash = "#/community/" + commId;
      });
    });
  },

  setVisibilidade: function(isPublic) {
    this._createIsPublic = isPublic;

    var publicCard = document.getElementById("cc-public-card");
    var privateCard = document.getElementById("cc-private-card");
    var publicCheck = document.getElementById("cc-public-check");
    var privateCheck = document.getElementById("cc-private-check");
    var privateInfo = document.getElementById("cc-private-info");

    if (isPublic) {
      if (publicCard) { (publicCard as HTMLElement).style.borderColor = "#2ECC71"; (publicCard as HTMLElement).style.background = "rgba(46,204,113,0.08)"; }
      if (privateCard) { (privateCard as HTMLElement).style.borderColor = "rgba(255,255,255,0.08)"; (privateCard as HTMLElement).style.background = "transparent"; }
      if (publicCheck) (publicCheck as HTMLElement).style.visibility = "visible";
      if (privateCheck) (privateCheck as HTMLElement).style.visibility = "hidden";
      if (privateInfo) (privateInfo as HTMLElement).style.display = "none";
    } else {
      if (privateCard) { (privateCard as HTMLElement).style.borderColor = "#FFB84D"; (privateCard as HTMLElement).style.background = "rgba(255,184,77,0.08)"; }
      if (publicCard) { (publicCard as HTMLElement).style.borderColor = "rgba(255,255,255,0.08)"; (publicCard as HTMLElement).style.background = "transparent"; }
      if (privateCheck) (privateCheck as HTMLElement).style.visibility = "visible";
      if (publicCheck) (publicCheck as HTMLElement).style.visibility = "hidden";
      if (privateInfo) (privateInfo as HTMLElement).style.display = "block";
    }
  },

  quickAddFollowers: function() {
    var self = this;
    var user = this.getUser();

    App.toast("info", "Buscando...", "Carregando seus seguidores");

    _sb.from("follows")
      .select("follower_id")
      .eq("following_id", user.id)
      .limit(20)
      .then(function(result) {
        var ids = (result.data || []).map(function(f) { return f.follower_id; });
        if (ids.length === 0) {
          App.toast("info", "Ops", "Você ainda não tem seguidores");
          return;
        }

        _sb.from("profiles").select("id, name, avatar").in("id", ids).then(function(profileResult) {
          var added = 0;
          (profileResult.data || []).forEach(function(p) {
            var exists = self._createSelectedContacts.some(function(c) { return c.id === p.id; });
            if (!exists) {
              self._createSelectedContacts.push({ id: p.id, name: p.name, avatar: p.avatar || "" });
              added++;
            }
          });

          self._updateSelectedContactsUI();
          App.toast("success", "Adicionados", added + " seguidores adicionados à lista");
        });
      });
  },

  quickAddFollowing: function() {
    var self = this;
    var user = this.getUser();

    App.toast("info", "Buscando...", "Carregando quem você segue");

    _sb.from("follows")
      .select("following_id")
      .eq("follower_id", user.id)
      .limit(20)
      .then(function(result) {
        var ids = (result.data || []).map(function(f) { return f.following_id; });
        if (ids.length === 0) {
          App.toast("info", "Ops", "Você ainda não segue ninguém");
          return;
        }

        _sb.from("profiles").select("id, name, avatar").in("id", ids).then(function(profileResult) {
          var added = 0;
          (profileResult.data || []).forEach(function(p) {
            var exists = self._createSelectedContacts.some(function(c) { return c.id === p.id; });
            if (!exists) {
              self._createSelectedContacts.push({ id: p.id, name: p.name, avatar: p.avatar || "" });
              added++;
            }
          });

          self._updateSelectedContactsUI();
          App.toast("success", "Adicionados", added + " pessoas adicionadas à lista");
        });
      });
  },

  _updateSelectedContactsUI: function() {
    var selectedContainer = document.getElementById("cc-contacts-picker-selected");
    if (!selectedContainer) return;

    selectedContainer.innerHTML = this._createSelectedContacts.map(function(c) {
      return `
        <div style="display: flex; align-items: center; gap: 6px; padding: 6px 12px; background: rgba(255,92,77,0.12); border: 1px solid rgba(255,92,77,0.2); border-radius: 10px;">
          <div style="width: 22px; height: 22px; border-radius: 8px; overflow: hidden;">
            <img src="${c.avatar || "https://api.dicebear.com/9.x/adventurer/svg?seed=geek1"}" style="width:100%;height:100%;object-fit:cover;">
          </div>
          <span style="font-size: 12px; color: #FF5C4D; font-weight: 600;">${c.name}</span>
          <button onclick="Communities._removeContact('${c.id}')" style="
            width: 18px; height: 18px; border-radius: 50%; border: none;
            background: rgba(255,92,77,0.2); color: #FF5C4D; cursor: pointer; font-size: 10px;
          ">✕</button>
        </div>
      `;
    }).join("");
  },

  _removeContact: function(userId) {
    this._createSelectedContacts = this._createSelectedContacts.filter(function(c) {
      return c.id !== userId;
    });
    this._updateSelectedContactsUI();
  },

  // ═══════════════════════════════════
  //  HANDLE CREATE (com convites)
  // ═══════════════════════════════════

 handleCreate: function() {
    var self = this;
    var user = this.getUser();

    var name = (document.getElementById("cc-name") || {}).value || "";
    var desc = (document.getElementById("cc-desc") || {}).value || "";
    var category = (document.getElementById("cc-category") || {}).value || "Discussão";
    var rules = (document.getElementById("cc-rules") || {}).value || "";
    var isPublic = this._createIsPublic;

    // ★ Pega imagens do Upload system (fotos do dispositivo)
    var cover = "";
    var icon = "";

    if (typeof Upload !== "undefined") {
      cover = Upload.getValue("cc-cover-upload") || (document.getElementById("cc-cover") || {}).value || "";
      icon = Upload.getValue("cc-icon-upload") || (document.getElementById("cc-icon") || {}).value || "";
    } else {
      cover = (document.getElementById("cc-cover") || {}).value || "";
      icon = (document.getElementById("cc-icon") || {}).value || "";
    }

    if (!name.trim()) {
      App.toast("error", "Nome obrigatório", "Dê um nome para sua comunidade");
      return;
    }

    if (typeof Security !== "undefined") {
      if (Security.isSQLInjection(name) || Security.isSQLInjection(desc)) {
        App.toast("error", "Conteúdo inválido", "Detectamos caracteres não permitidos");
        return;
      }
    }

    App.toast("info", "Criando comunidade...", "Aguarde");

    var communityId = this.uid();
    var contacts = this._createSelectedContacts;
    var totalMembers = 1 + contacts.length;

    var community = {
      id: communityId,
      name: name.trim(),
      description: desc.trim(),
      category: category,
      cover: cover.trim(),
      icon: icon.trim(),
      rules: rules.trim(),
      is_public: isPublic,
      created_by: user.id,
      creator_id: user.id,
      member_count: totalMembers,
      members_count: totalMembers,
      posts_count: 0,
      online_count: 0,
      tags: [],
      created_at: new Date().toISOString()
    };

    _sb.from("communities").insert(community).then(function(result) {
      if (result.error) {
        App.toast("error", "Erro", result.error.message);
        return;
      }

      // Criador como owner
      var memberInserts = [{
        id: self.uid(),
        community_id: communityId,
        user_id: user.id,
        role: "owner",
        joined_at: new Date().toISOString()
      }];

      contacts.forEach(function(c) {
        if (isPublic) {
          memberInserts.push({
            id: self.uid(),
            community_id: communityId,
            user_id: c.id,
            role: "member",
            joined_at: new Date().toISOString()
          });
        }
      });

      _sb.from("community_members").insert(memberInserts).then(function() {

        if (!isPublic && contacts.length > 0) {
          // Privada: envia convites
          var inviteInserts = contacts.map(function(c) {
            return {
              id: self.uid(),
              community_id: communityId,
              community_name: name.trim(),
              community_icon: icon.trim(),
              inviter_id: user.id,
              inviter_name: user.name,
              inviter_avatar: user.avatar,
              invitee_id: c.id,
              status: "pending",
              created_at: new Date().toISOString()
            };
          });

          _sb.from("community_invites").insert(inviteInserts).then(function() {
            App.toast("success", "Criada!", "Comunidade privada criada! Convites enviados para " + contacts.length + " pessoas");
            self.renderDetail(communityId);
          });

        } else if (contacts.length > 0) {
          // Pública: notifica adicionados
          var notifInserts = contacts.map(function(c) {
            return {
              id: self.uid(),
              user_id: c.id,
              title: "Você foi adicionado!",
              message: user.name + " te adicionou à comunidade " + name.trim(),
              type: "community_invite",
              read: false,
              from_user_id: user.id,
              from_user_name: user.name,
              from_user_avatar: user.avatar,
              body: "te adicionou à comunidade",
              reference_id: communityId,
              reference_type: "community",
              created_at: new Date().toISOString()
            };
          });

          _sb.from("notifications").insert(notifInserts).then(function() {
            App.toast("success", "Criada!", "Comunidade criada! " + contacts.length + " pessoas adicionadas");
            self.renderDetail(communityId);
          });

        } else {
          App.toast("success", "Criada!", "Sua comunidade está pronta!");
          self.renderDetail(communityId);
        }
      });
    });
  },

  // ═══════════════════════════════════
  //  DETAIL
  // ═══════════════════════════════════

  renderDetail: function(communityId) {
    var self = this;
    var user = this.getUser();

    App.renderInMain(`
      <div style="text-align: center; padding: 60px 0; color: rgba(255,255,255,0.3);">
        <div class="spin" style="width: 32px; height: 32px; border: 3px solid rgba(255,255,255,0.1); border-top-color: #FF5C4D; border-radius: 50%; margin: 0 auto 12px;"></div>
        Carregando...
      </div>
    `);

    _sb.from("communities").select("*").eq("id", communityId).maybeSingle().then(function(result) {
      var community = result.data;
      if (!community) {
        App.renderInMain(`
          <div style="text-align: center; padding: 60px 20px;">
            <i class="ph ph-warning" style="font-size: 64px; color: rgba(255,255,255,0.1);"></i>
            <div style="font-size: 18px; color: rgba(255,255,255,0.4); margin-top: 16px;">Comunidade não encontrada</div>
            <button onclick="Communities.render()" style="margin-top: 16px; padding: 12px 24px; border: 1px solid rgba(255,255,255,0.1); border-radius: 12px; background: transparent; color: rgba(255,255,255,0.5); cursor: pointer;">← Voltar</button>
          </div>
        `);
        return;
      }

      self.currentCommunity = community;

      _sb.from("community_members").select("*")
        .eq("community_id", communityId)
        .eq("user_id", user.id)
        .maybeSingle()
        .then(function(memberResult) {
          var isMember = !!memberResult.data;
          var isOwner = community.created_by === user.id || community.creator_id === user.id;
          var isPrivate = !community.is_public;

          if (isPrivate && !isMember && !isOwner) {
            App.renderInMain(`
              <div style="max-width: 500px; margin: 40px auto; text-align: center;">
                <div style="width: 80px; height: 80px; border-radius: 24px; background: rgba(255,184,77,0.1); display: flex; align-items: center; justify-content: center; margin: 0 auto 20px;">
                  <i class="ph ph-lock" style="font-size: 40px; color: #FFB84D;"></i>
                </div>
                <div style="font-size: 24px; font-weight: 900; color: #fff; margin-bottom: 8px;">${community.name}</div>
                <div style="font-size: 14px; color: rgba(255,255,255,0.4); margin-bottom: 24px;">
                  Comunidade privada — apenas por convite
                </div>
                <button onclick="Communities.render()" style="padding: 12px 24px; border: 1px solid rgba(255,255,255,0.1); border-radius: 12px; background: transparent; color: rgba(255,255,255,0.5); cursor: pointer;">← Voltar</button>
              </div>
            `);
            return;
          }

          // Render detalhe
          var html = `
          <div style="max-width: 900px; margin: 0 auto;">
            <!-- COVER -->
            <div style="height: 220px; border-radius: 20px; overflow: hidden; margin-bottom: -40px; position: relative; background: ${community.cover ? "url(" + community.cover + ") center/cover" : "linear-gradient(135deg, rgba(255,92,77,0.3), rgba(255,184,77,0.2))"};">
              <div style="position: absolute; inset: 0; background: linear-gradient(transparent 40%, rgba(20,20,35,0.9));"></div>
              <button onclick="Communities.render()" style="
                position: absolute; top: 16px; left: 16px; width: 40px; height: 40px;
                border-radius: 12px; border: none; background: rgba(0,0,0,0.5);
                color: #fff; cursor: pointer; display: flex; align-items: center; justify-content: center;
              "><i class="ph ph-arrow-left" style="font-size: 18px;"></i></button>

              <!-- Badges -->
              <div style="position: absolute; top: 16px; right: 16px; display: flex; gap: 8px;">
                <div style="background: rgba(0,0,0,0.6); padding: 6px 12px; border-radius: 10px; display: flex; align-items: center; gap: 6px;">
                  <i class="ph ph-${isPrivate ? "lock" : "globe"}" style="font-size: 14px; color: ${isPrivate ? "#FFB84D" : "#2ECC71"};"></i>
                  <span style="font-size: 12px; color: ${isPrivate ? "#FFB84D" : "#2ECC71"}; font-weight: 700;">${isPrivate ? "Privada" : "Pública"}</span>
                </div>
              </div>
            </div>

            <!-- HEADER -->
            <div style="padding: 0 16px; margin-bottom: 20px;">
              <div style="display: flex; align-items: flex-end; gap: 16px; flex-wrap: wrap;">
                <div style="width: 80px; height: 80px; border-radius: 20px; border: 4px solid #1a1a2e; overflow: hidden; flex-shrink: 0;">
                  ${community.icon
                    ? `<img src="${community.icon}" style="width:100%;height:100%;object-fit:cover;">`
                    : `<div style="width:100%;height:100%;background:linear-gradient(135deg,#FF5C4D,#FFB84D);display:flex;align-items:center;justify-content:center;font-size:32px;font-weight:900;color:#fff;">${(community.name || "C").charAt(0).toUpperCase()}</div>`
                  }
                </div>
                <div style="flex: 1; min-width: 200px;">
                  <div style="font-size: 26px; font-weight: 900; color: #fff;">${community.name}</div>
                  <div style="display: flex; align-items: center; gap: 12px; margin-top: 6px; font-size: 13px; color: rgba(255,255,255,0.4);">
                    <span><i class="ph ph-users" style="margin-right: 4px;"></i>${community.member_count || community.members_count || 1} membros</span>
                    ${community.category ? `<span><i class="ph ph-tag" style="margin-right: 4px;"></i>${community.category}</span>` : ""}
                    <span><i class="ph ph-chat-circle-text" style="margin-right: 4px;"></i>${community.posts_count || 0} posts</span>
                  </div>
                </div>
                <div style="display: flex; gap: 8px;">
                  ${!isMember && !isOwner ? `
                    <button onclick="Communities.joinCommunity('${community.id}')" style="
                      padding: 12px 24px; border: none; border-radius: 12px;
                      background: linear-gradient(135deg, #FF5C4D, #E04030);
                      color: #fff; font-weight: 800; font-size: 14px; cursor: pointer;
                    "><i class="ph ph-plus" style="margin-right: 6px;"></i>Entrar</button>
                  ` : ""}
                  ${isMember && !isOwner ? `
                    <button onclick="Communities.leaveCommunity('${community.id}')" style="
                      padding: 12px 24px; border: 1px solid rgba(255,255,255,0.1); border-radius: 12px;
                      background: transparent; color: rgba(255,255,255,0.5); font-weight: 700; font-size: 13px; cursor: pointer;
                    "><i class="ph ph-sign-out" style="margin-right: 6px;"></i>Sair</button>
                  ` : ""}
                  ${isOwner ? `
                    <button onclick="Communities.openInvite('${community.id}')" style="
                      padding: 12px 24px; border: none; border-radius: 12px;
                      background: rgba(255,184,77,0.15); color: #FFB84D; font-weight: 700; font-size: 13px; cursor: pointer;
                    "><i class="ph ph-user-plus" style="margin-right: 6px;"></i>Convidar</button>
                  ` : ""}
                </div>
              </div>

              ${community.description ? `
                <div style="margin-top: 16px; font-size: 14px; color: rgba(255,255,255,0.5); line-height: 1.7;">
                  ${community.description}
                </div>
              ` : ""}
            </div>

            <!-- TABS -->
            <div style="display: flex; gap: 8px; padding: 0 16px; margin-bottom: 20px; border-bottom: 1px solid rgba(255,255,255,0.06); padding-bottom: 16px;">
              ${["posts", "members", "about"].map(function(tab) {
                var labels = { posts: "Posts", members: "Membros", about: "Sobre" };
                var icons = { posts: "chat-circle-text", members: "users", about: "info" };
                var active = self.activeDetailTab === tab;
                return `
                  <button onclick="Communities.switchDetailTab('${tab}')" style="
                    padding: 10px 20px; border-radius: 12px; border: none;
                    background: ${active ? "rgba(255,92,77,0.15)" : "transparent"};
                    color: ${active ? "#FF5C4D" : "rgba(255,255,255,0.4)"};
                    font-weight: 700; font-size: 13px; cursor: pointer;
                    display: flex; align-items: center; gap: 6px;
                  ">
                    <i class="ph ph-${icons[tab]}" style="font-size: 16px;"></i>
                    ${labels[tab]}
                  </button>
                `;
              }).join("")}
            </div>

            <div id="community-detail-content" style="padding: 0 16px;">
              ${self.activeDetailTab === "posts" ? self.renderPostsTab(community) : ""}
              ${self.activeDetailTab === "members" ? self.renderMembersTab(community) : ""}
              ${self.activeDetailTab === "about" ? self.renderAboutTab(community) : ""}
            </div>
          </div>`;

          App.renderInMain(html);

          if (self.activeDetailTab === "posts") {
            self.loadPosts(community.id);
          } else if (self.activeDetailTab === "members") {
            self.loadMembers(community.id);
          }
        });
    });
  },

  switchDetailTab: function(tab) {
    this.activeDetailTab = tab;
    if (this.currentCommunity) {
      this.renderDetail(this.currentCommunity.id);
    }
  },

  // ═══════════════════════════════════
  //  POSTS TAB
  // ═══════════════════════════════════

  renderPostsTab: function(community) {
    var user = this.getUser();
    return `
      <div style="background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); border-radius: 18px; padding: 20px; margin-bottom: 24px;">
        <div style="display: flex; gap: 12px;">
          <div style="width: 44px; height: 44px; border-radius: 14px; overflow: hidden; flex-shrink: 0;">
            <img src="${user.avatar}" style="width:100%;height:100%;object-fit:cover;">
          </div>
          <div style="flex: 1;">
            <textarea id="cp-content" rows="2" placeholder="Compartilhe algo com a comunidade..." style="
              width: 100%; padding: 12px; background: rgba(255,255,255,0.05);
              border: 1.5px solid rgba(255,255,255,0.08); border-radius: 12px;
              color: #fff; font-size: 14px; outline: none; resize: none;
            "></textarea>
            <div id="cp-preview" style="margin-top: 12px;"></div>
            <div style="display: flex; align-items: center; gap: 8px; margin-top: 12px; flex-wrap: wrap;">
              <button onclick="Communities.openImageInput()" style="
                padding: 8px 14px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.08);
                background: transparent; color: rgba(255,255,255,0.4); cursor: pointer; font-size: 12px;
                display: flex; align-items: center; gap: 6px;
              "><i class="ph ph-image" style="font-size: 16px;"></i>Foto</button>
              <button onclick="Communities.openVideoInput()" style="
                padding: 8px 14px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.08);
                background: transparent; color: rgba(255,255,255,0.4); cursor: pointer; font-size: 12px;
                display: flex; align-items: center; gap: 6px;
              "><i class="ph ph-video-camera" style="font-size: 16px;"></i>Vídeo</button>
              <div style="flex: 1;"></div>
              <button onclick="Communities.handleCreatePost('${community.id}')" style="
                padding: 10px 24px; border: none; border-radius: 12px;
                background: linear-gradient(135deg, #FF5C4D, #E04030);
                color: #fff; font-weight: 800; font-size: 13px; cursor: pointer;
              "><i class="ph ph-paper-plane-tilt" style="margin-right: 6px;"></i>Publicar</button>
            </div>
          </div>
        </div>
      </div>
      <div id="posts-feed">
        <div style="text-align: center; padding: 40px 0; color: rgba(255,255,255,0.2);">
          <div class="spin" style="width: 24px; height: 24px; border: 3px solid rgba(255,255,255,0.1); border-top-color: #FF5C4D; border-radius: 50%; margin: 0 auto 8px;"></div>
          Carregando posts...
        </div>
      </div>`;
  },

  openImageInput: function() {
    var url = prompt("Cole a URL da imagem:");
    if (url && url.trim()) {
      if (typeof Security !== "undefined" && !Security.safeURL(url.trim())) {
        App.toast("error", "URL inválida");
        return;
      }
      this.pendingImages.push(url.trim());
      this.updatePreview();
    }
  },

  openVideoInput: function() {
    var url = prompt("Cole a URL do vídeo (YouTube, MP4, etc):");
    if (url && url.trim()) {
      if (typeof Security !== "undefined" && !Security.safeURL(url.trim())) {
        App.toast("error", "URL inválida");
        return;
      }
      this.pendingVideo = url.trim();
      this.updatePreview();
    }
  },

  updatePreview: function() {
    var container = document.getElementById("cp-preview");
    if (!container) return;
    var html = "";

    if (this.pendingImages.length > 0) {
      html += '<div style="display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 8px;">';
      this.pendingImages.forEach(function(img, i) {
        html += `
          <div style="position: relative; width: 80px; height: 80px; border-radius: 12px; overflow: hidden;">
            <img src="${img}" style="width:100%;height:100%;object-fit:cover;">
            <button onclick="Communities.removeImage(${i})" style="
              position: absolute; top: 4px; right: 4px; width: 20px; height: 20px;
              border-radius: 50%; border: none; background: rgba(0,0,0,0.7);
              color: #fff; font-size: 10px; cursor: pointer;
            ">✕</button>
          </div>`;
      });
      html += '</div>';
    }

    if (this.pendingVideo) {
      html += `
        <div style="position: relative; border-radius: 12px; overflow: hidden; margin-bottom: 8px;">
          <div style="padding: 12px; background: rgba(255,255,255,0.05); border-radius: 12px; display: flex; align-items: center; gap: 10px;">
            <i class="ph ph-video-camera" style="font-size: 20px; color: #FF5C4D;"></i>
            <div style="flex: 1; font-size: 12px; color: rgba(255,255,255,0.5); word-break: break-all;">${this.pendingVideo}</div>
            <button onclick="Communities.removeVideo()" style="
              width: 24px; height: 24px; border-radius: 50%; border: none;
              background: rgba(255,92,77,0.2); color: #FF5C4D; cursor: pointer; font-size: 12px;
            ">✕</button>
          </div>
        </div>`;
    }

    container.innerHTML = html;
  },

  removeImage: function(index) {
    this.pendingImages.splice(index, 1);
    this.updatePreview();
  },

  removeVideo: function() {
    this.pendingVideo = "";
    this.updatePreview();
  },

  // ═══════════════════════════════════
  //  CREATE POST
  // ═══════════════════════════════════

  handleCreatePost: function(communityId) {
    var self = this;
    var user = this.getUser();
    var content = (document.getElementById("cp-content") || {}).value || "";

    if (!content.trim() && this.pendingImages.length === 0 && !this.pendingVideo) {
      App.toast("warning", "Post vazio", "Adicione texto, imagem ou vídeo");
      return;
    }

    if (typeof Security !== "undefined") {
      if (!Security.checkRateLimit("post", 5, 60000)) {
        App.toast("warning", "Calma aí!", "Muitos posts. Aguarde.");
        return;
      }
      if (Security.isSQLInjection(content)) {
        App.toast("error", "Conteúdo inválido");
        return;
      }
    }

    var mediaType = "text";
    if (this.pendingVideo) mediaType = "video";
    else if (this.pendingImages.length > 0) mediaType = "image";
    if (this.pendingVideo && this.pendingImages.length > 0) mediaType = "mixed";

    var post = {
      id: this.uid(),
      community_id: communityId,
      user_id: user.id,
      user_name: user.name,
      user_avatar: user.avatar,
      content: content.trim(),
      images: this.pendingImages,
      video_url: this.pendingVideo || "",
      media_type: mediaType,
      post_type: "post",
      likes_count: 0,
      comments_count: 0,
      is_liked: false,
      created_at: new Date().toISOString()
    };

    _sb.from("community_posts").insert(post).then(function(result) {
      if (result.error) {
        App.toast("error", "Erro ao postar", result.error.message);
        return;
      }

      self.pendingImages = [];
      self.pendingVideo = "";
      var input = document.getElementById("cp-content");
      if (input) (input as HTMLInputElement).value = "";

      App.toast("success", "Publicado!", "Seu post está no ar");
      self.loadPosts(communityId);
    });
  },

  // ═══════════════════════════════════
  //  LOAD POSTS
  // ═══════════════════════════════════

  loadPosts: function(communityId) {
    var self = this;
    var user = this.getUser();
    var feed = document.getElementById("posts-feed");
    if (!feed) return;

    _sb.from("community_posts")
      .select("*")
      .eq("community_id", communityId)
      .order("created_at", { ascending: false })
      .limit(50)
      .then(function(result) {
        var posts = result.data || [];
        self.posts = posts;

        if (posts.length === 0) {
          feed.innerHTML = `
            <div style="text-align: center; padding: 40px 20px;">
              <i class="ph ph-chat-circle-text" style="font-size: 48px; color: rgba(255,255,255,0.08);"></i>
              <div style="font-size: 16px; color: rgba(255,255,255,0.3); margin-top: 12px;">Nenhum post ainda</div>
              <div style="font-size: 13px; color: rgba(255,255,255,0.15); margin-top: 4px;">Seja o primeiro!</div>
            </div>`;
          return;
        }

        var postIds = posts.map(function(p) { return p.id; });

        _sb.from("community_post_likes").select("*").in("post_id", postIds).then(function(likesResult) {
          var allLikes = likesResult.data || [];
          posts.forEach(function(post) {
            post._liked = allLikes.some(function(l) {
              return l.post_id === post.id && l.user_id === user.id;
            });
          });

          feed.innerHTML = posts.map(function(post) {
            return self.renderPost(post);
          }).join("");
        });
      });
  },

  renderPost: function(post) {
    var user = this.getUser();
    var isAuthor = post.user_id === user.id;
    var isOwner = this.currentCommunity && (this.currentCommunity.created_by === user.id || this.currentCommunity.creator_id === user.id);
    var liked = post._liked;

    var mediaHtml = "";

    if (post.images && post.images.length > 0) {
      if (post.images.length === 1) {
        mediaHtml += `
          <div style="margin-top: 12px; border-radius: 14px; overflow: hidden;">
            <img src="${post.images[0]}" style="width: 100%; max-height: 400px; object-fit: cover; cursor: pointer;" onclick="window.open('${post.images[0]}', '_blank')">
          </div>`;
      } else {
        mediaHtml += `
          <div style="margin-top: 12px; display: grid; grid-template-columns: repeat(${Math.min(post.images.length, 3)}, 1fr); gap: 4px; border-radius: 14px; overflow: hidden;">
            ${post.images.slice(0, 6).map(function(img) {
              return `<img src="${img}" style="width: 100%; height: 150px; object-fit: cover; cursor: pointer;" onclick="window.open('${img}', '_blank')">`;
            }).join("")}
          </div>`;
      }
    }

    if (post.video_url) {
      var url = post.video_url;
      var videoHtml = "";

      if (url.includes("youtube.com") || url.includes("youtu.be")) {
        var vid = "";
        if (url.includes("youtu.be/")) vid = url.split("youtu.be/")[1].split("?")[0];
        else if (url.includes("v=")) vid = url.split("v=")[1].split("&")[0];
        if (vid) videoHtml = `<iframe src="https://www.youtube.com/embed/${vid}" style="width:100%;height:300px;border:none;border-radius:14px;" allowfullscreen></iframe>`;
      } else if (url.match(/\.(mp4|webm|ogg)$/i)) {
        videoHtml = `<video src="${url}" controls style="width:100%;max-height:400px;border-radius:14px;"></video>`;
      } else {
        videoHtml = `
          <a href="${url}" target="_blank" style="display:block;padding:16px;background:rgba(255,255,255,0.05);border-radius:14px;text-decoration:none;">
            <i class="ph ph-video-camera" style="font-size:24px;color:#FF5C4D;"></i>
            <div style="color:rgba(255,255,255,0.5);font-size:13px;margin-top:8px;word-break:break-all;">${url}</div>
          </a>`;
      }

      mediaHtml += `<div style="margin-top:12px;">${videoHtml}</div>`;
    }

    return `
      <div id="post-${post.id}" style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06); border-radius: 18px; padding: 20px; margin-bottom: 16px;">
        <!-- Author -->
        <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 12px;">
          <a href="#/profile/${post.user_id}" style="width: 42px; height: 42px; border-radius: 14px; overflow: hidden; display: block;">
            <img src="${post.user_avatar || "https://api.dicebear.com/9.x/adventurer/svg?seed=geek1"}" style="width:100%;height:100%;object-fit:cover;">
          </a>
          <div style="flex: 1;">
            <div style="font-size: 14px; font-weight: 700; color: #fff;">${post.user_name || "Usuário"}</div>
            <div style="font-size: 11px; color: rgba(255,255,255,0.3);">${this.timeAgo(post.created_at)}</div>
          </div>
          ${typeof Social !== "undefined" && post.user_id !== user.id ? Social.renderFollowButton(post.user_id, post.user_name, post.user_avatar, { size: "small" }) : ""}
          ${(isAuthor || isOwner) ? `
            <button onclick="Communities.deletePost('${post.id}', '${post.community_id}')" style="
              width: 32px; height: 32px; border-radius: 10px; border: none;
              background: rgba(255,92,77,0.1); color: #FF5C4D; cursor: pointer;
              display: flex; align-items: center; justify-content: center;
            "><i class="ph ph-trash" style="font-size: 14px;"></i></button>
          ` : ""}
        </div>

        <!-- Content -->
        ${post.content ? `
          <div style="font-size: 15px; color: rgba(255,255,255,0.75); line-height: 1.7; margin-bottom: ${mediaHtml ? "0" : "12px"};">
            ${post.content}
          </div>
        ` : ""}

        ${mediaHtml}

        <!-- Actions -->
        <div style="display: flex; align-items: center; gap: 16px; margin-top: 16px; padding-top: 12px; border-top: 1px solid rgba(255,255,255,0.05);">
          <button onclick="Communities.toggleLike('${post.id}')" id="like-btn-${post.id}" style="
            display: flex; align-items: center; gap: 6px; padding: 8px 14px;
            border-radius: 10px; border: none; cursor: pointer;
            background: ${liked ? "rgba(255,92,77,0.15)" : "rgba(255,255,255,0.05)"};
            color: ${liked ? "#FF5C4D" : "rgba(255,255,255,0.4)"};
            font-size: 13px; font-weight: 600;
          ">
            <i class="ph ph-heart${liked ? "-fill" : ""}" style="font-size: 18px;"></i>
            <span id="like-count-${post.id}">${post.likes_count || 0}</span>
          </button>
          <button onclick="Communities.toggleComments('${post.id}')" style="
            display: flex; align-items: center; gap: 6px; padding: 8px 14px;
            border-radius: 10px; border: none; cursor: pointer;
            background: rgba(255,255,255,0.05); color: rgba(255,255,255,0.4);
            font-size: 13px; font-weight: 600;
          ">
            <i class="ph ph-chat-circle" style="font-size: 18px;"></i>
            <span id="comment-count-${post.id}">${post.comments_count || 0}</span>
          </button>
        </div>

        <!-- Comments -->
        <div id="comments-${post.id}" style="display: none; margin-top: 16px; padding-top: 12px; border-top: 1px solid rgba(255,255,255,0.05);">
          <div id="comments-list-${post.id}"></div>
          <div style="display: flex; gap: 10px; margin-top: 12px;">
            <div style="width: 32px; height: 32px; border-radius: 10px; overflow: hidden; flex-shrink: 0;">
              <img src="${user.avatar}" style="width:100%;height:100%;object-fit:cover;">
            </div>
            <input id="comment-input-${post.id}" placeholder="Escreva um comentário..." onkeydown="if(event.key==='Enter')Communities.addComment('${post.id}')" style="
              flex: 1; padding: 10px 14px; background: rgba(255,255,255,0.05);
              border: 1px solid rgba(255,255,255,0.08); border-radius: 12px;
              color: #fff; font-size: 13px; outline: none;
            ">
            <button onclick="Communities.addComment('${post.id}')" style="
              padding: 10px 16px; border: none; border-radius: 12px;
              background: rgba(255,92,77,0.15); color: #FF5C4D; cursor: pointer; font-size: 13px; font-weight: 700;
            "><i class="ph ph-paper-plane-tilt"></i></button>
          </div>
        </div>
      </div>`;
  },

  // ═══════════════════════════════════
  //  LIKE / UNLIKE
  // ═══════════════════════════════════

  toggleLike: function(postId) {
    var self = this;
    var user = this.getUser();

    _sb.from("community_post_likes").select("*").eq("post_id", postId).eq("user_id", user.id).maybeSingle().then(function(result) {
      if (result.data) {
        _sb.from("community_post_likes").delete().eq("post_id", postId).eq("user_id", user.id).then(function() {
          self.updateLikeUI(postId, false);
        });
      } else {
        _sb.from("community_post_likes").insert({
          id: self.uid(), post_id: postId, user_id: user.id, created_at: new Date().toISOString()
        }).then(function() {
          self.updateLikeUI(postId, true);
        });
      }
    });
  },

  updateLikeUI: function(postId, liked) {
    var btn = document.getElementById("like-btn-" + postId);
    var count = document.getElementById("like-count-" + postId);
    if (btn) {
      (btn as HTMLElement).style.background = liked ? "rgba(255,92,77,0.15)" : "rgba(255,255,255,0.05)";
      (btn as HTMLElement).style.color = liked ? "#FF5C4D" : "rgba(255,255,255,0.4)";
      btn.innerHTML = `
        <i class="ph ph-heart${liked ? "-fill" : ""}" style="font-size: 18px;"></i>
        <span id="like-count-${postId}">${parseInt((count || {}).textContent || "0") + (liked ? 1 : -1)}</span>
      `;
    }
  },

  // ═══════════════════════════════════
  //  COMMENTS
  // ═══════════════════════════════════

  toggleComments: function(postId) {
    var section = document.getElementById("comments-" + postId);
    if (!section) return;
    if ((section as HTMLElement).style.display === "none") {
      (section as HTMLElement).style.display = "block";
      this.loadComments(postId);
    } else {
      (section as HTMLElement).style.display = "none";
    }
  },

  loadComments: function(postId) {
    var self = this;
    var container = document.getElementById("comments-list-" + postId);
    if (!container) return;

    _sb.from("community_comments").select("*").eq("post_id", postId).order("created_at", { ascending: true }).then(function(result) {
      var comments = result.data || [];
      if (comments.length === 0) {
        container.innerHTML = '<div style="text-align:center;padding:16px;color:rgba(255,255,255,0.2);font-size:13px;">Nenhum comentário ainda. Seja o primeiro!</div>';
        return;
      }
      container.innerHTML = comments.map(function(c) { return self.renderComment(c); }).join("");
    });
  },

  renderComment: function(comment) {
    var user = this.getUser();
    var isAuthor = comment.user_id === user.id;
    var isOwner = this.currentCommunity && (this.currentCommunity.created_by === user.id || this.currentCommunity.creator_id === user.id);

    return `
      <div style="display: flex; gap: 10px; padding: 10px 0;">
        <div style="width: 32px; height: 32px; border-radius: 10px; overflow: hidden; flex-shrink: 0;">
          <img src="${comment.user_avatar || "https://api.dicebear.com/9.x/adventurer/svg?seed=geek1"}" style="width:100%;height:100%;object-fit:cover;">
        </div>
        <div style="flex: 1;">
          <div style="display: flex; align-items: center; gap: 8px;">
            <span style="font-size: 13px; font-weight: 700; color: #fff;">${comment.user_name || "Usuário"}</span>
            <span style="font-size: 11px; color: rgba(255,255,255,0.25);">${this.timeAgo(comment.created_at)}</span>
            ${(isAuthor || isOwner) ? `
              <button onclick="Communities.deleteComment('${comment.id}', '${comment.post_id}')" style="
                margin-left: auto; width: 24px; height: 24px; border-radius: 6px; border: none;
                background: rgba(255,92,77,0.1); color: #FF5C4D; cursor: pointer; font-size: 10px;
              "><i class="ph ph-trash"></i></button>
            ` : ""}
          </div>
          <div style="font-size: 13px; color: rgba(255,255,255,0.6); line-height: 1.6; margin-top: 4px;">
            ${comment.content || ""}
          </div>
        </div>
      </div>`;
  },

  addComment: function(postId) {
    var self = this;
    var user = this.getUser();
    var input = document.getElementById("comment-input-" + postId);
    if (!input) return;

    var content = input.value.trim();
    if (!content) return;

    if (typeof Security !== "undefined") {
      if (Security.isSQLInjection(content)) {
        App.toast("error", "Conteúdo inválido");
        return;
      }
    }

    _sb.from("community_comments").insert({
      id: this.uid(), post_id: postId, user_id: user.id, user_name: user.name,
      user_avatar: user.avatar, content: content, likes_count: 0, is_liked: false,
      created_at: new Date().toISOString()
    }).then(function(result) {
      if (result.error) {
        App.toast("error", "Erro", result.error.message);
        return;
      }
      (input as HTMLInputElement).value = "";
      var count = document.getElementById("comment-count-" + postId);
      if (count) count.textContent = parseInt(count.textContent || "0") + 1;
      self.loadComments(postId);
    });
  },

  deleteComment: function(commentId, postId) {
    var self = this;
    if (!confirm("Excluir comentário?")) return;
    _sb.from("community_comments").delete().eq("id", commentId).then(function(r) {
      if (!r.error) {
        App.toast("success", "Removido");
        var count = document.getElementById("comment-count-" + postId);
        if (count) count.textContent = Math.max(0, parseInt(count.textContent || "0") - 1);
        self.loadComments(postId);
      }
    });
  },

  deletePost: function(postId, communityId) {
    var self = this;
    if (!confirm("Excluir post?")) return;
    _sb.from("community_posts").delete().eq("id", postId).then(function(r) {
      if (!r.error) {
        App.toast("success", "Removido");
        self.loadPosts(communityId);
      }
    });
  },

  // ═══════════════════════════════════
  //  MEMBERS
  // ═══════════════════════════════════

  renderMembersTab: function(community) {
    return '<div id="members-list"><div style="text-align:center;padding:40px 0;color:rgba(255,255,255,0.2);">Carregando membros...</div></div>';
  },

  loadMembers: function(communityId) {
    var self = this;
    var user = this.getUser();
    var container = document.getElementById("members-list");
    if (!container) return;

    _sb.from("community_members").select("*").eq("community_id", communityId).order("joined_at", { ascending: true }).then(function(result) {
      var members = result.data || [];
      var userIds = members.map(function(m) { return m.user_id; });

      _sb.from("profiles").select("id, name, username, avatar, level, bio, followers_count").in("id", userIds).then(function(profileResult) {
        var profiles = {};
        (profileResult.data || []).forEach(function(p) { profiles[p.id] = p; });

        container.innerHTML = `
          <div style="display: flex; flex-direction: column; gap: 8px;">
            ${members.map(function(m) {
              var p = profiles[m.user_id] || {};
              var isOwner = m.role === "owner";
              var canRemove = (self.currentCommunity.created_by === user.id || self.currentCommunity.creator_id === user.id) && !isOwner && m.user_id !== user.id;

              return `
                <div style="display: flex; align-items: center; gap: 12px; padding: 14px; background: rgba(255,255,255,0.03); border-radius: 14px;">
                  <a href="#/profile/${m.user_id}" style="width: 44px; height: 44px; border-radius: 14px; overflow: hidden; display: block;">
                    <img src="${p.avatar || "https://api.dicebear.com/9.x/adventurer/svg?seed=geek1"}" style="width:100%;height:100%;object-fit:cover;">
                  </a>
                  <div style="flex: 1; min-width: 0;">
                    <div style="font-size: 14px; font-weight: 700; color: #fff; display: flex; align-items: center; gap: 8px;">
                      ${p.name || "Usuário"}
                      ${isOwner ? '<span style="padding: 2px 8px; border-radius: 6px; background: rgba(255,184,77,0.15); color: #FFB84D; font-size: 10px; font-weight: 700;">OWNER</span>' : ""}
                    </div>
                    <div style="font-size: 12px; color: rgba(255,255,255,0.3);">${p.username || ""} · Nível ${p.level || 1}</div>
                  </div>
                  ${typeof Social !== "undefined" ? Social.renderFollowButton(m.user_id, p.name, p.avatar, { size: "small" }) : ""}
                  ${canRemove ? `
                    <button onclick="Communities.removeMember('${communityId}', '${m.user_id}')" style="
                      padding: 8px 14px; border: 1px solid rgba(255,92,77,0.2); border-radius: 10px;
                      background: transparent; color: #FF5C4D; cursor: pointer; font-size: 12px; font-weight: 600;
                    ">Remover</button>
                  ` : ""}
                </div>
              `;
            }).join("")}
          </div>`;
      });
    });
  },

  removeMember: function(communityId, userId) {
    var self = this;
    if (!confirm("Remover este membro?")) return;
    _sb.from("community_members").delete().eq("community_id", communityId).eq("user_id", userId).then(function(r) {
      if (!r.error) {
        App.toast("success", "Removido");
        self.loadMembers(communityId);
      }
    });
  },

  // ═══════════════════════════════════
  //  ABOUT TAB
  // ═══════════════════════════════════

  renderAboutTab: function(community) {
    return `
      <div style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06); border-radius: 18px; padding: 24px;">
        ${community.description ? `
          <div style="margin-bottom: 24px;">
            <div style="font-size: 16px; font-weight: 800; color: #fff; margin-bottom: 12px;">Descrição</div>
            <div style="font-size: 14px; color: rgba(255,255,255,0.5); line-height: 1.8;">${community.description}</div>
          </div>
        ` : ""}
        ${community.rules ? `
          <div style="margin-bottom: 24px;">
            <div style="font-size: 16px; font-weight: 800; color: #fff; margin-bottom: 12px;">Regras</div>
            <div style="font-size: 14px; color: rgba(255,255,255,0.5); line-height: 1.8; white-space: pre-wrap;">${community.rules}</div>
          </div>
        ` : ""}
        <div>
          <div style="font-size: 16px; font-weight: 800; color: #fff; margin-bottom: 12px;">Informações</div>
          <div style="display: flex; flex-direction: column; gap: 8px;">
            <div style="display: flex; align-items: center; gap: 10px; font-size: 14px; color: rgba(255,255,255,0.5);">
              <i class="ph ph-tag" style="font-size: 18px; color: rgba(255,255,255,0.3);"></i>
              ${community.category || "Geral"}
            </div>
            <div style="display: flex; align-items: center; gap: 10px; font-size: 14px; color: rgba(255,255,255,0.5);">
              <i class="ph ph-${community.is_public ? "globe" : "lock"}" style="font-size: 18px; color: ${community.is_public ? "#2ECC71" : "#FFB84D"};"></i>
              ${community.is_public ? "Pública" : "Privada"}
            </div>
            <div style="display: flex; align-items: center; gap: 10px; font-size: 14px; color: rgba(255,255,255,0.5);">
              <i class="ph ph-users" style="font-size: 18px; color: rgba(255,255,255,0.3);"></i>
              ${community.member_count || community.members_count || 1} membros
            </div>
            <div style="display: flex; align-items: center; gap: 10px; font-size: 14px; color: rgba(255,255,255,0.5);">
              <i class="ph ph-calendar" style="font-size: 18px; color: rgba(255,255,255,0.3);"></i>
              ${community.created_at ? new Date(community.created_at).toLocaleDateString("pt-BR") : "—"}
            </div>
          </div>
        </div>
      </div>`;
  },

  // ═══════════════════════════════════
  //  JOIN / LEAVE
  // ═══════════════════════════════════

  joinCommunity: function(communityId) {
    var self = this;
    var user = this.getUser();

    _sb.from("community_members").insert({
      id: this.uid(), community_id: communityId, user_id: user.id,
      role: "member", joined_at: new Date().toISOString()
    }).then(function(result) {
      if (result.error) {
        App.toast("error", "Erro", result.error.message);
        return;
      }
      _sb.from("communities").select("member_count, members_count").eq("id", communityId).maybeSingle().then(function(r) {
        var count = (r.data && (r.data.member_count || r.data.members_count)) || 1;
        _sb.from("communities").update({ member_count: count + 1, members_count: count + 1 }).eq("id", communityId).then(function() {
          App.toast("success", "Bem-vindo!", "Você entrou na comunidade");
          self.renderDetail(communityId);
        });
      });
    });
  },

  leaveCommunity: function(communityId) {
    var self = this;
    var user = this.getUser();
    if (!confirm("Sair desta comunidade?")) return;

    _sb.from("community_members").delete().eq("community_id", communityId).eq("user_id", user.id).then(function(r) {
      if (!r.error) {
        _sb.from("communities").select("member_count, members_count").eq("id", communityId).maybeSingle().then(function(rr) {
          var count = (rr.data && (rr.data.member_count || rr.data.members_count)) || 1;
          _sb.from("communities").update({ member_count: Math.max(0, count - 1), members_count: Math.max(0, count - 1) }).eq("id", communityId).then(function() {
            App.toast("success", "Até logo");
            self.render();
          });
        });
      }
    });
  },

  // ═══════════════════════════════════
  //  INVITES
  // ═══════════════════════════════════

  openInvite: function(communityId) {
    var self = this;
    var community = this.currentCommunity;

    App.openModal("Convidar para " + (community ? community.name : "Comunidade"), `
      <div>
        <div style="position: relative; margin-bottom: 16px;">
          <i class="ph ph-magnifying-glass" style="position: absolute; left: 14px; top: 50%; transform: translateY(-50%); font-size: 18px; color: rgba(255,255,255,0.25);"></i>
          <input id="invite-search" oninput="Communities.searchUsers(this.value, '${communityId}')" placeholder="Buscar usuários..." style="
            width: 100%; padding: 14px 14px 14px 44px;
            background: rgba(255,255,255,0.05); border: 1.5px solid rgba(255,255,255,0.08);
            border-radius: 14px; color: #fff; font-size: 14px; outline: none;
          ">
        </div>
        <div id="invite-results" style="max-height: 300px; overflow-y: auto;">
          <div style="text-align: center; padding: 20px; color: rgba(255,255,255,0.2); font-size: 13px;">Digite para buscar...</div>
        </div>
      </div>
    `);
  },

  searchUsers: function(query, communityId) {
    var container = document.getElementById("invite-results");
    if (!container) return;

    if (!query || query.length < 2) {
      container.innerHTML = '<div style="text-align:center;padding:20px;color:rgba(255,255,255,0.2);font-size:13px;">Digite para buscar...</div>';
      return;
    }

    _sb.from("profiles").select("id, name, username, avatar").or("name.ilike.%" + query + "%,username.ilike.%" + query + "%").limit(10).then(function(result) {
      var users = result.data || [];
      if (users.length === 0) {
        container.innerHTML = '<div style="text-align:center;padding:20px;color:rgba(255,255,255,0.2);font-size:13px;">Nenhum usuário encontrado</div>';
        return;
      }
      container.innerHTML = users.map(function(u) {
        return `
          <div style="display:flex;align-items:center;gap:12px;padding:12px;border-radius:12px;">
            <div style="width:40px;height:40px;border-radius:12px;overflow:hidden;">
              <img src="${u.avatar || "https://api.dicebear.com/9.x/adventurer/svg?seed=geek1"}" style="width:100%;height:100%;object-fit:cover;">
            </div>
            <div style="flex:1;">
              <div style="font-size:14px;font-weight:700;color:#fff;">${u.name}</div>
              <div style="font-size:12px;color:rgba(255,255,255,0.3);">${u.username || ""}</div>
            </div>
            <button onclick="Communities.sendInvite('${communityId}', '${u.id}', '${u.name}', '${u.avatar || ""}')" style="
              padding:8px 16px;border:none;border-radius:10px;
              background:rgba(255,92,77,0.15);color:#FF5C4D;
              font-size:12px;font-weight:700;cursor:pointer;
            ">Convidar</button>
          </div>`;
      }).join("");
    });
  },

  sendInvite: function(communityId, inviteeId, inviteeName, inviteeAvatar) {
    var user = this.getUser();
    var community = this.currentCommunity;

    _sb.from("community_invites").insert({
      id: this.uid(), community_id: communityId,
      community_name: community ? community.name : "",
      community_icon: community ? (community.icon || "") : "",
      inviter_id: user.id, inviter_name: user.name, inviter_avatar: user.avatar,
      invitee_id: inviteeId, status: "pending", created_at: new Date().toISOString()
    }).then(function(result) {
      if (result.error) {
        App.toast("error", "Erro", result.error.message);
        return;
      }
      App.toast("success", "Convite enviado!", "Convite enviado para " + inviteeName);
    });
  },

  loadInvites: function() {
    var self = this;
    var user = this.getUser();
    var container = document.getElementById("communities-content");
    if (!container) return;

    _sb.from("community_invites").select("*").eq("invitee_id", user.id).eq("status", "pending").order("created_at", { ascending: false }).then(function(result) {
      var invites = result.data || [];

      if (invites.length === 0) {
        container.innerHTML = `
          <div style="text-align:center;padding:60px 20px;">
            <i class="ph ph-envelope-open" style="font-size:64px;color:rgba(255,255,255,0.08);"></i>
            <div style="font-size:18px;color:rgba(255,255,255,0.3);margin-top:16px;">Nenhum convite pendente</div>
          </div>`;
        return;
      }

      container.innerHTML = `
        <div style="display:flex;flex-direction:column;gap:12px;">
          ${invites.map(function(inv) {
            return `
              <div style="display:flex;align-items:center;gap:16px;padding:20px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);border-radius:18px;">
                <div style="width:50px;height:50px;border-radius:16px;overflow:hidden;">
                  ${inv.community_icon
                    ? `<img src="${inv.community_icon}" style="width:100%;height:100%;object-fit:cover;">`
                    : `<div style="width:100%;height:100%;background:linear-gradient(135deg,#FF5C4D,#FFB84D);display:flex;align-items:center;justify-content:center;font-size:20px;font-weight:900;color:#fff;">${(inv.community_name || "C").charAt(0)}</div>`
                  }
                </div>
                <div style="flex:1;">
                  <div style="font-size:16px;font-weight:800;color:#fff;">${inv.community_name || "Comunidade"}</div>
                  <div style="font-size:13px;color:rgba(255,255,255,0.4);">
                    <i class="ph ph-user" style="margin-right:4px;"></i>${inv.inviter_name} te convidou · ${this.timeAgo(inv.created_at)}
                  </div>
                </div>
                <div style="display:flex;gap:8px;">
                  <button onclick="Communities.acceptInvite('${inv.id}', '${inv.community_id}')" style="
                    padding:10px 20px;border:none;border-radius:12px;
                    background:linear-gradient(135deg,#2ECC71,#27AE60);
                    color:#fff;font-weight:700;font-size:13px;cursor:pointer;
                  ">Aceitar</button>
                  <button onclick="Communities.declineInvite('${inv.id}')" style="
                    padding:10px 20px;border:1px solid rgba(255,255,255,0.1);border-radius:12px;
                    background:transparent;color:rgba(255,255,255,0.4);font-weight:700;font-size:13px;cursor:pointer;
                  ">Recusar</button>
                </div>
              </div>`;
          }).join("")}
        </div>`;
    });
  },

  acceptInvite: function(inviteId, communityId) {
    var self = this;
    var user = this.getUser();

    _sb.from("community_members").insert({
      id: this.uid(), community_id: communityId, user_id: user.id,
      role: "member", joined_at: new Date().toISOString()
    }).then(function() {
      _sb.from("community_invites").update({ status: "accepted" }).eq("id", inviteId).then(function() {
        _sb.from("communities").select("member_count, members_count").eq("id", communityId).maybeSingle().then(function(r) {
          var count = (r.data && (r.data.member_count || r.data.members_count)) || 1;
          _sb.from("communities").update({ member_count: count + 1, members_count: count + 1 }).eq("id", communityId).then(function() {
            App.toast("success", "Bem-vindo!", "Você entrou na comunidade");
            self.renderDetail(communityId);
          });
        });
      });
    });
  },

  declineInvite: function(inviteId) {
    var self = this;
    _sb.from("community_invites").update({ status: "declined" }).eq("id", inviteId).then(function() {
      App.toast("info", "Convite recusado", "Tudo bem, talvez na próxima!");
      self.loadInvites();
    });
  },

  loadInviteBadge: function() {
    var user = this.getUser();
    _sb.from("community_invites").select("id", { count: "exact", head: true })
      .eq("invitee_id", user.id).eq("status", "pending")
      .then(function(result) {
        var badge = document.getElementById("invite-badge");
        if (badge) {
          var count = result.count || 0;
          badge.textContent = count;
          (badge as HTMLElement).style.display = count > 0 ? "inline-block" : "none";
        }
      });
  },
};