// ═══════════════════════════════════════════
//  BR-GEEK — READING/WATCHING ROOMS
// ═══════════════════════════════════════════

const RoomsPage = {
  rooms: [],
  myRooms: [],
  filter: "all", // all, reading, watching, mine

  uid: function() {
    return "id-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8);
  },

  render() {
    return `
      <div style="max-width: 900px; margin: 0 auto;">

        <!-- HEADER -->
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 24px; flex-wrap: wrap; gap: 12px;">
          <div style="display: flex; align-items: center; gap: 12px;">
            <div style="width: 4px; height: 28px; border-radius: 2px; background: #E879F9;"></div>
            <div>
              <div style="font-size: 24px; font-weight: 900; color: #F4EDE0;">Salas</div>
              <div style="font-size: 12px; color: rgba(244,237,224,0.25);">Leia ou assista junto com a galera</div>
            </div>
          </div>
          <button onclick="RoomsPage.showCreateForm()" style="
            padding: 12px 24px; border-radius: 12px; border: none;
            background: linear-gradient(135deg, #E879F9, #C026D3); color: #fff;
            font-size: 14px; font-weight: 800; cursor: pointer;
            display: flex; align-items: center; gap: 8px;
            box-shadow: 0 4px 20px rgba(232,121,249,0.25); transition: all 0.2s;
          " onmouseover="this.style.transform='translateY(-2px)'" onmouseout="this.style.transform=''">
            <i class="ph ph-plus-circle" style="font-size: 18px;"></i> Criar Sala
          </button>
        </div>

        <!-- FILTROS -->
        <div style="display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 24px;" id="rooms-filters">
          ${[
            { id: "all", icon: "squares-four", label: "Todas" },
            { id: "reading", icon: "book-open", label: "Leitura" },
            { id: "watching", icon: "television", label: "Assistir" },
            { id: "mine", icon: "user", label: "Minhas" },
          ].map(function(f) {
            var isActive = f.id === "all";
            return '<button onclick="RoomsPage.setFilter(\'' + f.id + '\')" class="rm-flt" data-filter="' + f.id + '" style="padding: 8px 16px; border-radius: 10px; border: 1px solid ' + (isActive ? 'rgba(232,121,249,0.3)' : 'rgba(244,237,224,0.06)') + '; background: ' + (isActive ? 'rgba(232,121,249,0.08)' : 'transparent') + '; color: ' + (isActive ? '#E879F9' : 'rgba(244,237,224,0.3)') + '; font-size: 12px; font-weight: 700; cursor: pointer; display: flex; align-items: center; gap: 6px; transition: all 0.2s;"><i class="ph ph-' + f.icon + '"></i> ' + f.label + '</button>';
          }).join("")}
        </div>

        <!-- CRIAR SALA (escondido) -->
        <div id="create-room-form" style="display: none; margin-bottom: 24px;"></div>

        <!-- LISTA DE SALAS -->
        <div id="rooms-list" style="display: flex; flex-direction: column; gap: 12px;">
          <div style="text-align: center; padding: 40px;">
            <div style="width: 24px; height: 24px; border: 2.5px solid rgba(244,237,224,0.1); border-top-color: #E879F9; border-radius: 50%; margin: 0 auto 12px; animation: spin 0.8s linear infinite;"></div>
          </div>
        </div>

        <div style="height: 40px;"></div>
      </div>
    `;
  },

  async init() {
    await this.loadRooms();
  },

  // ═══════════════════════════════════════
  //  CARREGA SALAS
  // ═══════════════════════════════════════

  async loadRooms() {
    var container = document.getElementById("rooms-list");
    if (!container) return;

    try {
      var r = await _sb.from("reading_rooms")
        .select("*")
        .eq("is_active", true)
        .order("created_at", { ascending: false })
        .limit(30);

      this.rooms = r.data || [];

      // Busca contagem de participantes
      if (this.rooms.length > 0) {
        var roomIds = this.rooms.map(function(rm) { return rm.id; });
        var pr = await _sb.from("room_participants").select("room_id").in("room_id", roomIds);
        var countMap = {};
        (pr.data || []).forEach(function(p) { countMap[p.room_id] = (countMap[p.room_id] || 0) + 1; });
        this.rooms = this.rooms.map(function(rm) { rm.participants_count = countMap[rm.id] || 0; return rm; });

        // Busca info do host
        var hostIds = [...new Set(this.rooms.map(function(rm) { return rm.host_id; }))];
        var hr = await _sb.from("profiles").select("id, name, avatar").in("id", hostIds);
        var hostMap = {};
        (hr.data || []).forEach(function(h) { hostMap[h.id] = h; });
        this.rooms = this.rooms.map(function(rm) { rm.host = hostMap[rm.host_id] || null; return rm; });
      }

      this.renderRoomsList();
    } catch (e) {
      console.error("[ROOMS] Erro:", e);
      container.innerHTML = '<div style="text-align:center;padding:40px;color:rgba(244,237,224,0.2);">Erro ao carregar salas</div>';
    }
  },

  renderRoomsList() {
    var container = document.getElementById("rooms-list");
    if (!container) return;

    var userId = localStorage.getItem("brgeek_user_id");
    var filtered = this.rooms;

    if (this.filter === "reading") filtered = this.rooms.filter(function(r) { return r.type === "reading"; });
    else if (this.filter === "watching") filtered = this.rooms.filter(function(r) { return r.type === "watching"; });
    else if (this.filter === "mine") filtered = this.rooms.filter(function(r) { return r.host_id === userId; });

    if (filtered.length === 0) {
      container.innerHTML = '<div style="text-align:center;padding:60px 20px;">' +
        '<div style="width:70px;height:70px;border-radius:20px;background:rgba(232,121,249,0.06);display:flex;align-items:center;justify-content:center;margin:0 auto 16px;"><i class="ph ph-users-three" style="font-size:36px;color:rgba(232,121,249,0.15);"></i></div>' +
        '<div style="font-size:18px;font-weight:800;color:rgba(244,237,224,0.25);margin-bottom:6px;">Nenhuma sala aberta</div>' +
        '<div style="font-size:13px;color:rgba(244,237,224,0.12);margin-bottom:20px;">Crie uma sala e chame a galera pra ler ou assistir junto!</div>' +
        '<button onclick="RoomsPage.showCreateForm()" style="padding:12px 24px;border-radius:12px;background:#E879F9;color:#fff;font-size:14px;font-weight:800;border:none;cursor:pointer;box-shadow:0 4px 20px rgba(232,121,249,0.25);"><i class="ph ph-plus-circle"></i> Criar sala</button></div>';
      return;
    }

    container.innerHTML = filtered.map(function(room, i) {
      var isReading = room.type === "reading";
      var color = isReading ? "#3B82F6" : "#E879F9";
      var icon = isReading ? "book-open" : "television";
      var typeLabel = isReading ? "Leitura" : "Assistir";
      var host = room.host;
      var isHost = room.host_id === userId;
      var participants = room.participants_count || 0;
      var maxP = room.max_participants || 20;
      var timeAgo = typeof Utils !== "undefined" ? Utils.timeAgo(room.created_at) : "";

      return '<div style="display:flex;align-items:center;gap:14px;padding:16px 18px;border-radius:14px;background:rgba(244,237,224,0.02);border:1px solid rgba(244,237,224,0.05);transition:all 0.2s;animation:fadeUp 0.4s ease ' + (i * 0.04) + 's both;cursor:pointer;" onclick="RoomsPage.joinRoom(\'' + room.id + '\')" onmouseover="this.style.borderColor=\'' + color + '25\';this.style.background=\'rgba(244,237,224,0.03)\'" onmouseout="this.style.borderColor=\'rgba(244,237,224,0.05)\';this.style.background=\'rgba(244,237,224,0.02)\'">' +
        // Ícone tipo
        '<div style="width:50px;height:50px;border-radius:14px;background:' + color + '10;display:flex;align-items:center;justify-content:center;flex-shrink:0;"><i class="ph ph-' + icon + '" style="font-size:24px;color:' + color + ';"></i></div>' +
        // Info
        '<div style="flex:1;min-width:0;">' +
          '<div style="display:flex;align-items:center;gap:8px;margin-bottom:3px;">' +
            '<span style="font-size:10px;font-weight:800;color:' + color + ';padding:2px 8px;border-radius:5px;background:' + color + '10;">' + typeLabel + '</span>' +
            (isHost ? '<span style="font-size:9px;font-weight:800;color:#FFB84D;padding:2px 6px;border-radius:4px;background:rgba(255,184,77,0.1);">HOST</span>' : '') +
            '<span style="font-size:9px;color:rgba(244,237,224,0.15);">· ' + timeAgo + '</span>' +
          '</div>' +
          '<div style="font-size:15px;font-weight:800;color:#F4EDE0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + (room.name || "Sala") + '</div>' +
          (room.work_title ? '<div style="font-size:11px;color:rgba(244,237,224,0.25);margin-top:2px;display:flex;align-items:center;gap:4px;"><i class="ph ph-book-open" style="font-size:12px;"></i> ' + room.work_title + '</div>' : '') +
          (room.description ? '<div style="font-size:10px;color:rgba(244,237,224,0.15);margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + room.description + '</div>' : '') +
        '</div>' +
        // Participantes + Host
        '<div style="text-align:right;flex-shrink:0;">' +
          '<div style="display:flex;align-items:center;gap:4px;justify-content:flex-end;margin-bottom:4px;"><i class="ph ph-users" style="font-size:14px;color:' + color + ';"></i><span style="font-size:13px;font-weight:800;color:#F4EDE0;">' + participants + '</span><span style="font-size:10px;color:rgba(244,237,224,0.15);">/' + maxP + '</span></div>' +
          (host ? '<div style="display:flex;align-items:center;gap:4px;justify-content:flex-end;"><div style="width:18px;height:18px;border-radius:50%;overflow:hidden;"><img src="' + (host.avatar || 'https://api.dicebear.com/9.x/adventurer/svg?seed=' + host.id) + '" style="width:100%;height:100%;object-fit:cover;"></div><span style="font-size:10px;color:rgba(244,237,224,0.2);">' + (host.name || "Host") + '</span></div>' : '') +
        '</div>' +
        // Seta
        '<i class="ph ph-caret-right" style="font-size:18px;color:rgba(244,237,224,0.1);flex-shrink:0;"></i>' +
      '</div>';
    }).join("");
  },

  setFilter(filter) {
    this.filter = filter;
    document.querySelectorAll(".rm-flt").forEach(function(btn) {
      var isActive = btn.dataset.filter === filter;
      btn.style.borderColor = isActive ? "rgba(232,121,249,0.3)" : "rgba(244,237,224,0.06)";
      btn.style.background = isActive ? "rgba(232,121,249,0.08)" : "transparent";
      btn.style.color = isActive ? "#E879F9" : "rgba(244,237,224,0.3)";
    });
    this.renderRoomsList();
  },

  // ═══════════════════════════════════════
  //  CRIAR SALA
  // ═══════════════════════════════════════

  showCreateForm() {
    var form = document.getElementById("create-room-form");
    if (!form) return;

    if (form.style.display === "block") { form.style.display = "none"; return; }
    form.style.display = "block";

    form.innerHTML = `
      <div style="background: rgba(232,121,249,0.03); border: 1px solid rgba(232,121,249,0.1); border-radius: 16px; padding: 20px;">
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px;">
          <div style="font-size: 16px; font-weight: 800; color: #E879F9; display: flex; align-items: center; gap: 8px;">
            <i class="ph ph-plus-circle" style="font-size: 20px;"></i> Nova Sala
          </div>
          <button onclick="document.getElementById('create-room-form').style.display='none'" style="width:32px;height:32px;border-radius:8px;border:1px solid rgba(244,237,224,0.06);background:transparent;color:rgba(244,237,224,0.3);cursor:pointer;display:flex;align-items:center;justify-content:center;"><i class="ph ph-x"></i></button>
        </div>

        <!-- Tipo -->
        <div style="margin-bottom: 14px;">
          <div style="font-size: 11px; font-weight: 700; color: rgba(244,237,224,0.3); letter-spacing: 1px; margin-bottom: 8px;">TIPO DA SALA</div>
          <div style="display: flex; gap: 8px;">
            <button onclick="RoomsPage.setRoomType('reading')" id="rt-reading" style="flex:1;padding:12px;border-radius:12px;border:2px solid rgba(59,130,246,0.4);background:rgba(59,130,246,0.08);color:#3B82F6;font-size:13px;font-weight:800;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px;transition:all 0.2s;">
              <i class="ph ph-book-open" style="font-size:20px;"></i> Leitura
            </button>
            <button onclick="RoomsPage.setRoomType('watching')" id="rt-watching" style="flex:1;padding:12px;border-radius:12px;border:2px solid rgba(244,237,224,0.08);background:rgba(244,237,224,0.02);color:rgba(244,237,224,0.3);font-size:13px;font-weight:800;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px;transition:all 0.2s;">
              <i class="ph ph-television" style="font-size:20px;"></i> Assistir
            </button>
          </div>
        </div>

        <!-- Nome -->
        <div style="margin-bottom: 14px;">
          <div style="font-size: 11px; font-weight: 700; color: rgba(244,237,224,0.3); letter-spacing: 1px; margin-bottom: 6px;">NOME DA SALA *</div>
          <input id="room-name" placeholder="Ex: Leitura coletiva de One Piece" style="width:100%;height:48px;padding:0 14px;background:rgba(244,237,224,0.04);border:1.5px solid rgba(244,237,224,0.08);border-radius:12px;color:#F4EDE0;font-size:14px;outline:none;box-sizing:border-box;" onfocus="this.style.borderColor='rgba(232,121,249,0.3)'" onblur="this.style.borderColor='rgba(244,237,224,0.08)'">
        </div>

        <!-- Descrição -->
        <div style="margin-bottom: 14px;">
          <div style="font-size: 11px; font-weight: 700; color: rgba(244,237,224,0.3); letter-spacing: 1px; margin-bottom: 6px;">DESCRIÇÃO (opcional)</div>
          <input id="room-desc" placeholder="Sobre o que é essa sala?" style="width:100%;height:48px;padding:0 14px;background:rgba(244,237,224,0.04);border:1.5px solid rgba(244,237,224,0.08);border-radius:12px;color:#F4EDE0;font-size:14px;outline:none;box-sizing:border-box;" onfocus="this.style.borderColor='rgba(232,121,249,0.3)'" onblur="this.style.borderColor='rgba(244,237,224,0.08)'">
        </div>

        <!-- Obra -->
        <div style="margin-bottom: 14px;">
          <div style="font-size: 11px; font-weight: 700; color: rgba(244,237,224,0.3); letter-spacing: 1px; margin-bottom: 6px;">OBRA (opcional)</div>
          <input id="room-work-search" placeholder="Buscar obra pelo nome..." oninput="RoomsPage.searchWork(this.value)" style="width:100%;height:48px;padding:0 14px;background:rgba(244,237,224,0.04);border:1.5px solid rgba(244,237,224,0.08);border-radius:12px;color:#F4EDE0;font-size:14px;outline:none;box-sizing:border-box;" onfocus="this.style.borderColor='rgba(232,121,249,0.3)'" onblur="this.style.borderColor='rgba(244,237,224,0.08)'">
          <div id="room-work-results" style="margin-top: 6px;"></div>
          <div id="room-work-selected" style="margin-top: 6px; display: none;"></div>
        </div>

        <!-- Max participantes -->
        <div style="margin-bottom: 18px;">
          <div style="font-size: 11px; font-weight: 700; color: rgba(244,237,224,0.3); letter-spacing: 1px; margin-bottom: 6px;">MÁXIMO DE PARTICIPANTES</div>
          <select id="room-max" style="width:100%;height:48px;padding:0 14px;background:rgba(244,237,224,0.04);border:1.5px solid rgba(244,237,224,0.08);border-radius:12px;color:#F4EDE0;font-size:14px;outline:none;">
            <option value="5">5 pessoas</option>
            <option value="10">10 pessoas</option>
            <option value="20" selected>20 pessoas</option>
            <option value="50">50 pessoas</option>
            <option value="100">100 pessoas</option>
          </select>
        </div>

        <button onclick="RoomsPage.createRoom()" id="create-room-btn" style="
          width: 100%; height: 50px; border-radius: 12px; border: none;
          background: linear-gradient(135deg, #E879F9, #C026D3); color: #fff;
          font-size: 15px; font-weight: 800; cursor: pointer;
          display: flex; align-items: center; justify-content: center; gap: 8px;
          box-shadow: 0 4px 20px rgba(232,121,249,0.25); transition: all 0.2s;
        " onmouseover="this.style.transform='translateY(-2px)'" onmouseout="this.style.transform=''">
          <i class="ph ph-rocket-launch" style="font-size: 20px;"></i> Criar Sala
        </button>
      </div>
    `;
  },

  _roomType: "reading",
  _selectedWork: null,

  setRoomType(type) {
    this._roomType = type;
    var readBtn = document.getElementById("rt-reading");
    var watchBtn = document.getElementById("rt-watching");

    if (type === "reading") {
      if (readBtn) { readBtn.style.borderColor = "rgba(59,130,246,0.4)"; readBtn.style.background = "rgba(59,130,246,0.08)"; readBtn.style.color = "#3B82F6"; }
      if (watchBtn) { watchBtn.style.borderColor = "rgba(244,237,224,0.08)"; watchBtn.style.background = "rgba(244,237,224,0.02)"; watchBtn.style.color = "rgba(244,237,224,0.3)"; }
    } else {
      if (watchBtn) { watchBtn.style.borderColor = "rgba(232,121,249,0.4)"; watchBtn.style.background = "rgba(232,121,249,0.08)"; watchBtn.style.color = "#E879F9"; }
      if (readBtn) { readBtn.style.borderColor = "rgba(244,237,224,0.08)"; readBtn.style.background = "rgba(244,237,224,0.02)"; readBtn.style.color = "rgba(244,237,224,0.3)"; }
    }
  },

  async searchWork(query) {
    var container = document.getElementById("room-work-results");
    if (!container) return;
    if (!query || query.length < 2) { container.innerHTML = ""; return; }

    try {
      var r = await _sb.from("works").select("id, title, cover, content_type").ilike("title", "%" + query + "%").limit(5);
      var works = r.data || [];

      if (works.length === 0) { container.innerHTML = '<div style="padding:8px;font-size:11px;color:rgba(244,237,224,0.15);">Nenhuma obra encontrada</div>'; return; }

      container.innerHTML = works.map(function(w) {
        return '<div onclick="RoomsPage.selectWork(\'' + w.id + '\',\'' + (w.title || '').replace(/'/g, "\\'") + '\',\'' + (w.cover || '') + '\',\'' + (w.content_type || 'manga') + '\')" style="display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:8px;cursor:pointer;transition:all 0.15s;" onmouseover="this.style.background=\'rgba(244,237,224,0.04)\'" onmouseout="this.style.background=\'transparent\'">' +
          '<img src="' + (w.cover || 'https://api.dicebear.com/9.x/shapes/svg?seed=' + w.id) + '" style="width:32px;height:44px;border-radius:6px;object-fit:cover;">' +
          '<div><div style="font-size:12px;font-weight:700;color:#F4EDE0;">' + (w.title || "") + '</div><div style="font-size:10px;color:rgba(244,237,224,0.2);">' + (w.content_type || "manga") + '</div></div></div>';
      }).join("");
    } catch (e) {}
  },

  selectWork(workId, title, cover, contentType) {
    this._selectedWork = { id: workId, title: title, cover: cover, content_type: contentType };
    var results = document.getElementById("room-work-results");
    var selected = document.getElementById("room-work-selected");
    var input = document.getElementById("room-work-search");

    if (results) results.innerHTML = "";
    if (input) input.value = "";

    if (selected) {
      selected.style.display = "block";
      selected.innerHTML = '<div style="display:flex;align-items:center;gap:10px;padding:10px;border-radius:10px;background:rgba(232,121,249,0.06);border:1px solid rgba(232,121,249,0.15);">' +
        '<img src="' + (cover || 'https://api.dicebear.com/9.x/shapes/svg?seed=' + workId) + '" style="width:32px;height:44px;border-radius:6px;object-fit:cover;">' +
        '<div style="flex:1;"><div style="font-size:12px;font-weight:700;color:#F4EDE0;">' + title + '</div><div style="font-size:10px;color:rgba(244,237,224,0.2);">' + contentType + '</div></div>' +
        '<button onclick="RoomsPage.clearWork()" style="width:28px;height:28px;border-radius:6px;border:1px solid rgba(255,82,82,0.2);background:rgba(255,82,82,0.08);color:#FF5252;cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:12px;"><i class="ph ph-x"></i></button></div>';
    }
  },

  clearWork() {
    this._selectedWork = null;
    var selected = document.getElementById("room-work-selected");
    if (selected) { selected.style.display = "none"; selected.innerHTML = ""; }
  },

  async createRoom() {
    var userId = localStorage.getItem("brgeek_user_id");
    if (!userId) { App.toast("warning", "Faça login", ""); return; }

    var name = (document.getElementById("room-name") || {}).value?.trim();
    var desc = (document.getElementById("room-desc") || {}).value?.trim();
    var max = parseInt((document.getElementById("room-max") || {}).value) || 20;

    if (!name) { App.toast("error", "Sem nome", "Dê um nome pra sala"); return; }

    var btn = document.getElementById("create-room-btn");
    if (btn) { btn.disabled = true; btn.innerHTML = '<div style="width:20px;height:20px;border:2.5px solid rgba(255,255,255,0.3);border-top-color:#fff;border-radius:50%;animation:spin 0.8s linear infinite;"></div>'; }

    try {
      var roomId = "room-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6);
      var profile = await Api.getProfile(userId);

      var room = {
        id: roomId,
        name: name,
        description: desc || "",
        host_id: userId,
        work_id: this._selectedWork ? this._selectedWork.id : null,
        work_title: this._selectedWork ? this._selectedWork.title : "",
        work_cover: this._selectedWork ? this._selectedWork.cover : "",
        type: this._roomType,
        content_type: this._selectedWork ? this._selectedWork.content_type : "manga",
        max_participants: max,
        is_public: true,
        is_active: true,
        current_page: 1,
        current_timestamp: 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      var result = await _sb.from("reading_rooms").insert(room);
      if (result.error) { App.toast("error", "Erro", result.error.message); if (btn) { btn.disabled = false; btn.innerHTML = '<i class="ph ph-rocket-launch" style="font-size:20px;"></i> Criar Sala'; } return; }

      // Adiciona host como participante
      await _sb.from("room_participants").insert({
        id: this.uid(),
        room_id: roomId,
        user_id: userId,
        user_name: profile ? profile.name : "Host",
        user_avatar: profile ? profile.avatar : "",
        is_host: true,
        is_ready: true,
        joined_at: new Date().toISOString(),
      });

      // Mensagem de sistema
      await _sb.from("room_messages").insert({
        id: this.uid(),
        room_id: roomId,
        user_id: userId,
        user_name: "Sistema",
        content: (profile ? profile.name : "Alguém") + " criou a sala 🎉",
        type: "system",
        created_at: new Date().toISOString(),
      });

      App.toast("success", "Sala criada! 🎉", name);
      window.location.hash = "#/room/" + roomId;

    } catch (e) {
      console.error("[ROOMS] Erro criar:", e);
      App.toast("error", "Deu ruim", "Tenta de novo");
      if (btn) { btn.disabled = false; btn.innerHTML = '<i class="ph ph-rocket-launch" style="font-size:20px;"></i> Criar Sala'; }
    }
  },

  // ═══════════════════════════════════════
  //  ENTRAR NA SALA
  // ═══════════════════════════════════════

  async joinRoom(roomId) {
    var userId = localStorage.getItem("brgeek_user_id");
    if (!userId) { App.toast("warning", "Faça login", "Para entrar na sala"); return; }
    window.location.hash = "#/room/" + roomId;
  },
};

console.log("[ROOMS] Página de Salas carregada!");