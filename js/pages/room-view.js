// ═══════════════════════════════════════════
//  BR-GEEK — ROOM VIEW (dentro da sala)
// ═══════════════════════════════════════════

const RoomViewPage = {
  room: null,
  participants: [],
  messages: [],
  roomId: null,
  realtimeChannel: null,
  messagesChannel: null,
  participantsChannel: null,
  userId: null,
  userProfile: null,
  isHost: false,

  uid: function() {
    return "id-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8);
  },

  render(roomId) {
    return `
      <div style="max-width: 1000px; margin: 0 auto;">

        <!-- HEADER -->
        <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 16px;">
          <button onclick="RoomViewPage.leaveRoom()" style="width:40px;height:40px;border-radius:12px;border:1px solid rgba(244,237,224,0.08);background:transparent;color:rgba(244,237,224,0.4);cursor:pointer;display:flex;align-items:center;justify-content:center;transition:all 0.2s;" onmouseover="this.style.color='#F4EDE0'" onmouseout="this.style.color='rgba(244,237,224,0.4)'"><i class="ph ph-arrow-left" style="font-size:20px;"></i></button>
          <div style="flex:1;" id="room-header">
            <div style="font-size:18px;font-weight:900;color:#F4EDE0;">Carregando sala...</div>
          </div>
          <div id="room-actions" style="display:flex;gap:6px;"></div>
        </div>

        <!-- LAYOUT: CONTEÚDO + CHAT -->
        <div style="display: grid; grid-template-columns: 1fr 340px; gap: 16px; min-height: 500px;" id="room-layout">

          <!-- CONTEÚDO PRINCIPAL -->
          <div id="room-content" style="background: rgba(244,237,224,0.02); border: 1px solid rgba(244,237,224,0.05); border-radius: 16px; overflow: hidden;">
            <div id="room-content-inner" style="padding: 40px; text-align: center;">
              <div style="width:24px;height:24px;border:2.5px solid rgba(244,237,224,0.1);border-top-color:#E879F9;border-radius:50%;margin:0 auto 12px;animation:spin 0.8s linear infinite;"></div>
            </div>
          </div>

          <!-- SIDEBAR: PARTICIPANTES + CHAT -->
          <div style="display: flex; flex-direction: column; gap: 12px;">

            <!-- PARTICIPANTES -->
            <div style="background: rgba(244,237,224,0.02); border: 1px solid rgba(244,237,224,0.05); border-radius: 14px; padding: 14px;">
              <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px;">
                <div style="font-size: 13px; font-weight: 800; color: #F4EDE0; display: flex; align-items: center; gap: 6px;">
                  <i class="ph ph-users" style="color: #E879F9;"></i> Participantes
                </div>
                <span id="room-participants-count" style="font-size: 11px; color: rgba(244,237,224,0.25);">0</span>
              </div>
              <div id="room-participants-list" style="display: flex; flex-direction: column; gap: 4px; max-height: 120px; overflow-y: auto;"></div>
            </div>

            <!-- CHAT -->
            <div style="background: rgba(244,237,224,0.02); border: 1px solid rgba(244,237,224,0.05); border-radius: 14px; flex: 1; display: flex; flex-direction: column; overflow: hidden;">
              <div style="padding: 12px 14px; border-bottom: 1px solid rgba(244,237,224,0.04); font-size: 13px; font-weight: 800; color: #F4EDE0; display: flex; align-items: center; gap: 6px;">
                <i class="ph ph-chat-circle" style="color: #E879F9;"></i> Chat da Sala
              </div>

              <!-- Mensagens -->
              <div id="room-chat-messages" style="flex: 1; overflow-y: auto; padding: 10px 12px; min-height: 200px; max-height: 300px; display: flex; flex-direction: column; gap: 6px;">
              </div>

              <!-- Input -->
              <div style="padding: 10px 12px; border-top: 1px solid rgba(244,237,224,0.04);">
                <div style="display: flex; gap: 6px;">
                  <input id="room-chat-input" placeholder="Mensagem..." onkeydown="if(event.key==='Enter')RoomViewPage.sendMessage()" style="flex:1;height:40px;padding:0 12px;background:rgba(244,237,224,0.04);border:1px solid rgba(244,237,224,0.06);border-radius:10px;color:#F4EDE0;font-size:13px;outline:none;" onfocus="this.style.borderColor='rgba(232,121,249,0.3)'" onblur="this.style.borderColor='rgba(244,237,224,0.06)'">
                  <button onclick="RoomViewPage.sendMessage()" style="width:40px;height:40px;border-radius:10px;border:none;background:#E879F9;color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:all 0.2s;" onmouseover="this.style.background='#C026D3'" onmouseout="this.style.background='#E879F9'"><i class="ph ph-paper-plane-tilt" style="font-size:16px;"></i></button>
                </div>
                <!-- Reações rápidas -->
                <div style="display: flex; gap: 4px; margin-top: 6px;">
                  ${["❤️", "😂", "😮", "🔥", "👏", "😭"].map(function(e) {
                    return '<button onclick="RoomViewPage.sendReaction(\'' + e + '\')" style="width:30px;height:28px;border-radius:6px;border:1px solid rgba(244,237,224,0.04);background:transparent;cursor:pointer;font-size:14px;display:flex;align-items:center;justify-content:center;transition:all 0.15s;" onmouseover="this.style.background=\'rgba(244,237,224,0.04)\';this.style.transform=\'scale(1.2)\'" onmouseout="this.style.background=\'transparent\';this.style.transform=\'scale(1)\'">' + e + '</button>';
                  }).join("")}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div style="height: 40px;"></div>
      </div>
    `;
  },

  // ═══════════════════════════════════════
  //  INIT
  // ═══════════════════════════════════════

  async init(roomId) {
    this.roomId = roomId;
    this.userId = localStorage.getItem("brgeek_user_id");
    if (!this.userId) { window.location.hash = "#/login"; return; }

    this.userProfile = await Api.getProfile(this.userId);
    await this.loadRoom();
    await this.joinAsParticipant();
    await this.loadParticipants();
    await this.loadMessages();
    this.setupRealtime();
  },

  destroy() {
    if (this.realtimeChannel) { _sb.removeChannel(this.realtimeChannel); this.realtimeChannel = null; }
    if (this.messagesChannel) { _sb.removeChannel(this.messagesChannel); this.messagesChannel = null; }
    if (this.participantsChannel) { _sb.removeChannel(this.participantsChannel); this.participantsChannel = null; }
  },

  // ═══════════════════════════════════════
  //  CARREGA SALA
  // ═══════════════════════════════════════

  async loadRoom() {
    try {
      var r = await _sb.from("reading_rooms").select("*").eq("id", this.roomId).maybeSingle();
      if (!r.data || !r.data.is_active) {
        App.toast("error", "Sala fechada", "Essa sala não existe mais");
        window.location.hash = "#/rooms";
        return;
      }

      this.room = r.data;
      this.isHost = this.room.host_id === this.userId;
      this.renderRoomHeader();
      this.renderRoomContent();
    } catch (e) {
      console.error("[ROOM] Erro load:", e);
    }
  },

  renderRoomHeader() {
    var header = document.getElementById("room-header");
    var actions = document.getElementById("room-actions");
    if (!header) return;

    var isReading = this.room.type === "reading";
    var color = isReading ? "#3B82F6" : "#E879F9";
    var icon = isReading ? "book-open" : "television";

    header.innerHTML = '<div style="display:flex;align-items:center;gap:8px;">' +
      '<span style="font-size:10px;font-weight:800;color:' + color + ';padding:2px 8px;border-radius:5px;background:' + color + '10;">' + (isReading ? "Leitura" : "Assistir") + '</span>' +
      (this.isHost ? '<span style="font-size:9px;font-weight:800;color:#FFB84D;padding:2px 6px;border-radius:4px;background:rgba(255,184,77,0.1);">HOST</span>' : '') +
      '</div>' +
      '<div style="font-size:18px;font-weight:900;color:#F4EDE0;margin-top:4px;">' + (this.room.name || "Sala") + '</div>' +
      (this.room.work_title ? '<div style="font-size:12px;color:rgba(244,237,224,0.25);display:flex;align-items:center;gap:4px;"><i class="ph ph-' + icon + '" style="font-size:14px;"></i> ' + this.room.work_title + '</div>' : '');

    if (actions) {
      var actionsHTML = '';
      if (this.isHost) {
        actionsHTML += '<button onclick="RoomViewPage.closeRoom()" style="padding:8px 16px;border-radius:10px;border:1px solid rgba(255,82,82,0.2);background:transparent;color:rgba(255,82,82,0.6);font-size:12px;font-weight:700;cursor:pointer;display:flex;align-items:center;gap:6px;transition:all 0.2s;" onmouseover="this.style.background=\'rgba(255,82,82,0.08)\';this.style.color=\'#FF5252\'" onmouseout="this.style.background=\'transparent\';this.style.color=\'rgba(255,82,82,0.6)\'"><i class="ph ph-x-circle"></i> Fechar sala</button>';
      }
      actions.innerHTML = actionsHTML;
    }
  },

  renderRoomContent() {
    var container = document.getElementById("room-content-inner");
    if (!container) return;

    var isReading = this.room.type === "reading";
    var color = isReading ? "#3B82F6" : "#E879F9";

    if (this.room.work_id) {
      // Mostra info da obra + botão pra abrir
      container.innerHTML = '<div style="padding:30px;">' +
        (this.room.work_cover ? '<img src="' + this.room.work_cover + '" style="width:140px;height:200px;border-radius:14px;object-fit:cover;box-shadow:0 10px 30px rgba(0,0,0,0.3);margin-bottom:16px;">' : '') +
        '<div style="font-size:20px;font-weight:900;color:#F4EDE0;margin-bottom:6px;">' + (this.room.work_title || "Obra") + '</div>' +
        '<div style="font-size:13px;color:rgba(244,237,224,0.25);margin-bottom:20px;">' + (isReading ? "Sala de leitura" : "Sala de assistir") + ' sincronizada</div>' +
        '<a href="#/work/' + this.room.work_id + '" style="display:inline-flex;align-items:center;gap:8px;padding:14px 28px;border-radius:12px;background:' + color + ';color:#fff;font-size:15px;font-weight:800;text-decoration:none;box-shadow:0 4px 20px ' + color + '30;transition:all 0.2s;"><i class="ph ph-' + (isReading ? 'book-open' : 'play') + '" style="font-size:20px;"></i> ' + (isReading ? "Abrir Obra" : "Assistir") + '</a>' +
        '<div style="margin-top:16px;padding:14px;border-radius:12px;background:rgba(244,237,224,0.02);border:1px solid rgba(244,237,224,0.04);">' +
          '<div style="font-size:12px;color:rgba(244,237,224,0.2);display:flex;align-items:center;gap:6px;justify-content:center;"><i class="ph ph-info" style="font-size:14px;"></i> Em breve: sincronização automática de página/timestamp</div>' +
        '</div></div>';
    } else {
      container.innerHTML = '<div style="padding:40px;text-align:center;">' +
        '<div style="width:60px;height:60px;border-radius:16px;background:' + color + '10;display:flex;align-items:center;justify-content:center;margin:0 auto 14px;"><i class="ph ph-' + (isReading ? 'book-open' : 'television') + '" style="font-size:30px;color:' + color + ';"></i></div>' +
        '<div style="font-size:16px;font-weight:800;color:rgba(244,237,224,0.3);margin-bottom:6px;">' + (this.room.name || "Sala") + '</div>' +
        '<div style="font-size:13px;color:rgba(244,237,224,0.12);margin-bottom:20px;">' + (this.room.description || "Nenhuma obra vinculada") + '</div>' +
        '<div style="padding:14px;border-radius:12px;background:rgba(244,237,224,0.02);border:1px solid rgba(244,237,224,0.04);display:inline-block;">' +
          '<div style="font-size:12px;color:rgba(244,237,224,0.2);display:flex;align-items:center;gap:6px;"><i class="ph ph-chats-circle" style="font-size:14px;"></i> Use o chat pra conversar com a galera!</div>' +
        '</div></div>';
    }
  },

  // ═══════════════════════════════════════
  //  PARTICIPANTES
  // ═══════════════════════════════════════

  async joinAsParticipant() {
    try {
      // Verifica se já está na sala
      var existing = await _sb.from("room_participants").select("id").eq("room_id", this.roomId).eq("user_id", this.userId).maybeSingle();

      if (!existing.data) {
        var profile = this.userProfile;
        await _sb.from("room_participants").insert({
          id: this.uid(),
          room_id: this.roomId,
          user_id: this.userId,
          user_name: profile ? profile.name : "Usuário",
          user_avatar: profile ? profile.avatar : "",
          is_host: this.isHost,
          is_ready: true,
          joined_at: new Date().toISOString(),
        });

        // Mensagem de sistema
        await _sb.from("room_messages").insert({
          id: this.uid(),
          room_id: this.roomId,
          user_id: this.userId,
          user_name: "Sistema",
          content: (profile ? profile.name : "Alguém") + " entrou na sala 👋",
          type: "system",
          created_at: new Date().toISOString(),
        });
      }
    } catch (e) { console.error("[ROOM] Erro join:", e); }
  },

  async loadParticipants() {
    try {
      var r = await _sb.from("room_participants").select("*").eq("room_id", this.roomId).order("joined_at", { ascending: true });
      this.participants = r.data || [];
      this.renderParticipants();
    } catch (e) { console.error("[ROOM] Erro load participants:", e); }
  },

  renderParticipants() {
    var container = document.getElementById("room-participants-list");
    var countEl = document.getElementById("room-participants-count");
    if (!container) return;
    if (countEl) countEl.textContent = this.participants.length;

    container.innerHTML = this.participants.map(function(p) {
      var isHost = p.is_host;
      return '<div style="display:flex;align-items:center;gap:8px;padding:4px 6px;border-radius:8px;transition:background 0.15s;" onmouseover="this.style.background=\'rgba(244,237,224,0.02)\'" onmouseout="this.style.background=\'transparent\'">' +
        '<div style="width:28px;height:28px;border-radius:8px;overflow:hidden;flex-shrink:0;"><img src="' + (p.user_avatar || 'https://api.dicebear.com/9.x/adventurer/svg?seed=' + p.user_id) + '" style="width:100%;height:100%;object-fit:cover;"></div>' +
        '<div style="flex:1;min-width:0;"><div style="font-size:12px;font-weight:700;color:#F4EDE0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + (p.user_name || "Usuário") + '</div></div>' +
        (isHost ? '<span style="font-size:8px;font-weight:800;color:#FFB84D;padding:1px 5px;border-radius:3px;background:rgba(255,184,77,0.1);">HOST</span>' : '') +
        '<div style="width:6px;height:6px;border-radius:50%;background:#2ECC71;flex-shrink:0;"></div></div>';
    }).join("");
  },

  // ═══════════════════════════════════════
  //  CHAT
  // ═══════════════════════════════════════

  async loadMessages() {
    try {
      var r = await _sb.from("room_messages").select("*").eq("room_id", this.roomId).order("created_at", { ascending: true }).limit(100);
      this.messages = r.data || [];
      this.renderMessages();
    } catch (e) { console.error("[ROOM] Erro load messages:", e); }
  },

  renderMessages() {
    var container = document.getElementById("room-chat-messages");
    if (!container) return;

    if (this.messages.length === 0) {
      container.innerHTML = '<div style="text-align:center;padding:20px;"><div style="font-size:12px;color:rgba(244,237,224,0.15);">Nenhuma mensagem ainda</div></div>';
      return;
    }

    var userId = this.userId;
    container.innerHTML = this.messages.map(function(m) {
      if (m.type === "system") {
        return '<div style="text-align:center;padding:4px 8px;"><span style="font-size:10px;color:rgba(244,237,224,0.12);background:rgba(244,237,224,0.02);padding:3px 10px;border-radius:6px;">' + (m.content || "") + '</span></div>';
      }

      var isMe = m.user_id === userId;
      var time = typeof Utils !== "undefined" ? Utils.timeAgo(m.created_at) : "";

      return '<div style="display:flex;gap:8px;' + (isMe ? 'flex-direction:row-reverse;' : '') + '">' +
        '<div style="width:26px;height:26px;border-radius:8px;overflow:hidden;flex-shrink:0;"><img src="' + (m.user_avatar || 'https://api.dicebear.com/9.x/adventurer/svg?seed=' + m.user_id) + '" style="width:100%;height:100%;object-fit:cover;"></div>' +
        '<div style="max-width:80%;">' +
          '<div style="font-size:9px;color:rgba(244,237,224,0.2);margin-bottom:2px;' + (isMe ? 'text-align:right;' : '') + '">' + (isMe ? "Você" : (m.user_name || "")) + ' · ' + time + '</div>' +
          '<div style="padding:8px 12px;border-radius:10px;font-size:12px;line-height:1.4;word-break:break-word;' + (isMe ? 'background:rgba(232,121,249,0.1);color:#F4EDE0;' : 'background:rgba(244,237,224,0.04);color:rgba(244,237,224,0.6);') + '">' + (m.content || "") + '</div>' +
        '</div></div>';
    }).join("");

    // Scroll pro final
    container.scrollTop = container.scrollHeight;
  },

  async sendMessage() {
    var input = document.getElementById("room-chat-input");
    var text = input ? input.value.trim() : "";
    if (!text) return;

    var profile = this.userProfile;

    try {
      await _sb.from("room_messages").insert({
        id: this.uid(),
        room_id: this.roomId,
        user_id: this.userId,
        user_name: profile ? profile.name : "Usuário",
        user_avatar: profile ? profile.avatar : "",
        content: text,
        type: "message",
        created_at: new Date().toISOString(),
      });

      if (input) input.value = "";
    } catch (e) { console.error("[ROOM] Erro send:", e); }
  },

  async sendReaction(emoji) {
    var profile = this.userProfile;
    try {
      await _sb.from("room_messages").insert({
        id: this.uid(),
        room_id: this.roomId,
        user_id: this.userId,
        user_name: profile ? profile.name : "Usuário",
        user_avatar: profile ? profile.avatar : "",
        content: emoji,
        type: "reaction",
        created_at: new Date().toISOString(),
      });
    } catch (e) {}
  },

  // ═══════════════════════════════════════
  //  REALTIME
  // ═══════════════════════════════════════

  setupRealtime() {
    var self = this;

    // Escuta novas mensagens
    this.messagesChannel = _sb.channel("room-messages-" + this.roomId)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "room_messages", filter: "room_id=eq." + this.roomId }, function(payload) {
        self.messages.push(payload.new);
        self.renderMessages();
      })
      .subscribe();

    // Escuta novos participantes
    this.participantsChannel = _sb.channel("room-participants-" + this.roomId)
      .on("postgres_changes", { event: "*", schema: "public", table: "room_participants", filter: "room_id=eq." + this.roomId }, function() {
        self.loadParticipants();
      })
      .subscribe();

    // Escuta mudanças na sala
    this.realtimeChannel = _sb.channel("room-updates-" + this.roomId)
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "reading_rooms", filter: "id=eq." + this.roomId }, function(payload) {
        self.room = payload.new;
        self.renderRoomContent();
      })
      .subscribe();

    console.log("[ROOM] Realtime configurado!");
  },

  // ═══════════════════════════════════════
  //  SAIR DA SALA
  // ═══════════════════════════════════════

  async leaveRoom() {
    try {
      // Remove participante
      await _sb.from("room_participants").delete().eq("room_id", this.roomId).eq("user_id", this.userId);

      // Mensagem de sistema
      var profile = this.userProfile;
      await _sb.from("room_messages").insert({
        id: this.uid(),
        room_id: this.roomId,
        user_id: this.userId,
        user_name: "Sistema",
        content: (profile ? profile.name : "Alguém") + " saiu da sala",
        type: "system",
        created_at: new Date().toISOString(),
      });
    } catch (e) {}

    this.destroy();
    window.location.hash = "#/rooms";
  },

  async closeRoom() {
    if (!this.isHost) return;
    try {
      await _sb.from("reading_rooms").update({ is_active: false, updated_at: new Date().toISOString() }).eq("id", this.roomId);
      App.toast("info", "Sala fechada", "");
      this.destroy();
      window.location.hash = "#/rooms";
    } catch (e) { App.toast("error", "Erro", ""); }
  },
};

console.log("[ROOM-VIEW] Visualização de Sala carregada!");