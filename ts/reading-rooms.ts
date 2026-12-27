// ═══════════════════════════════════════════
//  BR-GEEK — reading-rooms (TypeScript)
//  Convertido automaticamente de reading-rooms.js
// ═══════════════════════════════════════════
/// <reference path="./types/global.d.ts" />

// ═══════════════════════════════════════════════════════════════
//  BR-GEEK — READING ROOMS
//  Salas de leitura compartilhada
//  Convide seguidores, adicionem mangás/animes, leiam juntos
// ═══════════════════════════════════════════════════════════════

// @ts-check
const ReadingRooms: Record<string, any> = {

  rooms: [],
  currentRoom: null,
  members: [],
  items: [],
  messages: [],
  followers: [],
  following: [],
  pollInterval: null,

  uid: function() {
    return "rr-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8);
  },

  getUserId: function() {
    return (typeof Api !== "undefined" && Api.getUserId) ? Api.getUserId() : (localStorage.getItem("brgeek_user_id") || "");
  },

  getUserName: function() {
    return localStorage.getItem("brgeek_user_name") || "Usuário";
  },

  getUserAvatar: function() {
    return localStorage.getItem("brgeek_user_avatar") || "";
  },

  // ═══════════════════════════════════════
  //  RENDER — página principal das salas
  // ═══════════════════════════════════════

  render: function() {
    var self = this;

    App.renderInMain(`
      <style>
        @keyframes rrFadeUp { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes rrPulse { 0%,100% { box-shadow: 0 4px 20px rgba(255,92,77,0.2); } 50% { box-shadow: 0 4px 40px rgba(255,92,77,0.4); } }

        .rr-room-card {
          transition: all 0.3s ease; cursor: pointer;
          animation: rrFadeUp 0.4s ease both;
        }
        .rr-room-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 20px 60px rgba(0,0,0,0.3);
        }

        .rr-item-card {
          transition: all 0.2s ease; cursor: pointer;
        }
        .rr-item-card:hover {
          transform: translateY(-2px);
          background: rgba(255,92,77,0.06);
        }

        .rr-member-avatar {
          transition: all 0.2s ease;
        }
        .rr-member-avatar:hover {
          transform: scale(1.15); z-index: 5;
        }

        .rr-action-btn {
          transition: all 0.2s ease; cursor: pointer;
          display: inline-flex; align-items: center; gap: 6px;
        }
        .rr-action-btn:hover { transform: translateY(-1px); }

        .rr-tab-btn {
          transition: all 0.2s ease; cursor: pointer;
        }

        .rr-scroll::-webkit-scrollbar { width: 5px; }
        .rr-scroll::-webkit-scrollbar-track { background: transparent; }
        .rr-scroll::-webkit-scrollbar-thumb { background: rgba(244,237,224,0.08); border-radius: 10px; }
      </style>

      <div id="rr-main" style="max-width: 1200px; margin: 0 auto;">

        <!-- ═══ HEADER ═══ -->
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 32px; animation: rrFadeUp 0.4s ease both;">
          <div>
            <div style="display: inline-flex; align-items: center; gap: 8px; padding: 6px 16px; border-radius: 99px; background: rgba(168,85,247,0.1); border: 1px solid rgba(168,85,247,0.15); margin-bottom: 10px;">
              <i class="ph ph-books" style="font-size: 14px; color: #A855F7;"></i>
              <span style="font-size: 11px; font-weight: 700; color: #A855F7; letter-spacing: 0.5px;">SALAS DE LEITURA</span>
            </div>
            <h1 style="font-size: 28px; font-weight: 900; color: #F4EDE0; margin: 0;">
              Leia junto com seus amigos
            </h1>
            <p style="color: rgba(244,237,224,0.3); font-size: 14px; margin: 8px 0 0;">
              Crie salas, adicione mangás e animes, e leia em grupo!
            </p>
          </div>
          <button onclick="ReadingRooms.showCreateRoom()" class="rr-action-btn"
            style="padding: 14px 24px; border: none; border-radius: 16px; background: linear-gradient(135deg, #FF5C4D, #E04030); color: #fff; font-family: var(--font-display); font-size: 14px; font-weight: 800; box-shadow: 0 8px 32px rgba(255,92,77,0.3);">
            <i class="ph ph-plus-circle" style="font-size: 20px;"></i>
            Nova Sala
          </button>
        </div>

        <!-- ═══ FILTROS ═══ -->
        <div style="display: flex; gap: 8px; margin-bottom: 24px; animation: rrFadeUp 0.5s ease 0.1s both;">
          ${["all", "my_rooms", "public", "manga", "anime"].map(function(f, i) {
            var labels = { all: "Todas", my_rooms: "Minhas Salas", public: "Públicas", manga: "Mangá", anime: "Anime" };
            return `
              <button class="rr-tab-btn" data-rr-filter="${f}"
                onclick="ReadingRooms.filterRooms('${f}')"
                style="padding: 10px 20px; border: 1px solid ${i === 0 ? "rgba(255,92,77,0.25)" : "rgba(244,237,224,0.06)"}; border-radius: 12px; background: ${i === 0 ? "rgba(255,92,77,0.08)" : "transparent"}; color: ${i === 0 ? "#FF5C4D" : "rgba(244,237,224,0.35)"}; font-family: var(--font-display); font-size: 12px; font-weight: 700;">
                ${labels[f]}
              </button>
            `;
          }).join("")}
        </div>

        <!-- ═══ SALAS ═══ -->
        <div id="rr-rooms-grid" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 20px;">
          <div style="grid-column: 1/-1; text-align: center; padding: 60px 20px;">
            <div style="width: 28px; height: 28px; border: 3px solid rgba(255,255,255,0.08); border-top-color: #FF5C4D; border-radius: 50%; margin: 0 auto 12px; animation: spin 0.8s linear infinite;"></div>
            <div style="color: rgba(255,255,255,0.15);">Carregando salas...</div>
          </div>
        </div>

        <!-- ═══ SALAS EM DESTAQUE ═══ -->
        <div id="rr-featured" style="margin-top: 48px;"></div>
      </div>
    `);

    // Carrega dados
    setTimeout(function() {
      self.loadRooms();
    }, 200);
  },

  // ═══════════════════════════════════════
  //  LOAD ROOMS
  // ═══════════════════════════════════════

  loadRooms: function() {
    var self = this;

    _sb.from("reading_rooms").select("*")
      .order("created_at", { ascending: false })
      .then(function(result) {
        self.rooms = result.data || [];
        self.renderRooms(self.rooms);
      }).catch(function(err) {
        console.error("[RR] Erro ao carregar salas:", err);
        self.rooms = [];
        self.renderRooms([]);
      });
  },

  renderRooms: function(rooms) {
    var container = document.getElementById("rr-rooms-grid");
    if (!container) return;

    if (rooms.length === 0) {
      container.innerHTML = `
        <div style="grid-column: 1/-1; text-align: center; padding: 60px 20px;">
          <div style="width: 100px; height: 100px; border-radius: 32px; background: rgba(168,85,247,0.06); display: flex; align-items: center; justify-content: center; margin: 0 auto 20px;">
            <i class="ph ph-books" style="font-size: 48px; color: rgba(168,85,247,0.2);"></i>
          </div>
          <div style="font-size: 18px; font-weight: 800; color: #F4EDE0; margin-bottom: 8px;">Nenhuma sala ainda</div>
          <div style="font-size: 13px; color: rgba(244,237,224,0.25); margin-bottom: 24px;">Crie a primeira sala de leitura!</div>
          <button onclick="ReadingRooms.showCreateRoom()" class="rr-action-btn"
            style="padding: 14px 28px; border: none; border-radius: 14px; background: linear-gradient(135deg, #FF5C4D, #E04030); color: #fff; font-size: 14px; font-weight: 800;">
            <i class="ph ph-plus-circle"></i> Criar Sala
          </button>
        </div>
      `;
      return;
    }

    var typeIcons = {
      manga: { icon: "book-open", color: "#FF5C4D" },
      anime: { icon: "play-circle", color: "#3B82F6" },
      novel: { icon: "scroll", color: "#A855F7" },
      custom: { icon: "palette", color: "#FFB84D" },
    };

    container.innerHTML = rooms.map(function(room, i) {
      var ti = typeIcons[room.room_type] || typeIcons.custom;
      var isOwner = room.owner_id === ReadingRooms.getUserId();

      return `
        <div class="rr-room-card" onclick="ReadingRooms.openRoom('${room.id}')"
          style="background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.06); border-radius: 22px; overflow: hidden; animation-delay: ${i * 0.08}s;">

          <!-- Cover -->
          <div style="height: 140px; background: linear-gradient(135deg, ${ti.color}22, ${ti.color}08); position: relative; overflow: hidden;">
            ${room.cover_url ? `
              <img src="${room.cover_url}" style="width: 100%; height: 100%; object-fit: cover;" onerror="(this as HTMLElement).style.display ='none'">
            ` : `
              <div style="width: 100%; height: 100%; display: flex; align-items: center; justify-content: center;">
                <i class="ph ph-${ti.icon}" style="font-size: 48px; color: ${ti.color}33;"></i>
              </div>
            `}

            <!-- Badge do tipo -->
            <div style="position: absolute; top: 12px; left: 12px; padding: 5px 12px; border-radius: 10px; background: rgba(0,0,0,0.5); backdrop-filter: blur(10px); display: flex; align-items: center; gap: 6px;">
              <i class="ph ph-${ti.icon}" style="font-size: 13px; color: ${ti.color};"></i>
              <span style="font-size: 10px; font-weight: 700; color: ${ti.color}; text-transform: uppercase; letter-spacing: 0.5px;">${room.room_type}</span>
            </div>

            ${isOwner ? `
              <div style="position: absolute; top: 12px; right: 12px; padding: 5px 12px; border-radius: 10px; background: rgba(255,184,77,0.2); backdrop-filter: blur(10px);">
                <span style="font-size: 10px; font-weight: 700; color: #FFB84D;">👑 Dono</span>
              </div>
            ` : ""}

            ${!room.is_public ? `
              <div style="position: absolute; bottom: 12px; right: 12px; padding: 4px 10px; border-radius: 8px; background: rgba(0,0,0,0.5); backdrop-filter: blur(10px);">
                <i class="ph ph-lock" style="font-size: 11px; color: rgba(255,255,255,0.5);"></i>
              </div>
            ` : ""}
          </div>

          <!-- Info -->
          <div style="padding: 18px;">
            <div style="font-size: 16px; font-weight: 800; color: #F4EDE0; margin-bottom: 6px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
              ${room.name}
            </div>
            <div style="font-size: 12px; color: rgba(244,237,224,0.25); line-height: 1.5; margin-bottom: 14px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;">
              ${room.description || "Sem descrição"}
            </div>

            <!-- Membros (será preenchido depois) -->
            <div id="rr-members-${room.id}" style="display: flex; align-items: center; gap: -8px; margin-bottom: 12px;">
              <div style="width: 28px; height: 28px; border-radius: 50%; background: rgba(255,255,255,0.06); border: 2px solid #14213D; display: flex; align-items: center; justify-content: center;">
                <i class="ph ph-users" style="font-size: 12px; color: rgba(255,255,255,0.2);"></i>
              </div>
              <div style="font-size: 11px; color: rgba(255,255,255,0.2); margin-left: 8px;">Carregando...</div>
            </div>

            <!-- Footer -->
            <div style="display: flex; align-items: center; justify-content: space-between;">
              <div style="font-size: 11px; color: rgba(255,255,255,0.15);">
                ${new Date(room.created_at).toLocaleDateString("pt-BR")}
              </div>
              <div style="padding: 8px 16px; border-radius: 10px; background: ${ti.color}15; color: ${ti.color}; font-size: 11px; font-weight: 700; display: flex; align-items: center; gap: 5px;">
                <i class="ph ph-arrow-right" style="font-size: 13px;"></i>
                Abrir
              </div>
            </div>
          </div>
        </div>
      `;
    }).join("");

    // Carrega membros de cada sala
    rooms.forEach(function(room) {
      ReadingRooms.loadRoomMembersPreview(room.id);
    });
  },

  loadRoomMembersPreview: function(roomId) {
    _sb.from("reading_room_members").select("user_id")
      .eq("room_id", roomId)
      .limit(5)
      .then(function(result) {
        var container = document.getElementById("rr-members-" + roomId);
        if (!container) return;

        var members = result.data || [];
        if (members.length === 0) {
          container.innerHTML = `<div style="font-size: 11px; color: rgba(255,255,255,0.15);">Sem membros</div>`;
          return;
        }

        container.innerHTML = members.map(function(m, i) {
          return `
            <div class="rr-member-avatar" style="width: 28px; height: 28px; border-radius: 50%; overflow: hidden; border: 2px solid #14213D; margin-left: ${i > 0 ? "-8px" : "0"}; position: relative; z-index: ${10 - i};">
              <img src="https://api.dicebear.com/9.x/adventurer/svg?seed=${encodeURIComponent(m.user_id)}" style="width: 100%; height: 100%; object-fit: cover;">
            </div>
          `;
        }).join("") + `
          <div style="font-size: 11px; color: rgba(255,255,255,0.2); margin-left: 10px;">
            ${members.length} membro${members.length !== 1 ? "s" : ""}
          </div>
        `;
      });
  },

  // ═══════════════════════════════════════
  //  FILTER ROOMS
  // ═══════════════════════════════════════

  filterRooms: function(filter) {
    // Ativa tab
    document.querySelectorAll(".rr-tab-btn").forEach(function(btn) {
      var isActive = btn.getAttribute("data-rr-filter") === filter;
      (btn as HTMLElement).style.borderColor = isActive ? "rgba(255,92,77,0.25)" : "rgba(244,237,224,0.06)";
      (btn as HTMLElement).style.background = isActive ? "rgba(255,92,77,0.08)" : "transparent";
      (btn as HTMLElement).style.color = isActive ? "#FF5C4D" : "rgba(244,237,224,0.35)";
    });

    var userId = this.getUserId();
    var filtered = this.rooms;

    if (filter === "my_rooms") {
      filtered = this.rooms.filter(function(r) { return r.owner_id === userId; });
    } else if (filter === "public") {
      filtered = this.rooms.filter(function(r) { return r.is_public; });
    } else if (filter === "manga") {
      filtered = this.rooms.filter(function(r) { return r.room_type === "manga"; });
    } else if (filter === "anime") {
      filtered = this.rooms.filter(function(r) { return r.room_type === "anime"; });
    }

    this.renderRooms(filtered);
  },

  // ═══════════════════════════════════════
  //  CREATE ROOM
  // ═══════════════════════════════════════

  showCreateRoom: function() {
    App.openModal("Criar Sala de Leitura", `
      <div>
        <!-- Capa -->
        <div style="margin-bottom: 20px;">
          <div style="font-size: 11px; font-weight: 700; color: rgba(255,255,255,0.35); margin-bottom: 8px;">CAPA DA SALA</div>
          <div onclick="FilePicker.pickImage(function(r) {
            var img = document.getElementById('rr-create-cover');
            var preview = document.getElementById('rr-create-cover-preview');
            (img as HTMLInputElement).value = r.dataUrl;
            preview.src = r.dataUrl;
            (preview as HTMLElement).style.display = 'block';
            document.getElementById('rr-create-cover-placeholder').style.display = 'none';
          }, { maxSize: 5 * 1024 * 1024 })"
            style="width: 100%; height: 140px; border: 2px dashed rgba(255,92,77,0.2); border-radius: 18px; cursor: pointer; overflow: hidden; position: relative; transition: all 0.2s;"
            onmouseover="(this as HTMLElement).style.borderColor ='rgba(255,92,77,0.4)'"
            onmouseout="(this as HTMLElement).style.borderColor ='rgba(255,92,77,0.2)'">

            <div id="rr-create-cover-placeholder" style="width: 100%; height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px;">
              <i class="ph ph-image-square" style="font-size: 32px; color: rgba(255,92,77,0.25);"></i>
              <div style="font-size: 12px; color: rgba(255,255,255,0.2);">Clique para escolher uma imagem</div>
              <div style="font-size: 10px; color: rgba(255,255,255,0.12);">Do seu dispositivo</div>
            </div>
            <img id="rr-create-cover-preview" style="display: none; width: 100%; height: 100%; object-fit: cover;">
          </div>
          <input type="hidden" id="rr-create-cover" value="">
        </div>

        <!-- Nome -->
        <div style="margin-bottom: 16px;">
          <div style="font-size: 11px; font-weight: 700; color: rgba(255,255,255,0.35); margin-bottom: 6px;">NOME DA SALA</div>
          <input id="rr-create-name" placeholder="Ex: Clube do Mangá"
            style="width: 100%; padding: 14px 16px; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); border-radius: 14px; color: #fff; font-size: 15px; outline: none;">
        </div>

        <!-- Descrição -->
        <div style="margin-bottom: 16px;">
          <div style="font-size: 11px; font-weight: 700; color: rgba(255,255,255,0.35); margin-bottom: 6px;">DESCRIÇÃO</div>
          <textarea id="rr-create-desc" placeholder="Sobre o que é a sala..." rows="3"
            style="width: 100%; padding: 14px 16px; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); border-radius: 14px; color: #fff; font-size: 14px; outline: none; resize: vertical;"></textarea>
        </div>

        <!-- Tipo -->
        <div style="margin-bottom: 16px;">
          <div style="font-size: 11px; font-weight: 700; color: rgba(255,255,255,0.35); margin-bottom: 8px;">TIPO</div>
          <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px;">
            ${[
              { id: "manga", icon: "book-open", label: "Mangá", color: "#FF5C4D" },
              { id: "anime", icon: "play-circle", label: "Anime", color: "#3B82F6" },
              { id: "novel", icon: "scroll", label: "Novel", color: "#A855F7" },
              { id: "custom", icon: "palette", label: "Outro", color: "#FFB84D" },
            ].map(function(t, i) {
              return `
                <div onclick="ReadingRooms._selectRoomType('${t.id}', this)" class="rr-type-option"
                  data-type="${t.id}"
                  style="padding: 14px 8px; border: 2px solid ${i === 0 ? t.color + "40" : "rgba(255,255,255,0.06)"}; border-radius: 14px; cursor: pointer; text-align: center; background: ${i === 0 ? t.color + "08" : "transparent"}; transition: all 0.2s;">
                  <i class="ph ph-${t.icon}" style="font-size: 22px; color: ${i === 0 ? t.color : "rgba(255,255,255,0.25)"};"></i>
                  <div style="font-size: 11px; font-weight: 700; color: ${i === 0 ? t.color : "rgba(255,255,255,0.35)"}; margin-top: 4px;">${t.label}</div>
                </div>
              `;
            }).join("")}
          </div>
          <input type="hidden" id="rr-create-type" value="manga">
        </div>

        <!-- Público / Privado -->
        <div style="margin-bottom: 20px;">
          <div style="display: flex; gap: 10px;">
            <div onclick="document.getElementById('rr-create-public').value='true'; (this as HTMLElement).style.borderColor ='rgba(46,204,113,0.3)'; (this as HTMLElement).style.background ='rgba(46,204,113,0.06)'; document.getElementById('rr-priv-opt').style.borderColor='rgba(255,255,255,0.06)'; document.getElementById('rr-priv-opt').style.background='transparent';"
              style="flex:1; padding: 14px; border: 2px solid rgba(46,204,113,0.3); border-radius: 14px; cursor: pointer; text-align: center; background: rgba(46,204,113,0.06);">
              <i class="ph ph-globe" style="font-size: 20px; color: #2ECC71;"></i>
              <div style="font-size: 12px; font-weight: 700; color: #2ECC71; margin-top: 4px;">Pública</div>
            </div>
            <div id="rr-priv-opt" onclick="document.getElementById('rr-create-public').value='false'; (this as HTMLElement).style.borderColor ='rgba(255,184,77,0.3)'; (this as HTMLElement).style.background ='rgba(255,184,77,0.06)';"
              style="flex:1; padding: 14px; border: 2px solid rgba(255,255,255,0.06); border-radius: 14px; cursor: pointer; text-align: center;">
              <i class="ph ph-lock" style="font-size: 20px; color: rgba(255,255,255,0.35);"></i>
              <div style="font-size: 12px; font-weight: 700; color: rgba(255,255,255,0.35); margin-top: 4px;">Privada</div>
            </div>
          </div>
          <input type="hidden" id="rr-create-public" value="true">
        </div>

        <!-- Botão -->
        <button onclick="ReadingRooms.createRoom()" style="
          width: 100%; padding: 16px; border: none; border-radius: 16px;
          background: linear-gradient(135deg, #FF5C4D, #E04030);
          color: #fff; font-family: var(--font-display); font-size: 16px;
          font-weight: 800; cursor: pointer;
          box-shadow: 0 8px 32px rgba(255,92,77,0.3);
        ">
          <i class="ph ph-books" style="margin-right: 8px;"></i>
          Criar Sala
        </button>
      </div>
    `);
  },

  _selectRoomType: function(type, el) {
    document.getElementById("rr-create-type").value = type;

    document.querySelectorAll(".rr-type-option").forEach(function(opt) {
      var t = opt.getAttribute("data-type");
      var colors = { manga: "#FF5C4D", anime: "#3B82F6", novel: "#A855F7", custom: "#FFB84D" };
      var isActive = t === type;
      var c = colors[t];

      (opt as HTMLElement).style.borderColor = isActive ? c + "40" : "rgba(255,255,255,0.06)";
      (opt as HTMLElement).style.background = isActive ? c + "08" : "transparent";

      var icon = opt.querySelector("i");
      if (icon) (icon as HTMLElement).style.color = isActive ? c : "rgba(255,255,255,0.25)";

      var label = opt.querySelector("div");
      if (label) (label as HTMLElement).style.color = isActive ? c : "rgba(255,255,255,0.35)";
    });
  },

  createRoom: function() {
    var self = this;
    var name = (document.getElementById("rr-create-name") || {}).value || "";
    var desc = (document.getElementById("rr-create-desc") || {}).value || "";
    var type = (document.getElementById("rr-create-type") || {}).value || "manga";
    var isPublic = (document.getElementById("rr-create-public") || {}).value === "true";
    var coverData = (document.getElementById("rr-create-cover") || {}).value || "";
    var userId = this.getUserId();

    if (!name.trim()) {
      App.toast("error", "Nome obrigatório", "Dê um nome pra sua sala");
      return;
    }

    var roomId = this.uid();

    // Cria a sala
    _sb.from("reading_rooms").insert({
      id: roomId,
      name: name.trim(),
      description: desc.trim(),
      cover_url: "",
      owner_id: userId,
      room_type: type,
      is_public: isPublic,
      created_at: new Date().toISOString()
    }).then(function(result) {
      if (result.error) {
        console.error("[RR] Erro ao criar sala:", result.error);
        App.toast("error", "Erro", "Não foi possível criar a sala");
        return;
      }

      // Se tem capa, faz upload
      if (coverData) {
        FilePicker.uploadToStorage(coverData, "reading-rooms", roomId + "/cover.png", function(url) {
          _sb.from("reading_rooms").update({ cover_url: url }).eq("id", roomId).then(function(){});
        });
      }

      // Adiciona o dono como membro
      _sb.from("reading_room_members").insert({
        id: "mem-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8),
        room_id: roomId,
        user_id: userId,
        role: "owner",
        joined_at: new Date().toISOString()
      }).then(function() {
        // Mensagem de sistema
        _sb.from("reading_room_messages").insert({
          id: "msg-" + Date.now(),
          room_id: roomId,
          user_id: "system",
          user_name: "Sistema",
          content: "📖 Sala criada por " + ReadingRooms.getUserName() + "!",
          msg_type: "system",
          created_at: new Date().toISOString()
        }).then(function(){});

        App.closeModal();
        App.toast("success", "Sala criada!", name);
        self.loadRooms();
      });
    });
  },

  // ═══════════════════════════════════════
  //  OPEN ROOM — detalhes da sala
  // ═══════════════════════════════════════

  openRoom: function(roomId) {
    var self = this;
    var room = this.rooms.find(function(r) { return r.id === roomId; });
    if (!room) return;

    this.currentRoom = room;

    // Busca dados completos
    Promise.all([
      _sb.from("reading_room_members").select("*").eq("room_id", roomId),
      _sb.from("reading_room_items").select("*").eq("room_id", roomId).order("sort_order", { ascending: true }),
      _sb.from("reading_room_messages").select("*").eq("room_id", roomId).order("created_at", { ascending: true }).limit(50),
    ]).then(function(results) {
      self.members = (results[0] && results[0].data) || [];
      self.items = (results[1] && results[1].data) || [];
      self.messages = (results[2] && results[2].data) || [];

      self.renderRoomDetail();
    });
  },

  renderRoomDetail: function() {
    var self = this;
    var room = this.currentRoom;
    if (!room) return;

    var isOwner = room.owner_id === this.getUserId();

    var typeColors = {
      manga: "#FF5C4D", anime: "#3B82F6",
      novel: "#A855F7", custom: "#FFB84D"
    };
    var typeIcons = {
      manga: "book-open", anime: "play-circle",
      novel: "scroll", custom: "palette"
    };
    var tc = typeColors[room.room_type] || "#FF5C4D";
    var ti = typeIcons[room.room_type] || "palette";

    App.renderInMain(`
      <style>
        @keyframes rrFadeUp { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
        .rr-action-btn { transition: all 0.2s ease; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; }
        .rr-action-btn:hover { transform: translateY(-1px); }
        .rr-item-card { transition: all 0.2s ease; cursor: pointer; }
        .rr-item-card:hover { transform: translateY(-2px); background: rgba(255,92,77,0.06); }
        .rr-scroll::-webkit-scrollbar { width: 5px; }
        .rr-scroll::-webkit-scrollbar-track { background: transparent; }
        .rr-scroll::-webkit-scrollbar-thumb { background: rgba(244,237,224,0.08); border-radius: 10px; }
      </style>

      <div style="max-width: 1100px; margin: 0 auto;">

        <!-- Botão voltar -->
        <button onclick="ReadingRooms.render()" class="rr-action-btn"
          style="padding: 10px 20px; border: 1px solid rgba(255,255,255,0.08); border-radius: 12px; background: rgba(255,255,255,0.04); color: rgba(255,255,255,0.5); font-size: 13px; font-weight: 700; margin-bottom: 20px;">
          <i class="ph ph-arrow-left"></i> Voltar
        </button>

        <!-- ═══ HEADER DA SALA ═══ -->
        <div style="background: linear-gradient(135deg, ${tc}15, transparent); border: 1px solid ${tc}20; border-radius: 24px; overflow: hidden; margin-bottom: 28px; animation: rrFadeUp 0.4s ease both;">
          <div style="display: flex; gap: 24px; padding: 28px;">
            <!-- Cover -->
            <div style="width: 140px; height: 180px; border-radius: 18px; overflow: hidden; flex-shrink: 0; background: ${tc}12;">
              ${room.cover_url ? `
                <img src="${room.cover_url}" style="width: 100%; height: 100%; object-fit: cover;" onerror="this.parentElement.innerHTML='<div style=\\'width:100%;height:100%;display:flex;align-items:center;justify-content:center\\'><i class=\\'ph ph-${ti}\\' style=\\'font-size:48px;color:${tc}44\\'></i></div>'">
              ` : `
                <div style="width: 100%; height: 100%; display: flex; align-items: center; justify-content: center;">
                  <i class="ph ph-${ti}" style="font-size: 48px; color: ${tc}44;"></i>
                </div>
              `}
            </div>

            <!-- Info -->
            <div style="flex: 1;">
              <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 8px;">
                <div style="padding: 5px 12px; border-radius: 10px; background: ${tc}15; display: flex; align-items: center; gap: 6px;">
                  <i class="ph ph-${ti}" style="font-size: 13px; color: ${tc};"></i>
                  <span style="font-size: 10px; font-weight: 700; color: ${tc}; text-transform: uppercase; letter-spacing: 0.5px;">${room.room_type}</span>
                </div>
                ${!room.is_public ? '<div style="padding: 5px 12px; border-radius: 10px; background: rgba(255,255,255,0.05);"><span style="font-size: 10px; color: rgba(255,255,255,0.3);">🔒 Privada</span></div>' : ""}
              </div>

              <h1 style="font-size: 26px; font-weight: 900; color: #fff; margin: 0 0 8px;">${room.name}</h1>
              <p style="font-size: 14px; color: rgba(255,255,255,0.35); line-height: 1.6; margin: 0 0 16px;">${room.description || "Sem descrição"}</p>

              <!-- Membros -->
              <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 16px;">
                <div id="rr-detail-members" style="display: flex; align-items: center;">
                  ${this.members.slice(0, 5).map(function(m, i) {
                    return `
                      <div style="width: 32px; height: 32px; border-radius: 50%; overflow: hidden; border: 2px solid #14213D; margin-left: ${i > 0 ? "-10px" : "0"}; z-index: ${10 - i}; position: relative;">
                        <img src="https://api.dicebear.com/9.x/adventurer/svg?seed=${encodeURIComponent(m.user_id)}" style="width: 100%; height: 100%; object-fit: cover;">
                      </div>
                    `;
                  }).join("")}
                  ${this.members.length > 5 ? `
                    <div style="width: 32px; height: 32px; border-radius: 50%; background: rgba(255,255,255,0.08); border: 2px solid #14213D; margin-left: -10px; display: flex; align-items: center; justify-content: center; font-size: 10px; font-weight: 700; color: rgba(255,255,255,0.3);">
                      +${this.members.length - 5}
                    </div>
                  ` : ""}
                  <div style="font-size: 12px; color: rgba(255,255,255,0.25); margin-left: 12px;">
                    ${this.members.length} membro${this.members.length !== 1 ? "s" : ""}
                  </div>
                </div>
              </div>

              <!-- Ações -->
              <div style="display: flex; gap: 10px; flex-wrap: wrap;">
                <button onclick="ReadingRooms.showAddItem()" class="rr-action-btn"
                  style="padding: 12px 22px; border: none; border-radius: 14px; background: linear-gradient(135deg, #FF5C4D, #E04030); color: #fff; font-family: var(--font-display); font-size: 13px; font-weight: 800; box-shadow: 0 4px 20px rgba(255,92,77,0.25);">
                  <i class="ph ph-plus-circle"></i> Adicionar Item
                </button>

                <button onclick="ReadingRooms.showInviteMembers()" class="rr-action-btn"
                  style="padding: 12px 22px; border: 1px solid rgba(168,85,247,0.2); border-radius: 14px; background: rgba(168,85,247,0.08); color: #A855F7; font-family: var(--font-display); font-size: 13px; font-weight: 700;">
                  <i class="ph ph-user-plus"></i> Convidar
                </button>

                <button onclick="ReadingRooms.showUploadPages()" class="rr-action-btn"
                  style="padding: 12px 22px; border: 1px solid rgba(59,130,246,0.2); border-radius: 14px; background: rgba(59,130,246,0.08); color: #3B82F6; font-family: var(--font-display); font-size: 13px; font-weight: 700;">
                  <i class="ph ph-upload-simple"></i> Upload Páginas
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- ═══ CONTEÚDO EM 2 COLUNAS ═══ -->
        <div style="display: grid; grid-template-columns: 1fr 360px; gap: 24px;">

          <!-- COLUNA ESQUERDA: Itens da sala -->
          <div>
            <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 18px;">
              <h2 style="font-size: 18px; font-weight: 800; color: #F4EDE0; margin: 0; display: flex; align-items: center; gap: 8px;">
                <i class="ph ph-stack" style="color: ${tc};"></i>
                Itens para Ler (${this.items.length})
              </h2>
            </div>

            <div id="rr-items-list" style="display: flex; flex-direction: column; gap: 12px;">
              ${this.items.length === 0 ? `
                <div style="text-align: center; padding: 40px; background: rgba(255,255,255,0.02); border: 1px dashed rgba(255,255,255,0.06); border-radius: 18px;">
                  <i class="ph ph-book-open" style="font-size: 36px; color: rgba(255,255,255,0.1);"></i>
                  <div style="font-size: 14px; color: rgba(255,255,255,0.2); margin-top: 12px;">Nenhum item ainda</div>
                  <div style="font-size: 12px; color: rgba(255,255,255,0.12); margin-top: 4px;">Adicione mangás, animes ou páginas!</div>
                </div>
              ` : this.items.map(function(item, idx) {
                return `
                  <div class="rr-item-card" onclick="ReadingRooms.viewItem('${item.id}')"
                    style="display: flex; gap: 16px; padding: 16px; background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.05); border-radius: 18px;">
                    <!-- Cover -->
                    <div style="width: 70px; height: 90px; border-radius: 12px; overflow: hidden; flex-shrink: 0; background: ${tc}12; display: flex; align-items: center; justify-content: center;">
                      ${item.cover_url ? `
                        <img src="${item.cover_url}" style="width: 100%; height: 100%; object-fit: cover;">
                      ` : `
                        <i class="ph ph-${item.item_type === "anime" ? "play-circle" : item.item_type === "image" ? "image-square" : "book-open"}" style="font-size: 24px; color: ${tc}44;"></i>
                      `}
                    </div>

                    <!-- Info -->
                    <div style="flex: 1; min-width: 0;">
                      <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 4px;">
                        <div style="font-size: 15px; font-weight: 800; color: #F4EDE0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${item.title}</div>
                        <div style="padding: 3px 8px; border-radius: 8px; background: ${tc}15; font-size: 9px; font-weight: 700; color: ${tc}; text-transform: uppercase;">${item.item_type}</div>
                      </div>
                      <div style="font-size: 12px; color: rgba(255,255,255,0.25); margin-bottom: 8px;">
                        ${item.chapter ? "Cap. " + item.chapter : ""}${item.episode ? "Ep. " + item.episode : ""}${item.pages && item.pages.length > 0 ? " · " + item.pages.length + " páginas" : ""}
                      </div>
                      <div style="display: flex; gap: 8px;">
                        <div style="padding: 6px 14px; border-radius: 10px; background: ${tc}15; color: ${tc}; font-size: 11px; font-weight: 700; display: flex; align-items: center; gap: 4px;">
                          <i class="ph ph-book-open" style="font-size: 12px;"></i> Ler Agora
                        </div>
                      </div>
                    </div>
                  </div>
                `;
              }).join("")}
            </div>
          </div>

          <!-- COLUNA DIREITA: Chat -->
          <div>
            <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 18px;">
              <i class="ph ph-chat-circle-dots" style="color: ${tc}; font-size: 18px;"></i>
              <h2 style="font-size: 18px; font-weight: 800; color: #F4EDE0; margin: 0;">Chat da Sala</h2>
            </div>

            <div style="background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.05); border-radius: 20px; overflow: hidden;">
              <!-- Mensagens -->
              <div id="rr-chat-messages" class="rr-scroll" style="height: 400px; overflow-y: auto; padding: 16px; display: flex; flex-direction: column; gap: 10px;">
                ${this.messages.length === 0 ? `
                  <div style="flex: 1; display: flex; align-items: center; justify-content: center; flex-direction: column; gap: 8px;">
                    <i class="ph ph-chat-circle" style="font-size: 32px; color: rgba(255,255,255,0.08);"></i>
                    <div style="font-size: 12px; color: rgba(255,255,255,0.15);">Início do chat</div>
                  </div>
                ` : this.messages.map(function(msg) {
                  if (msg.msg_type === "system") {
                    return `
                      <div style="text-align: center; padding: 6px;">
                        <div style="display: inline-block; padding: 5px 14px; border-radius: 10px; background: rgba(255,255,255,0.03); font-size: 11px; color: rgba(255,255,255,0.2);">
                          ${msg.content}
                        </div>
                      </div>
                    `;
                  }

                  var isMe = msg.user_id === ReadingRooms.getUserId();

                  return `
                    <div style="display: flex; flex-direction: ${isMe ? "row-reverse" : "row"}; gap: 8px;">
                      ${!isMe ? `
                        <div style="width: 28px; height: 28px; border-radius: 50%; overflow: hidden; flex-shrink: 0;">
                          <img src="https://api.dicebear.com/9.x/adventurer/svg?seed=${encodeURIComponent(msg.user_id)}" style="width: 100%; height: 100%; object-fit: cover;">
                        </div>
                      ` : ""}
                      <div style="max-width: 80%; padding: 10px 14px; border-radius: 16px; ${isMe ? "background: rgba(255,92,77,0.15); border-bottom-right-radius: 6px;" : "background: rgba(255,255,255,0.05); border-bottom-left-radius: 6px;"}">
                        ${!isMe ? `<div style="font-size: 10px; font-weight: 700; color: rgba(255,255,255,0.3); margin-bottom: 3px;">${msg.user_name || "User"}</div>` : ""}
                        <div style="font-size: 13px; color: rgba(255,255,255,0.7); line-height: 1.5;">${msg.content}</div>
                        <div style="font-size: 9px; color: rgba(255,255,255,0.15); margin-top: 4px; text-align: right;">
                          ${new Date(msg.created_at).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
                        </div>
                      </div>
                    </div>
                  `;
                }).join("")}
              </div>

              <!-- Input -->
              <div style="display: flex; align-items: center; gap: 8px; padding: 12px 14px; border-top: 1px solid rgba(255,255,255,0.05);">
                <input id="rr-chat-input" placeholder="Mensagem..."
                  style="flex: 1; height: 40px; padding: 0 14px; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.06); border-radius: 20px; color: #fff; font-size: 13px; outline: none;"
                  onkeydown="if(event.key==='Enter'){ ReadingRooms.sendChatMessage(); }">

                <button onclick="ReadingRooms.sendChatMessage()"
                  style="width: 40px; height: 40px; border-radius: 50%; border: none; background: ${tc}; color: #fff; cursor: pointer; display: flex; align-items: center; justify-content: center;">
                  <i class="ph ph-paper-plane-tilt" style="font-size: 16px;"></i>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `);

    // Scroll chat pro final
    setTimeout(function() {
      var chat = document.getElementById("rr-chat-messages");
      if (chat) chat.scrollTop = chat.scrollHeight;
    }, 300);
  },

  // ═══════════════════════════════════════
  //  SEND CHAT MESSAGE
  // ═══════════════════════════════════════

  sendChatMessage: function() {
    var input = document.getElementById("rr-chat-input");
    var content = (input ? input.value : "").trim();
    if (!content || !this.currentRoom) return;

    (input as HTMLInputElement).value = "";

    var msgId = "rcm-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8);

    _sb.from("reading_room_messages").insert({
      id: msgId,
      room_id: this.currentRoom.id,
      user_id: this.getUserId(),
      user_name: this.getUserName(),
      user_avatar: this.getUserAvatar(),
      content: content,
      msg_type: "text",
      created_at: new Date().toISOString()
    }).then(function() {
      // Recarrega chat
      ReadingRooms.loadChatMessages();
    });
  },

  loadChatMessages: function() {
    if (!this.currentRoom) return;

    var self = this;

    _sb.from("reading_room_messages").select("*")
      .eq("room_id", this.currentRoom.id)
      .order("created_at", { ascending: true })
      .limit(50)
      .then(function(result) {
        self.messages = result.data || [];

        var container = document.getElementById("rr-chat-messages");
        if (!container) return;

        container.innerHTML = self.messages.map(function(msg) {
          if (msg.msg_type === "system") {
            return `
              <div style="text-align: center; padding: 6px;">
                <div style="display: inline-block; padding: 5px 14px; border-radius: 10px; background: rgba(255,255,255,0.03); font-size: 11px; color: rgba(255,255,255,0.2);">
                  ${msg.content}
                </div>
              </div>
            `;
          }

          var isMe = msg.user_id === ReadingRooms.getUserId();

          return `
            <div style="display: flex; flex-direction: ${isMe ? "row-reverse" : "row"}; gap: 8px;">
              ${!isMe ? `
                <div style="width: 28px; height: 28px; border-radius: 50%; overflow: hidden; flex-shrink: 0;">
                  <img src="https://api.dicebear.com/9.x/adventurer/svg?seed=${encodeURIComponent(msg.user_id)}" style="width: 100%; height: 100%; object-fit: cover;">
                </div>
              ` : ""}
              <div style="max-width: 80%; padding: 10px 14px; border-radius: 16px; ${isMe ? "background: rgba(255,92,77,0.15); border-bottom-right-radius: 6px;" : "background: rgba(255,255,255,0.05); border-bottom-left-radius: 6px;"}">
                ${!isMe ? `<div style="font-size: 10px; font-weight: 700; color: rgba(255,255,255,0.3); margin-bottom: 3px;">${msg.user_name || "User"}</div>` : ""}
                <div style="font-size: 13px; color: rgba(255,255,255,0.7); line-height: 1.5;">${msg.content}</div>
                <div style="font-size: 9px; color: rgba(255,255,255,0.15); margin-top: 4px; text-align: right;">
                  ${new Date(msg.created_at).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
                </div>
              </div>
            </div>
          `;
        }).join("");

        // Scroll pro final
        container.scrollTop = container.scrollHeight;
      });
  },

  // ═══════════════════════════════════════
  //  ADD ITEM (mangá, anime, etc.)
  // ═══════════════════════════════════════

  showAddItem: function() {
    App.openModal("Adicionar Item", `
      <div>
        <!-- Capa -->
        <div style="margin-bottom: 16px;">
          <div style="font-size: 11px; font-weight: 700; color: rgba(255,255,255,0.35); margin-bottom: 8px;">CAPA</div>
          <div onclick="FilePicker.pickImage(function(r) {
            var img = document.getElementById('rr-item-cover');
            var preview = document.getElementById('rr-item-cover-preview');
            (img as HTMLInputElement).value = r.dataUrl;
            preview.src = r.dataUrl;
            (preview as HTMLElement).style.display = 'block';
            document.getElementById('rr-item-cover-ph').style.display = 'none';
          }, { maxSize: 5 * 1024 * 1024 })"
            style="width: 100px; height: 130px; border: 2px dashed rgba(255,92,77,0.2); border-radius: 14px; cursor: pointer; overflow: hidden; transition: all 0.2s;"
            onmouseover="(this as HTMLElement).style.borderColor ='rgba(255,92,77,0.4)'"
            onmouseout="(this as HTMLElement).style.borderColor ='rgba(255,92,77,0.2)'">
            <div id="rr-item-cover-ph" style="width: 100%; height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px;">
              <i class="ph ph-image-square" style="font-size: 24px; color: rgba(255,92,77,0.25);"></i>
              <div style="font-size: 9px; color: rgba(255,255,255,0.15);">Escolher</div>
            </div>
            <img id="rr-item-cover-preview" style="display: none; width: 100%; height: 100%; object-fit: cover;">
          </div>
          <input type="hidden" id="rr-item-cover" value="">
        </div>

        <!-- Título -->
        <div style="margin-bottom: 14px;">
          <div style="font-size: 11px; font-weight: 700; color: rgba(255,255,255,0.35); margin-bottom: 6px;">TÍTULO</div>
          <input id="rr-item-title" placeholder="Ex: One Piece"
            style="width: 100%; padding: 13px 16px; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); border-radius: 14px; color: #fff; font-size: 15px; outline: none;">
        </div>

        <!-- Tipo + Capítulo -->
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 14px;">
          <div>
            <div style="font-size: 11px; font-weight: 700; color: rgba(255,255,255,0.35); margin-bottom: 6px;">TIPO</div>
            <select id="rr-item-type"
              style="width: 100%; padding: 13px 16px; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); border-radius: 14px; color: #fff; font-size: 14px; outline: none;">
              <option value="manga">Mangá</option>
              <option value="anime">Anime</option>
              <option value="novel">Novel</option>
              <option value="image">Imagem</option>
              <option value="custom">Outro</option>
            </select>
          </div>
          <div>
            <div style="font-size: 11px; font-weight: 700; color: rgba(255,255,255,0.35); margin-bottom: 6px;">CAPÍTULO / EPISÓDIO</div>
            <input id="rr-item-chapter" placeholder="Ex: 15 ou 23"
              style="width: 100%; padding: 13px 16px; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); border-radius: 14px; color: #fff; font-size: 14px; outline: none;">
          </div>
        </div>

        <!-- Descrição -->
        <div style="margin-bottom: 18px;">
          <div style="font-size: 11px; font-weight: 700; color: rgba(255,255,255,0.35); margin-bottom: 6px;">DESCRIÇÃO</div>
          <textarea id="rr-item-desc" placeholder="Sobre o que é..." rows="2"
            style="width: 100%; padding: 13px 16px; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.08); border-radius: 14px; color: #fff; font-size: 13px; outline: none; resize: vertical;"></textarea>
        </div>

        <button onclick="ReadingRooms.addItem()" style="
          width: 100%; padding: 15px; border: none; border-radius: 14px;
          background: linear-gradient(135deg, #FF5C4D, #E04030);
          color: #fff; font-family: var(--font-display); font-size: 15px;
          font-weight: 800; cursor: pointer;
        ">
          <i class="ph ph-plus-circle" style="margin-right: 8px;"></i>
          Adicionar
        </button>
      </div>
    `);
  },

  addItem: function() {
    var self = this;
    var title = (document.getElementById("rr-item-title") || {}).value || "";
    var type = (document.getElementById("rr-item-type") || {}).value || "manga";
    var chapter = (document.getElementById("rr-item-chapter") || {}).value || "";
    var desc = (document.getElementById("rr-item-desc") || {}).value || "";
    var coverData = (document.getElementById("rr-item-cover") || {}).value || "";

    if (!title.trim()) {
      App.toast("error", "Título obrigatório", "Dê um nome ao item");
      return;
    }

    if (!this.currentRoom) return;

    var itemId = "ri-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8);

    _sb.from("reading_room_items").insert({
      id: itemId,
      room_id: this.currentRoom.id,
      title: title.trim(),
      item_type: type,
      cover_url: "",
      description: desc.trim(),
      chapter: chapter,
      episode: type === "anime" ? chapter : "",
      added_by: this.getUserId(),
      sort_order: this.items.length,
      created_at: new Date().toISOString()
    }).then(function(result) {
      if (result.error) {
        console.error("[RR] Erro ao adicionar item:", result.error);
        App.toast("error", "Erro", "Não foi possível adicionar");
        return;
      }

      // Upload da capa
      if (coverData) {
        FilePicker.uploadToStorage(coverData, "reading-rooms", self.currentRoom.id + "/item-" + itemId + ".png", function(url) {
          _sb.from("reading_room_items").update({ cover_url: url }).eq("id", itemId).then(function(){});
        });
      }

      // Mensagem no chat
      _sb.from("reading_room_messages").insert({
        id: "msg-" + Date.now(),
        room_id: self.currentRoom.id,
        user_id: "system",
        user_name: "Sistema",
        content: "📚 " + self.getUserName() + " adicionou: " + title,
        msg_type: "system",
        created_at: new Date().toISOString()
      }).then(function(){});

      App.closeModal();
      App.toast("success", "Item adicionado!", title);
      self.openRoom(self.currentRoom.id);
    });
  },

  // ═══════════════════════════════════════
  //  UPLOAD PAGES (do dispositivo)
  // ═══════════════════════════════════════

  showUploadPages: function() {
    App.openModal("Upload de Páginas", `
      <div>
        <div style="text-align: center; padding: 24px; background: rgba(59,130,246,0.04); border: 1px solid rgba(59,130,246,0.1); border-radius: 18px; margin-bottom: 16px;">
          <div style="width: 80px; height: 80px; border-radius: 24px; background: rgba(59,130,246,0.08); display: flex; align-items: center; justify-content: center; margin: 0 auto 14px;">
            <i class="ph ph-upload-simple" style="font-size: 36px; color: #3B82F6;"></i>
          </div>
          <div style="font-size: 16px; font-weight: 700; color: #fff; margin-bottom: 6px;">Upload de Páginas</div>
          <div style="font-size: 12px; color: rgba(255,255,255,0.3); line-height: 1.6;">
            Selecione as páginas do mangá ou imagens<br>direto do seu dispositivo
          </div>
        </div>

        <!-- Drop zone -->
        <div onclick="FilePicker.pickMultipleImages(function(results) {
          ReadingRooms._processPages(results);
        }, { maxFiles: 30, maxSize: 5 * 1024 * 1024 })"
          style="border: 2px dashed rgba(59,130,246,0.2); border-radius: 18px; padding: 32px; text-align: center; cursor: pointer; transition: all 0.2s; margin-bottom: 16px;"
          onmouseover="(this as HTMLElement).style.borderColor ='rgba(59,130,246,0.4)'; (this as HTMLElement).style.background ='rgba(59,130,246,0.04)'"
          onmouseout="(this as HTMLElement).style.borderColor ='rgba(59,130,246,0.2)'; (this as HTMLElement).style.background ='transparent'"
          ondragover="event.preventDefault(); (this as HTMLElement).style.borderColor ='rgba(59,130,246,0.5)'"
          ondragleave="(this as HTMLElement).style.borderColor ='rgba(59,130,246,0.2)'"
          ondrop="event.preventDefault(); ReadingRooms._handlePageDrop(event)">

          <i class="ph ph-images" style="font-size: 40px; color: rgba(59,130,246,0.25);"></i>
          <div style="font-size: 14px; font-weight: 700; color: rgba(255,255,255,0.4); margin-top: 10px;">
            Clique para escolher ou arraste as imagens
          </div>
          <div style="font-size: 11px; color: rgba(255,255,255,0.15); margin-top: 4px;">
            Até 30 páginas · 5MB cada
          </div>
        </div>

        <!-- Preview -->
        <div id="rr-pages-preview" style="display: none;"></div>

        <!-- Ações -->
        <div style="display: flex; gap: 10px;">
          <button onclick="FilePicker.pickMultipleImages(function(results) {
            ReadingRooms._processPages(results);
          }, { maxFiles: 30, maxSize: 5 * 1024 * 1024 })" style="
            flex: 1; padding: 14px; border: 1px solid rgba(59,130,246,0.2);
            border-radius: 14px; background: rgba(59,130,246,0.08);
            color: #3B82F6; font-family: var(--font-display); font-size: 13px;
            font-weight: 700; cursor: pointer; display: flex; align-items: center;
            justify-content: center; gap: 8px;
          ">
            <i class="ph ph-folder-open" style="font-size: 18px;"></i>
            Escolher do Dispositivo
          </button>
        </div>
      </div>
    `);
  },

  _processPages: function(results) {
    if (!results || results.length === 0) return;

    var preview = document.getElementById("rr-pages-preview");
    if (!preview) return;

    (preview as HTMLElement).style.display = "block";
    preview.innerHTML = `
      <div style="font-size: 12px; font-weight: 700; color: rgba(255,255,255,0.35); margin-bottom: 10px;">
        ${results.length} página(s) selecionada(s)
      </div>
      <div style="display: flex; gap: 8px; overflow-x: auto; padding-bottom: 10px; margin-bottom: 16px;">
        ${results.map(function(r, i) {
          return `
            <div style="width: 60px; height: 80px; border-radius: 8px; overflow: hidden; flex-shrink: 0; border: 1px solid rgba(255,255,255,0.1);">
              <img src="${r.dataUrl}" style="width: 100%; height: 100%; object-fit: cover;">
            </div>
          `;
        }).join("")}
      </div>
      <button onclick="ReadingRooms._savePages()" style="
        width: 100%; padding: 14px; border: none; border-radius: 14px;
        background: linear-gradient(135deg, #3B82F6, #2563EB);
        color: #fff; font-family: var(--font-display); font-size: 14px;
        font-weight: 800; cursor: pointer;
      ">
        <i class="ph ph-check-circle" style="margin-right: 6px;"></i>
        Salvar ${results.length} Página(s)
      </button>
    `;

    // Guarda temporariamente
    this._tempPages = results;
  },

  _savePages: function() {
    var self = this;
    var pages = this._tempPages || [];
    if (pages.length === 0 || !this.currentRoom) return;

    App.toast("info", "Salvando páginas...", pages.length + " imagens");

    // Upload sequencial
    var uploaded = 0;
    var pageUrls = [];

    function uploadNext() {
      if (uploaded >= pages.length) {
        // Salva como item
        var itemId = "ri-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8);

        _sb.from("reading_room_items").insert({
          id: itemId,
          room_id: self.currentRoom.id,
          title: "Páginas enviadas",
          item_type: "image",
          pages: pageUrls,
          added_by: self.getUserId(),
          sort_order: self.items.length,
          created_at: new Date().toISOString()
        }).then(function() {
          App.closeModal();
          App.toast("success", "Páginas salvas!", pages.length + " imagens adicionadas");
          self.openRoom(self.currentRoom.id);
        });
        return;
      }

      var page = pages[uploaded];
      FilePicker.uploadToStorage(page.dataUrl, "reading-rooms",
        self.currentRoom.id + "/page-" + Date.now() + "-" + uploaded + ".png",
        function(url) {
          pageUrls.push(url);
          uploaded++;
          uploadNext();
        }
      );
    }

    uploadNext();
  },

  _handlePageDrop: function(event) {
    event.preventDefault();
    var files = Array.from(event.dataTransfer.files || []).filter(function(f) {
      return f.type.startsWith("image/");
    });

    if (files.length === 0) return;

    var results = [];
    var loaded = 0;

    files.forEach(function(file, i) {
      var reader = new FileReader();
      reader.onload = function(ev) {
        results.push({ dataUrl: (ev.target as FileReader).result, name: file.name, index: i });
        loaded++;
        if (loaded === files.length) {
          results.sort(function(a, b) { return a.index - b.index; });
          ReadingRooms._processPages(results);
        }
      };
      reader.readAsDataURL(file);
    });
  },

  // ═══════════════════════════════════════
  //  INVITE MEMBERS (seguidores/seguindo)
  // ═══════════════════════════════════════

  showInviteMembers: function() {
    var self = this;

    App.openModal("Convidar Membros", `
      <div>
        <!-- Abas -->
        <div style="display: flex; gap: 4px; margin-bottom: 16px; padding: 4px; background: rgba(255,255,255,0.03); border-radius: 14px;">
          <button onclick="ReadingRooms._loadInviteTab('following')" id="rr-invite-tab-following"
            style="flex: 1; padding: 11px; border: none; border-radius: 11px; background: rgba(255,92,77,0.12); color: #FF5C4D; font-family: var(--font-display); font-size: 12px; font-weight: 700; cursor: pointer;">
            Seguindo
          </button>
          <button onclick="ReadingRooms._loadInviteTab('followers')" id="rr-invite-tab-followers"
            style="flex: 1; padding: 11px; border: none; border-radius: 11px; background: transparent; color: rgba(255,255,255,0.35); font-family: var(--font-display); font-size: 12px; font-weight: 700; cursor: pointer;">
            Seguidores
          </button>
          <button onclick="ReadingRooms._loadInviteTab('all')" id="rr-invite-tab-all"
            style="flex: 1; padding: 11px; border: none; border-radius: 11px; background: transparent; color: rgba(255,255,255,0.35); font-family: var(--font-display); font-size: 12px; font-weight: 700; cursor: pointer;">
            Todos
          </button>
        </div>

        <!-- Busca -->
        <div style="display: flex; align-items: center; gap: 10px; height: 44px; padding: 0 14px; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06); border-radius: 14px; margin-bottom: 14px;">
          <i class="ph ph-magnifying-glass" style="color: rgba(255,255,255,0.2);"></i>
          <input type="text" placeholder="Buscar usuário..." id="rr-invite-search"
            oninput="ReadingRooms._filterInviteList(this.value)"
            style="flex: 1; background: none; border: none; outline: none; color: #fff; font-size: 13px;">
        </div>

        <!-- Lista -->
        <div id="rr-invite-list" class="rr-scroll" style="max-height: 340px; overflow-y: auto; display: flex; flex-direction: column; gap: 6px;">
          <div style="text-align: center; padding: 30px; color: rgba(255,255,255,0.15);">
            <div class="spin" style="width: 24px; height: 24px; border: 3px solid rgba(255,255,255,0.06); border-top-color: #FF5C4D; border-radius: 50%; margin: 0 auto 10px;"></div>
            Carregando...
          </div>
        </div>
      </div>
    `);

    // Carrega seguindo por padrão
    setTimeout(function() {
      self._loadInviteTab("following");
    }, 200);
  },

  _loadInviteTab: function(tab) {
    var self = this;
    var userId = this.getUserId();

    // Ativa tab visual
    ["following", "followers", "all"].forEach(function(t) {
      var btn = document.getElementById("rr-invite-tab-" + t);
      if (btn) {
        (btn as HTMLElement).style.background = t === tab ? "rgba(255,92,77,0.12)" : "transparent";
        (btn as HTMLElement).style.color = t === tab ? "#FF5C4D" : "rgba(255,255,255,0.35)";
      }
    });

    // Busca usuários
    _sb.from("profiles").select("id, name, username, avatar, is_online")
      .order("name", { ascending: true })
      .limit(50)
      .then(function(result) {
        var users = (result.data || []).filter(function(u) { return u.id !== userId; });
        self._renderInviteList(users);
      });
  },

  _renderInviteList: function(users) {
    var container = document.getElementById("rr-invite-list");
    if (!container) return;

    if (users.length === 0) {
      container.innerHTML = `<div style="text-align: center; padding: 30px; color: rgba(255,255,255,0.15);">Nenhum usuário encontrado</div>`;
      return;
    }

    container.innerHTML = users.map(function(u) {
      return `
        <div onclick="ReadingRooms.inviteMember('${u.id}', '${(u.name || "").replace(/'/g, "\\'")}')" class="rr-action-btn"
          data-invite-name="${(u.name || "").toLowerCase()} ${((u.username || "")).toLowerCase()}"
          style="display: flex; align-items: center; gap: 12px; padding: 12px 14px; border-radius: 14px; cursor: pointer; transition: all 0.15s;"
          onmouseover="(this as HTMLElement).style.background ='rgba(255,92,77,0.08)'"
          onmouseout="(this as HTMLElement).style.background ='transparent'">

          <div style="width: 42px; height: 42px; border-radius: 50%; overflow: hidden; background: rgba(255,255,255,0.05); position: relative; flex-shrink: 0;">
            <img src="https://api.dicebear.com/9.x/adventurer/svg?seed=${encodeURIComponent(u.id)}" style="width: 100%; height: 100%; object-fit: cover;">
            ${u.is_online ? '<div style="position: absolute; bottom: 0; right: 0; width: 11px; height: 11px; border-radius: 50%; background: #2ECC71; border: 2px solid #14213D;"></div>' : ""}
          </div>
          <div style="flex: 1;">
            <div style="font-size: 13px; font-weight: 700; color: #fff;">${u.name || "Usuário"}</div>
            <div style="font-size: 11px; color: rgba(255,255,255,0.2);">@${u.username || ""}</div>
          </div>
          <div style="padding: 7px 16px; border-radius: 10px; background: rgba(168,85,247,0.1); color: #A855F7; font-size: 11px; font-weight: 700; display: flex; align-items: center; gap: 4px;">
            <i class="ph ph-plus" style="font-size: 13px;"></i> Convidar
          </div>
        </div>
      `;
    }).join("");
  },

  _filterInviteList: function(q) {
    document.querySelectorAll("[data-invite-name]").forEach(function(el) {
      (el as HTMLElement).style.display = el.getAttribute("data-invite-name").indexOf(q.toLowerCase()) > -1 ? "flex" : "none";
    });
  },

  inviteMember: function(userId, userName) {
    if (!this.currentRoom) return;

    // Verifica se já é membro
    var existing = this.members.find(function(m) { return m.user_id === userId; });
    if (existing) {
      App.toast("info", "Já é membro", userName + " já está na sala");
      return;
    }

    var memId = "mem-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8);

    _sb.from("reading_room_members").insert({
      id: memId,
      room_id: this.currentRoom.id,
      user_id: userId,
      role: "member",
      joined_at: new Date().toISOString()
    }).then(function(result) {
      if (result.error) {
        App.toast("error", "Erro", "Não foi possível convidar");
        return;
      }

      // Mensagem de sistema
      _sb.from("reading_room_messages").insert({
        id: "msg-" + Date.now(),
        room_id: ReadingRooms.currentRoom.id,
        user_id: "system",
        user_name: "Sistema",
        content: "👋 " + userName + " foi adicionado à sala!",
        msg_type: "system",
        created_at: new Date().toISOString()
      }).then(function(){});

      // Atualiza lista local
      ReadingRooms.members.push({ user_id: userId, role: "member" });

      App.toast("success", "Convidado!", userName + " adicionado à sala");
    });
  },

  // ═══════════════════════════════════════
  //  VIEW ITEM
  // ═══════════════════════════════════════

  viewItem: function(itemId) {
    var item = this.items.find(function(i) { return i.id === itemId; });
    if (!item) return;

    var pages = Array.isArray(item.pages) ? item.pages : [];

    App.openModal(item.title, `
      <div>
        ${item.cover_url ? `
          <div style="width: 100%; height: 200px; border-radius: 18px; overflow: hidden; margin-bottom: 18px;">
            <img src="${item.cover_url}" style="width: 100%; height: 100%; object-fit: cover;">
          </div>
        ` : ""}

        <div style="margin-bottom: 16px;">
          <div style="font-size: 20px; font-weight: 800; color: #fff; margin-bottom: 4px;">${item.title}</div>
          <div style="font-size: 12px; color: rgba(255,255,255,0.3);">
            ${item.item_type} ${item.chapter ? "· Cap. " + item.chapter : ""} ${item.episode ? "· Ep. " + item.episode : ""}
          </div>
        </div>

        ${item.description ? `
          <div style="padding: 14px; background: rgba(255,255,255,0.03); border-radius: 14px; margin-bottom: 18px; font-size: 13px; color: rgba(255,255,255,0.4); line-height: 1.6;">
            ${item.description}
          </div>
        ` : ""}

        ${pages.length > 0 ? `
          <div style="margin-bottom: 18px;">
            <div style="font-size: 12px; font-weight: 700; color: rgba(255,255,255,0.3); margin-bottom: 10px;">
              ${pages.length} PÁGINA(S)
            </div>
            <div style="display: flex; flex-direction: column; gap: 12px; max-height: 500px; overflow-y: auto;">
              ${pages.map(function(url, i) {
                return `
                  <img src="${url}" style="width: 100%; border-radius: 12px; display: block;">
                `;
              }).join("")}
            </div>
          </div>
        ` : item.content_url ? `
          <a href="${item.content_url}" target="_blank" style="
            display: flex; align-items: center; justify-content: center; gap: 8px;
            width: 100%; padding: 14px; border: 1px solid rgba(59,130,246,0.2);
            border-radius: 14px; background: rgba(59,130,246,0.06);
            color: #3B82F6; font-size: 14px; font-weight: 700; text-decoration: none;
            margin-bottom: 18px;
          ">
            <i class="ph ph-link" style="font-size: 18px;"></i>
            Abrir Conteúdo
          </a>
        ` : ""}

        <button onclick="App.closeModal()" style="
          width: 100%; padding: 14px; border: 1px solid rgba(255,255,255,0.06);
          border-radius: 14px; background: rgba(255,255,255,0.03);
          color: rgba(255,255,255,0.4); font-family: var(--font-display);
          font-size: 13px; font-weight: 700; cursor: pointer;
        ">Fechar</button>
      </div>
    `);
  },
};