// ═══════════════════════════════════════════
//  BR-GEEK — messages (TypeScript)
//  Convertido automaticamente de messages.js
// ═══════════════════════════════════════════
/// <reference path="../types/global.d.ts" />

// ═══════════════════════════════════════════════════════════════
//  BR-GEEK — MESSAGES (completo + áudio + ligações + molduras)
// ═══════════════════════════════════════════════════════════════

// @ts-check
const MessagesPage: Record<string, any> = {
  conversations: [],
  activeConversation: null,
  messages: [],
  userProfile: null,
  allUsers: [],
  usersCache: {},
  pollInterval: null,

  // ═══════════════════════════════════════════
  //  RENDER — layout completo
  // ═══════════════════════════════════════════
  render() {
    return `
      <style>
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes fadeUp { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes recPulse { 0%,100% { opacity:1; transform:scale(1); } 50% { opacity:0.4; transform:scale(0.8); } }

        .msg-conv-item { transition: all 0.2s ease; }
        .msg-conv-item:hover { background: rgba(244,237,224,0.04) !important; }
        .msg-conv-item.active { background: rgba(255,92,77,0.07) !important; border-left-color: #FF5C4D !important; }

        .msg-action-btn {
          transition: all 0.2s ease; cursor: pointer;
          display: flex; align-items: center; justify-content: center;
        }
        .msg-action-btn:hover { transform: scale(1.1); }

        .msg-input-field:focus {
          border-color: rgba(255,92,77,0.5) !important;
          box-shadow: 0 0 0 3px rgba(255,92,77,0.08);
        }

        .msg-send-btn { transition: all 0.2s ease; }
        .msg-send-btn:hover {
          background: #FF7A6B !important;
          transform: scale(1.08);
          box-shadow: 0 6px 28px rgba(255,92,77,0.4) !important;
        }

        .msg-emoji-btn {
          transition: all 0.15s ease; cursor: pointer;
          display: flex; align-items: center; justify-content: center;
        }
        .msg-emoji-btn:hover {
          background: rgba(255,92,77,0.12) !important;
          transform: scale(1.15);
        }

        .msg-option-btn {
          transition: all 0.15s ease; cursor: pointer;
          display: flex; align-items: center; gap: 12px;
          width: 100%; text-align: left;
        }
        .msg-option-btn:hover { background: rgba(255,92,77,0.08) !important; }

        .msg-filter-btn { transition: all 0.2s ease; cursor: pointer; }
        .msg-wave-bar { transition: height 0.12s ease, background 0.3s ease; }

        .msg-scroll::-webkit-scrollbar { width: 5px; }
        .msg-scroll::-webkit-scrollbar-track { background: transparent; }
        .msg-scroll::-webkit-scrollbar-thumb { background: rgba(244,237,224,0.08); border-radius: 10px; }
        .msg-scroll::-webkit-scrollbar-thumb:hover { background: rgba(244,237,224,0.15); }

        .msg-bubble-hover { transition: transform 0.15s ease; }
        .msg-bubble-hover:hover { transform: translateY(-1px); }
      </style>

      <div style="display: flex; height: calc(100vh - var(--topbar-height)); margin: -32px; background: linear-gradient(135deg, #0F1A30 0%, #14213D 50%, #111B2E 100%); overflow: hidden;">

        <!-- ═══ SIDEBAR — CONVERSAS ═══ -->
        <div style="width: 340px; border-right: 1px solid rgba(244,237,224,0.05); display: flex; flex-direction: column; background: rgba(10,18,34,0.6); backdrop-filter: blur(20px); flex-shrink: 0;">

          <div style="padding: 22px 20px 16px;">
            <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px;">
              <h1 style="font-size: 22px; font-weight: 900; color: #F4EDE0; display: flex; align-items: center; gap: 10px; margin: 0;">
                <div style="width: 38px; height: 38px; border-radius: 12px; background: rgba(255,92,77,0.12); display: flex; align-items: center; justify-content: center;">
                  <i class="ph ph-chat-circle-dots" style="color: #FF5C4D; font-size: 20px;"></i>
                </div>
                Mensagens
              </h1>
              <button onclick="MessagesPage.showNewChat()" title="Nova conversa"
                class="msg-action-btn"
                style="width: 40px; height: 40px; border-radius: 13px; background: rgba(255,92,77,0.1); border: 1px solid rgba(255,92,77,0.18); color: #FF5C4D;">
                <i class="ph ph-pencil-simple" style="font-size: 18px;"></i>
              </button>
            </div>

            <div style="display: flex; align-items: center; gap: 10px; height: 44px; padding: 0 14px; background: rgba(244,237,224,0.03); border: 1px solid rgba(244,237,224,0.06); border-radius: 14px;">
              <i class="ph ph-magnifying-glass" style="color: rgba(244,237,224,0.2); font-size: 16px;"></i>
              <input type="text" placeholder="Buscar conversas..." id="chat-search"
                oninput="MessagesPage.searchConversations(this.value)"
                style="flex: 1; background: none; border: none; outline: none; color: #F4EDE0; font-size: 13px;">
            </div>
          </div>

          <div style="display: flex; border-bottom: 1px solid rgba(244,237,224,0.05); padding: 0 12px;">
            ${["all", "unread", "online"].map((f, i) => `
              <button class="msg-filter-btn" data-filter="${f}"
                onclick="MessagesPage.filterChats('${f}')"
                style="flex:1; padding:12px 8px; border:none; border-bottom:2px solid ${i===0?"#FF5C4D":"transparent"}; background:none; color:${i===0?"#FF5C4D":"rgba(244,237,224,0.25)"}; font-family:var(--font-display); font-size:11px; font-weight:700; letter-spacing:0.3px;">
                ${f === "all" ? "Todas" : f === "unread" ? "Não lidas" : "Online"}
              </button>
            `).join("")}
          </div>

          <div id="msg-conv-list" class="msg-scroll" style="flex: 1; overflow-y: auto;">
            <div style="padding: 30px 20px; text-align: center;">
              ${Array.from({ length: 4 }).map(() => `
                <div style="display: flex; align-items: center; gap: 13px; padding: 14px 0;">
                  <div style="width: 48px; height: 48px; border-radius: 50%; background: rgba(244,237,224,0.04);"></div>
                  <div style="flex: 1;">
                    <div style="height: 12px; width: 60%; border-radius: 6px; background: rgba(244,237,224,0.04); margin-bottom: 8px;"></div>
                    <div style="height: 10px; width: 80%; border-radius: 5px; background: rgba(244,237,224,0.03);"></div>
                  </div>
                </div>
              `).join("")}
            </div>
          </div>
        </div>

        <!-- ═══ CHAT AREA ═══ -->
        <div style="flex: 1; display: flex; flex-direction: column; min-width: 0;">

          <!-- Estado vazio -->
          <div id="msg-empty" style="flex:1; display:flex; align-items:center; justify-content:center; flex-direction:column; gap:18px; padding:40px;">
            <div style="width:140px; height:140px; border-radius:50%; background:rgba(255,92,77,0.04); border:1px solid rgba(255,92,77,0.08); display:flex; align-items:center; justify-content:center; position:relative;">
              <i class="ph ph-chat-circle-dots" style="font-size:56px; color:rgba(255,92,77,0.15);"></i>
              <div style="position:absolute; top:8px; right:8px; width:20px; height:20px; border-radius:50%; background:rgba(46,204,113,0.15); display:flex; align-items:center; justify-content:center;">
                <div style="width:8px; height:8px; border-radius:50%; background:#2ECC71;"></div>
              </div>
            </div>
            <h2 style="font-size:22px; font-weight:900; color:#F4EDE0; margin:0;">Suas Mensagens</h2>
            <p style="color:rgba(244,237,224,0.25); font-size:14px; text-align:center; max-width:320px; line-height:1.7; margin:0;">
              Envie mensagens, fotos, áudios e faça ligações com seus amigos do BR-GEEK
            </p>
            <div style="display: flex; gap: 10px; margin-top: 8px;">
              <button onclick="MessagesPage.showNewChat()"
                class="msg-action-btn"
                style="padding:14px 28px; border-radius:16px; background:linear-gradient(135deg, #FF5C4D, #E04030); color:#fff; font-family:var(--font-display); font-size:14px; font-weight:800; border:none; display:flex; align-items:center; gap:8px; box-shadow:0 8px 32px rgba(255,92,77,0.3);">
                <i class="ph ph-pencil-simple" style="font-size: 18px;"></i> Nova Conversa
              </button>
            </div>
            <div style="display: flex; gap: 16px; margin-top: 20px;">
              ${[
                { icon: "chat-circle-text", label: "Chat" },
                { icon: "microphone", label: "Áudio" },
                { icon: "phone", label: "Ligar" },
                { icon: "video-camera", label: "Vídeo" },
              ].map(f => `
                <div style="display: flex; align-items: center; gap: 6px; padding: 8px 14px; border-radius: 12px; background: rgba(244,237,224,0.03); border: 1px solid rgba(244,237,224,0.05);">
                  <i class="ph ph-${f.icon}" style="font-size: 16px; color: rgba(255,92,77,0.5);"></i>
                  <span style="font-size: 11px; color: rgba(244,237,224,0.3); font-weight: 600;">${f.label}</span>
                </div>
              `).join("")}
            </div>
          </div>

          <!-- ═══ CHAT ATIVO ═══ -->
          <div id="msg-chat" style="display:none; flex:1; flex-direction:column;">

            <!-- Header -->
            <div style="display:flex; align-items:center; gap:14px; padding:14px 24px; border-bottom:1px solid rgba(244,237,224,0.05); background:rgba(15,26,48,0.85); backdrop-filter:blur(20px);">

              <button onclick="MessagesPage.closeChat()"
                style="width:38px; height:38px; border-radius:11px; background:rgba(244,237,224,0.04); border:1px solid rgba(244,237,224,0.07); color:#F4EDE0; cursor:pointer; display:none; align-items:center; justify-content:center;"
                id="msg-back-btn">
                <i class="ph ph-arrow-left" style="font-size:18px;"></i>
              </button>

              <!-- ✅ AVATAR HEADER (img normal, atualizado dinamicamente) -->
              <div style="width:44px; height:44px; border-radius:50%; overflow:hidden; background:rgba(244,237,224,0.05); position:relative; flex-shrink:0; border:2px solid rgba(255,92,77,0.15);">
                <img id="msg-hdr-img" src="https://api.dicebear.com/9.x/adventurer/svg?seed=geek" alt="" style="width:100%; height:100%; object-fit:cover;">
                <div id="msg-hdr-online" style="position:absolute; bottom:0px; right:0px; width:13px; height:13px; border-radius:50%; background:#2ECC71; border:2.5px solid #14213D; display:none;"></div>
              </div>

              <div style="flex:1; min-width:0;">
                <div id="msg-hdr-name" style="font-size:16px; font-weight:800; color:#F4EDE0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">Usuário</div>
                <div id="msg-hdr-status" style="font-size:11px; color:rgba(244,237,224,0.3); margin-top:1px;">Offline</div>
              </div>

              <button onclick="Calls.startCall(MessagesPage.activeConversation?.otherUserId, 'audio', MessagesPage.activeConversation?.otherUser?.name)"
                title="Ligação de áudio" class="msg-action-btn"
                style="width:42px; height:42px; border-radius:13px; background:rgba(46,204,113,0.08); border:1px solid rgba(46,204,113,0.15);">
                <i class="ph ph-phone" style="color:#2ECC71; font-size:19px;"></i>
              </button>

              <button onclick="Calls.startCall(MessagesPage.activeConversation?.otherUserId, 'video', MessagesPage.activeConversation?.otherUser?.name)"
                title="Chamada de vídeo" class="msg-action-btn"
                style="width:42px; height:42px; border-radius:13px; background:rgba(59,130,246,0.08); border:1px solid rgba(59,130,246,0.15);">
                <i class="ph ph-video-camera" style="color:#3B82F6; font-size:19px;"></i>
              </button>

              <button onclick="MessagesPage.showChatOptions()" title="Opções" class="msg-action-btn"
                style="width:42px; height:42px; border-radius:13px; background:rgba(244,237,224,0.04); border:1px solid rgba(244,237,224,0.06);">
                <i class="ph ph-dots-three-vertical" style="color:rgba(244,237,224,0.4); font-size:18px;"></i>
              </button>
            </div>

            <!-- Mensagens -->
            <div id="msg-messages" class="msg-scroll" style="flex:1; overflow-y:auto; padding:24px; display:flex; flex-direction:column; gap:6px;"></div>

            <!-- Input -->
            <div style="position: relative;">
              <div style="display:flex; align-items:center; gap:8px; padding:14px 24px; border-top:1px solid rgba(244,237,224,0.05); background:rgba(15,26,48,0.85); backdrop-filter:blur(20px);">

                <button onclick="MessagesPage.attachImage()" title="Anexar imagem" class="msg-action-btn"
                  style="width:44px; height:44px; border-radius:14px; background:transparent; border:none; color:rgba(244,237,224,0.3); flex-shrink:0;"
                  onmouseover="(this as HTMLElement).style.color ='#FF5C4D'" onmouseout="(this as HTMLElement).style.color ='rgba(244,237,224,0.3)'">
                  <i class="ph ph-plus-circle" style="font-size:23px;"></i>
                </button>

                <button onclick="MessagesPage.showEmojiPicker()" title="Emojis" class="msg-action-btn"
                  style="width:44px; height:44px; border-radius:14px; background:transparent; border:none; color:rgba(244,237,224,0.3); flex-shrink:0;"
                  onmouseover="(this as HTMLElement).style.color ='#FF5C4D'" onmouseout="(this as HTMLElement).style.color ='rgba(244,237,224,0.3)'">
                  <i class="ph ph-smiley" style="font-size:23px;"></i>
                </button>

                <input id="msg-input" placeholder="Escreva uma mensagem..."
                  class="msg-input-field"
                  style="flex:1; height:48px; padding:0 20px; background:rgba(244,237,224,0.03); border:1.5px solid rgba(244,237,224,0.07); border-radius:26px; color:#F4EDE0; font-size:14px; outline:none; transition:all 0.2s;"
                  onkeydown="if(event.key==='Enter' && !event.shiftKey){ event.preventDefault(); MessagesPage.sendMessage(); }">

                <button id="audio-record-btn" onclick="AudioRecorder.toggleRecording(MessagesPage.activeConversation?.id)"
                  title="Gravar áudio" class="msg-action-btn"
                  style="width:44px; height:44px; border-radius:14px; background:rgba(255,92,77,0.08); border:1.5px solid rgba(255,92,77,0.15); color:#FF5C4D; flex-shrink:0;">
                  <i class="ph ph-microphone" style="font-size:23px;"></i>
                </button>

                <button onclick="MessagesPage.sendMessage()" title="Enviar" class="msg-send-btn"
                  style="width:48px; height:48px; border-radius:50%; background:linear-gradient(135deg, #FF5C4D, #E04030); border:none; color:#fff; display:flex; align-items:center; justify-content:center; box-shadow:0 4px 20px rgba(255,92,77,0.3); flex-shrink:0;">
                  <i class="ph ph-paper-plane-tilt" style="font-size:19px;"></i>
                </button>
              </div>

              <!-- Overlay gravação -->
              <div id="audio-recording-overlay" style="
                display: none; position: absolute; bottom: 100%; left: 50%; transform: translateX(-50%);
                width: 440px; padding: 18px 22px; margin-bottom: 12px;
                background: rgba(15,26,48,0.97); backdrop-filter: blur(24px);
                border: 1px solid rgba(255,92,77,0.2); border-radius: 20px;
                z-index: 99999; box-shadow: 0 20px 60px rgba(0,0,0,0.5);
              ">
                <div style="display: flex; align-items: center; gap: 14px;">
                  <div id="audio-rec-dot" style="
                    width: 12px; height: 12px; border-radius: 50%;
                    background: #FF4444; animation: recPulse 1.5s ease-in-out infinite;
                    flex-shrink: 0;
                  "></div>

                  <div id="audio-rec-timer" style="
                    font-size: 22px; font-weight: 900; color: #FF5C4D;
                    font-variant-numeric: tabular-nums; min-width: 58px;
                  ">0:00</div>

                  <div id="audio-waveform" style="flex: 1; height: 36px; display: flex; align-items: center; gap: 2px; overflow: hidden;">
                    ${Array.from({ length: 36 }).map(() => `
                      <div class="wave-bar msg-wave-bar" style="width: 3px; height: 4px; border-radius: 2px; background: rgba(255,92,77,0.25);"></div>
                    `).join("")}
                  </div>

                  <button onclick="AudioRecorder.cancelRecording()" title="Cancelar" class="msg-action-btn"
                    style="width: 38px; height: 38px; border-radius: 11px; border: none; background: rgba(255,82,82,0.12); color: #FF5252;">
                    <i class="ph ph-trash" style="font-size: 16px;"></i>
                  </button>

                  <button onclick="AudioRecorder.stopAndSend(MessagesPage.activeConversation?.id)" title="Enviar áudio" class="msg-action-btn"
                    style="width: 38px; height: 38px; border-radius: 11px; border: none; background: #FF5C4D; color: #fff;">
                    <i class="ph ph-paper-plane-tilt" style="font-size: 16px;"></i>
                  </button>
                </div>

                <div style="font-size: 11px; color: rgba(255,255,255,0.25); margin-top: 10px; text-align: center;">
                  Gravando áudio... máximo 5 minutos
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  // ═══════════════════════════════════════════
  //  INIT
  // ═══════════════════════════════════════════
  async init() {
    const userId = Api.getUserId();
    if (!userId) {
      window.location.hash = "#/login";
      return;
    }

    console.log("[MSG] Iniciando, userId:", userId);

    this.userProfile = await Api.getProfile(userId);
    await this.loadConversations();

    this.pollInterval = setInterval(async () => {
      if (this.activeConversation) {
        await this.loadMessages(this.activeConversation.id, true);
      }
      await this.loadConversations(true);
    }, 6000);

    console.log("[MSG] OK! Conversas:", this.conversations.length);
  },

  destroy() {
    if (this.pollInterval) {
      clearInterval(this.pollInterval);
      this.pollInterval = null;
    }
  },

  // ═══════════════════════════════════════════
  //  CONVERSATIONS
  // ═══════════════════════════════════════════
  async loadConversations(silent = false) {
    const userId = Api.getUserId();
    if (!userId) return;

    try {
      const { data, error } = await _sb
        .from("conversations")
        .select("*")
        .or(`user1_id.eq.${userId},user2_id.eq.${userId}`)
        .order("last_message_at", { ascending: false });

      if (error) {
        console.error("[MSG] Conversas erro:", error.message);
        return;
      }

      const convs = (data || []).map((c) => ({
        ...c,
        otherUserId: c.user1_id === userId ? c.user2_id : c.user1_id,
        unread: 0,
        online: false,
        otherUser: null,
      }));

      const otherIds = convs.map((c) => c.otherUserId).filter(Boolean);
      await this.loadUsersBatch(otherIds);

      convs.forEach((c) => {
        c.otherUser = this.usersCache[c.otherUserId] || { name: "Usuário", avatar: "", username: "" };
        c.online = this.usersCache[c.otherUserId]?.is_online || false;
      });

      const convIds = convs.map((c) => c.id);
      if (convIds.length > 0) {
        try {
          const { data: unreadMsgs } = await _sb
            .from("messages")
            .select("conversation_id")
            .in("conversation_id", convIds)
            .eq("read", false)
            .neq("sender_id", userId);

          // @ts-check
const counts: Record<string, any> = {};
          (unreadMsgs || []).forEach((m) => {
            counts[m.conversation_id] = (counts[m.conversation_id] || 0) + 1;
          });
          convs.forEach((c) => { c.unread = counts[c.id] || 0; });
        } catch (e) {
          console.error("[MSG] Unread erro:", e);
        }
      }

      this.conversations = convs;
      if (!silent) this.renderConvList(convs);

    } catch (e) {
      console.error("[MSG] Conversas exceção:", e);
    }
  },

  async loadUsersBatch(ids) {
    const missing = ids.filter((id) => id && !this.usersCache[id]);
    if (missing.length === 0) return;

    try {
      const { data: users } = await _sb
        .from("profiles")
        .select("id, name, username, avatar, is_online, equipped_frame")
        .in("id", missing);

      (users || []).forEach((u) => {
        this.usersCache[u.id] = u;
      });
    } catch (e) {
      console.error("[MSG] Users batch erro:", e);
    }
  },

  // ═══════════════════════════════════════════
  //  RENDER CONVERSATION LIST
  // ═══════════════════════════════════════════
  renderConvList(convs) {
    const container = document.getElementById("msg-conv-list");
    if (!container) return;

    if (convs.length === 0) {
      container.innerHTML = `
        <div style="text-align:center; padding:50px 20px;">
          <div style="width:64px; height:64px; border-radius:20px; background:rgba(255,92,77,0.06); display:flex; align-items:center; justify-content:center; margin:0 auto 16px;">
            <i class="ph ph-chat-circle-dots" style="font-size:28px; color:rgba(255,92,77,0.2);"></i>
          </div>
          <div style="font-size:15px; font-weight:800; color:#F4EDE0; margin-bottom:6px;">Nenhuma conversa</div>
          <div style="font-size:12px; color:rgba(244,237,224,0.25); line-height:1.6;">Clique em ✏️ para iniciar uma conversa!</div>
        </div>
      `;
      return;
    }

    container.innerHTML = convs.map((conv, i) => {
      const user = conv.otherUser || {};
      const isActive = this.activeConversation?.id === conv.id;
      const hasUnread = conv.unread > 0;

      return `
        <div data-conv-id="${conv.id}"
          class="msg-conv-item ${isActive ? "active" : ""}"
          onclick="MessagesPage.selectConversation('${conv.id}')"
          style="display:flex; align-items:center; gap:13px; padding:14px 18px; cursor:pointer; border-left:3px solid ${isActive?"#FF5C4D":"transparent"}; background:${isActive?"rgba(255,92,77,0.07)":"transparent"}; animation:fadeIn 0.3s ease ${i*0.04}s both;">

          <!-- ✅ AVATAR COM MOLDURA + ONLINE -->
          <div style="position:relative; flex-shrink:0;">
            ${renderFramedAvatar(Utils.safeImage(user.avatar), user.equipped_frame || "", 50)}
            ${conv.online ? `
              <div style="position:absolute; bottom:0px; right:0px; width:14px; height:14px; border-radius:50%; background:#2ECC71; border:2.5px solid #14213D; z-index:10;"></div>
            ` : ""}
          </div>

          <!-- Info -->
          <div style="flex:1; min-width:0;">
            <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px;">
              <div style="font-size:14px; font-weight:${hasUnread ? "800" : "700"}; color:#F4EDE0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">
                ${Utils.escapeHtml(user.name || "Usuário")}
              </div>
              <div style="font-size:10px; color:rgba(244,237,224,0.18); flex-shrink:0;">
                ${conv.last_message_at ? Utils.timeAgo(conv.last_message_at) : ""}
              </div>
            </div>
            <div style="display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: 3px;">
              <div style="font-size:12px; color:${hasUnread ? "rgba(244,237,224,0.45)" : "rgba(244,237,224,0.22)"}; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; ${hasUnread ? "font-weight:600;" : ""}">
                ${Utils.escapeHtml(conv.last_message || "Comece uma conversa")}
              </div>
              ${hasUnread ? `
                <div style="min-width:22px; height:22px; border-radius:11px; background:linear-gradient(135deg, #FF5C4D, #E04030); color:#fff; font-size:10px; font-weight:800; display:inline-flex; align-items:center; justify-content:center; flex-shrink:0; padding:0 7px; box-shadow:0 3px 12px rgba(255,92,77,0.3);">
                  ${conv.unread > 99 ? "99+" : conv.unread}
                </div>
              ` : ""}
            </div>
          </div>
        </div>
      `;
    }).join("");
  },

  // ═══════════════════════════════════════════
  //  SELECT CONVERSATION
  // ═══════════════════════════════════════════
  async selectConversation(convId) {
    const conv = this.conversations.find((c) => c.id === convId);
    if (!conv) return;

    this.activeConversation = conv;

    const empty = document.getElementById("msg-empty");
    const chat = document.getElementById("msg-chat");
    if (empty) (empty as HTMLElement).style.display = "none";
    if (chat) (chat as HTMLElement).style.display = "flex";

    const user = conv.otherUser || {};
    const hdrImg = document.getElementById("msg-hdr-img");
    const hdrName = document.getElementById("msg-hdr-name");
    const hdrStatus = document.getElementById("msg-hdr-status");
    const hdrOnline = document.getElementById("msg-hdr-online");

    if (hdrImg) hdrImg.src = Utils.safeImage(user.avatar);
    if (hdrName) hdrName.textContent = user.name || "Usuário";
    if (hdrStatus) {
      hdrStatus.textContent = conv.online ? "Online agora" : (user.username ? "@" + user.username : "Offline");
      (hdrStatus as HTMLElement).style.color = conv.online ? "#2ECC71" : "rgba(244,237,224,0.3)";
    }
    if (hdrOnline) (hdrOnline as HTMLElement).style.display = conv.online ? "block" : "none";

    const backBtn = document.getElementById("msg-back-btn");
    if (backBtn && window.innerWidth <= 768) {
      (backBtn as HTMLElement).style.display = "flex";
    }

    document.querySelectorAll(".msg-conv-item").forEach((el) => {
      const isActive = el.dataset.convId === convId;
      el.classList.toggle("active", isActive);
      (el as HTMLElement).style.borderLeftColor = isActive ? "#FF5C4D" : "transparent";
    });

    await this.loadMessages(convId);

    setTimeout(() => {
      const msgs = document.getElementById("msg-messages");
      if (msgs) msgs.scrollTop = msgs.scrollHeight;
    }, 300);

    await this.markAsRead(convId);
  },

  closeChat() {
    this.activeConversation = null;

    const empty = document.getElementById("msg-empty");
    const chat = document.getElementById("msg-chat");
    if (empty) (empty as HTMLElement).style.display = "flex";
    if (chat) (chat as HTMLElement).style.display = "none";

    document.querySelectorAll(".msg-conv-item").forEach((el) => {
      el.classList.remove("active");
      (el as HTMLElement).style.borderLeftColor = "transparent";
    });
  },

  // ═══════════════════════════════════════════
  //  MESSAGES
  // ═══════════════════════════════════════════
  async loadMessages(convId, silent = false) {
    const container = document.getElementById("msg-messages");
    if (!container) return;

    if (!silent) {
      container.innerHTML = `
        <div style="display:flex; justify-content:center; padding:30px;">
          <div style="width:32px; height:32px; border:3px solid rgba(244,237,224,0.08); border-top-color:#FF5C4D; border-radius:50%; animation:spin 0.8s linear infinite;"></div>
        </div>
      `;
    }

    try {
      const { data: messages, error } = await _sb
        .from("messages")
        .select("*")
        .eq("conversation_id", convId)
        .order("created_at", { ascending: true });

      if (error) {
        console.error("[MSG] Mensagens erro:", error.message);
        return;
      }

      const msgs = messages || [];

      const senderIds = [...new Set(msgs.map((m) => m.sender_id))].filter(Boolean);
      await this.loadUsersBatch(senderIds);

      if (!silent || msgs.length !== this.messages.length) {
        this.messages = msgs;
        this.renderMessages(msgs);
      }

    } catch (e) {
      console.error("[MSG] Mensagens exceção:", e);
    }
  },

  // ═══════════════════════════════════════════
  //  RENDER MESSAGES
  // ═══════════════════════════════════════════
  renderMessages(messages) {
    const container = document.getElementById("msg-messages");
    if (!container) return;

    const userId = Api.getUserId();

    if (messages.length === 0) {
      container.innerHTML = `
        <div style="flex:1; display:flex; align-items:center; justify-content:center; flex-direction:column; gap:14px;">
          <div style="width:80px; height:80px; border-radius:24px; background:rgba(255,92,77,0.06); display:flex; align-items:center; justify-content:center;">
            <i class="ph ph-hand-waving" style="font-size:36px; color:rgba(255,92,77,0.2);"></i>
          </div>
          <div style="font-size:17px; font-weight:800; color:#F4EDE0;">Início da conversa</div>
          <div style="font-size:13px; color:rgba(244,237,224,0.25);">Envie uma mensagem para começar!</div>
        </div>
      `;
      return;
    }

    let currentDate = "";
    let html = "";

    messages.forEach((msg) => {
      const msgDate = new Date(msg.created_at).toLocaleDateString("pt-BR", {
        day: "2-digit", month: "long", year: "numeric",
      });

      const today = new Date().toLocaleDateString("pt-BR", {
        day: "2-digit", month: "long", year: "numeric",
      });
      const yesterday = new Date(Date.now() - 86400000).toLocaleDateString("pt-BR", {
        day: "2-digit", month: "long", year: "numeric",
      });

      if (msgDate !== currentDate) {
        currentDate = msgDate;
        const label = msgDate === today ? "Hoje" : msgDate === yesterday ? "Ontem" : msgDate;
        html += `
          <div style="display:flex; align-items:center; gap:16px; margin:22px 0 16px;">
            <div style="flex:1; height:1px; background:linear-gradient(90deg, transparent, rgba(244,237,224,0.08));"></div>
            <div style="font-size:11px; font-weight:700; color:rgba(244,237,224,0.2); white-space:nowrap; text-transform:uppercase; letter-spacing:0.5px;">${label}</div>
            <div style="flex:1; height:1px; background:linear-gradient(90deg, rgba(244,237,224,0.08), transparent);"></div>
          </div>
        `;
      }

      const isMe = msg.sender_id === userId;
      const time = new Date(msg.created_at).toLocaleTimeString("pt-BR", {
        hour: "2-digit", minute: "2-digit",
      });

      const sender = this.usersCache[msg.sender_id] || {};
      const senderName = sender.name || "Usuário";
      const senderAvatar = sender.avatar || "";

      // ── Conteúdo por tipo ──
      let contentHTML = "";
      const msgType = (msg.type || "text").toLowerCase();

      if (msgType === "image" || msgType === "photo") {
        const imgUrl = msg.media_url || msg.content;
        contentHTML = imgUrl ? `
          <img src="${Utils.safeImage(imgUrl)}" alt=""
            style="max-width:280px; max-height:360px; border-radius:14px; object-fit:cover; cursor:pointer;"
            onclick="window.open(this.src)">
        ` : `<div style="font-size:14px;">📷 Foto</div>`;

      } else if (msgType === "video") {
        contentHTML = `
          <video src="${Utils.safeImage(msg.media_url || msg.content)}" controls
            style="max-width:300px; max-height:380px; border-radius:14px;"></video>
        `;

      } else if (msgType === "audio" || msgType === "voice") {
        contentHTML = MessagesPage.renderAudioBubble(msg, isMe);

      } else if (msgType === "emoji") {
        contentHTML = `<div style="font-size:40px; line-height:1.2;">${Utils.escapeHtml(msg.content || "")}</div>`;

      } else if (msgType === "file") {
        contentHTML = `
          <a href="${msg.media_url || "#"}" target="_blank"
            style="display:flex; align-items:center; gap:12px; color:inherit; text-decoration:none; padding:8px 12px; border-radius:12px; background:rgba(255,255,255,0.06);">
            <div style="width:42px; height:42px; border-radius:12px; background:rgba(255,255,255,0.1); display:flex; align-items:center; justify-content:center;">
              <i class="ph ph-file" style="font-size:20px;"></i>
            </div>
            <div>
              <div style="font-size:13px; font-weight:700;">${Utils.escapeHtml(msg.content || "Arquivo")}</div>
              <div style="font-size:10px; opacity:0.5; margin-top:2px;">Clique para baixar</div>
            </div>
          </a>
        `;

      } else {
        contentHTML = `
          <div style="font-size:14px; line-height:1.6; word-wrap:break-word;">
            ${Utils.escapeHtml(msg.content || "").replace(/\n/g, "<br>")}
          </div>
        `;
      }

      // ── Bolha com avatar moldurado ──
      html += `
        <div class="msg-bubble-hover" style="display:flex; flex-direction:${isMe?"row-reverse":"row"}; gap:8px; max-width:72%; ${isMe?"align-self:flex-end;":"align-self:flex-start;"} animation:fadeUp 0.25s ease both;">
          ${!isMe ? `
            <!-- ✅ AVATAR COM MOLDURA -->
            <div style="flex-shrink:0; align-self:flex-end;">
              ${renderFramedAvatar(Utils.safeImage(senderAvatar), sender.equipped_frame || "", 34)}
            </div>
          ` : ""}
          <div style="padding:12px 18px; border-radius:20px; ${isMe
            ? "background:linear-gradient(135deg, #FF5C4D, #E04030); color:#fff; border-bottom-right-radius:6px; box-shadow:0 4px 16px rgba(255,92,77,0.2);"
            : "background:rgba(244,237,224,0.07); color:#F4EDE0; border-bottom-left-radius:6px;"
          } max-width:100%;">
            ${!isMe && senderName ? `
              <div style="font-size:11px; font-weight:700; opacity:0.6; margin-bottom:4px;">
                ${Utils.escapeHtml(senderName)}
              </div>
            ` : ""}
            ${contentHTML}
            <div style="font-size:10px; opacity:0.55; margin-top:5px; display:flex; align-items:center; justify-content:flex-end; gap:4px;">
              ${time}
              ${isMe ? `<i class="ph ph-${msg.read ? "checks" : "check"}" style="font-size:13px; opacity:${msg.read ? 1 : 0.6};"></i>` : ""}
            </div>
          </div>
        </div>
      `;
    });

    container.innerHTML = html;

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        container.scrollTop = container.scrollHeight;
      });
    });
  },

  // ═══════════════════════════════════════════
  //  AUDIO BUBBLE
  // ═══════════════════════════════════════════

  _audioStore: {},
  _currentAudio: null,
  _currentAudioId: null,

  renderAudioBubble(msg, isMe) {
    const duration = msg.audio_duration || 0;
    const mins = Math.floor(duration / 60);
    const secs = duration % 60;
    const timeStr = mins + ":" + (secs < 10 ? "0" : "") + secs;
    const audioUrl = msg.media_url || msg.content || "";

    this._audioStore[msg.id] = audioUrl;

    let seed = 0;
    for (let i = 0; i < (msg.id || "x").length; i++) seed += (msg.id || "x").charCodeAt(i);
    const bars = [];
    for (let j = 0; j < 30; j++) {
      seed = (seed * 9301 + 49297) % 233280;
      bars.push(4 + (seed / 233280) * 26);
    }

    return `
      <div id="audio-msg-${msg.id}" data-audio-id="${msg.id}" style="
        display: flex; align-items: center; gap: 12px;
        padding: 10px 14px;
        background: ${isMe ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0.06)"};
        border: 1px solid ${isMe ? "rgba(255,255,255,0.1)" : "rgba(255,255,255,0.05)"};
        border-radius: 16px; min-width: 240px; max-width: 340px;
      ">
        <button onclick="MessagesPage.playAudioMsg('${msg.id}')"
          id="audio-play-${msg.id}"
          style="width: 42px; height: 42px; border-radius: 50%; border: none;
          background: ${isMe ? "rgba(255,255,255,0.2)" : "#FF5C4D"}; color: #fff;
          cursor: pointer; display: flex; align-items: center; justify-content: center;
          flex-shrink: 0; transition: transform 0.2s, background 0.2s;">
          <i class="ph ph-play-fill" style="font-size: 17px;" id="audio-icon-${msg.id}"></i>
        </button>

        <div style="flex: 1; height: 30px; display: flex; align-items: center; gap: 1.5px;">
          ${bars.map((h) => `
            <div class="audio-bar-${msg.id}" style="width: 3px; height: ${h}px; border-radius: 2px;
              background: ${isMe ? "rgba(255,255,255,0.25)" : "rgba(255,92,77,0.25)"};
              transition: background 0.2s;"></div>
          `).join("")}
        </div>

        <div style="font-size: 11px; color: rgba(255,255,255,0.4); font-weight: 700; flex-shrink: 0;"
          id="audio-time-${msg.id}">${timeStr}</div>
      </div>
    `;
  },

  // ═══════════════════════════════════════════
  //  PLAY AUDIO
  // ═══════════════════════════════════════════

  playAudioMsg(msgId) {
    const self = this;
    const url = this._audioStore[msgId];

    if (!url) {
      App.toast("error", "Áudio indisponível", "Recarregue a página");
      return;
    }

    if (this._currentAudioId === msgId && this._currentAudio) {
      if (!this._currentAudio.paused) {
        this._currentAudio.pause();
        this._updateAudioIcon(msgId, true);
      } else {
        this._currentAudio.play().catch(function(e) {
          console.error("[AUDIO] Erro ao retomar:", e);
        });
        this._updateAudioIcon(msgId, false);
      }
      return;
    }

    if (this._currentAudio) {
      try {
        this._currentAudio.pause();
        this._currentAudio.src = "";
      } catch(e) {}
      if (this._currentAudioId) {
        this._updateAudioIcon(this._currentAudioId, true);
        this._resetAudioBars(this._currentAudioId);
      }
    }

    const audio = new Audio();
    audio.preload = "auto";
    audio.src = url;
    audio.crossOrigin = "anonymous";

    this._currentAudio = audio;
    this._currentAudioId = msgId;

    audio.onloadedmetadata = function() {
      if (audio.duration === Infinity || isNaN(audio.duration)) {
        audio.currentTime = 1e101;
        audio.onseeked = function() {
          audio.onseeked = null;
          audio.currentTime = 0;
          self._updateAudioDuration(msgId, audio.duration);
          doPlay();
        };
      } else {
        self._updateAudioDuration(msgId, audio.duration);
        doPlay();
      }
    };

    function doPlay() {
      audio.play().then(function() {
        self._updateAudioIcon(msgId, false);
      }).catch(function(err) {
        console.error("[AUDIO] Erro no play():", err);
        if (err.name === "NotAllowedError") {
          App.toast("warning", "Clique de novo", "Clique no play pra permitir áudio");
        } else {
          App.toast("error", "Erro", err.message || "Formato não suportado");
        }
      });
    }

    audio.ontimeupdate = function() {
      if (!audio.duration || !isFinite(audio.duration) || audio.duration <= 0) return;

      const progress = audio.currentTime / audio.duration;

      document.querySelectorAll(".audio-bar-" + msgId).forEach((bar, i, all) => {
        (bar as HTMLElement).style.background = (i / all.length) <= progress
          ? "rgba(255,92,77,0.8)"
          : "rgba(255,92,77,0.25)";
      });

      const timeEl = document.getElementById("audio-time-" + msgId);
      if (timeEl) {
        const cur = Math.floor(audio.currentTime);
        const total = Math.floor(audio.duration);
        const cM = Math.floor(cur / 60);
        const cS = cur % 60;
        const tM = Math.floor(total / 60);
        const tS = total % 60;
        timeEl.textContent = cM + ":" + (cS < 10 ? "0" : "") + cS + " / " + tM + ":" + (tS < 10 ? "0" : "") + tS;
      }
    };

    audio.onended = function() {
      self._updateAudioIcon(msgId, true);
      self._resetAudioBars(msgId);
      self._currentAudioId = null;

      const timeEl = document.getElementById("audio-time-" + msgId);
      if (timeEl && audio.duration && isFinite(audio.duration)) {
        const total = Math.floor(audio.duration);
        timeEl.textContent = Math.floor(total / 60) + ":" + (total % 60 < 10 ? "0" : "") + (total % 60);
      }
    };

    audio.onerror = function(e) {
      console.error("[AUDIO] Erro:", e);
      App.toast("error", "Erro ao tocar", "Arquivo corrompido ou formato não suportado");
      self._updateAudioIcon(msgId, true);
    };
  },

  // ✅ APENAS UMA VEZ (removida duplicata)
  _updateAudioDuration(msgId, duration) {
    const timeEl = document.getElementById("audio-time-" + msgId);
    if (timeEl && duration && isFinite(duration)) {
      const total = Math.floor(duration);
      const tM = Math.floor(total / 60);
      const tS = total % 60;
      timeEl.textContent = tM + ":" + (tS < 10 ? "0" : "") + tS;
    }
  },

  _updateAudioIcon(msgId, isPaused) {
    const icon = document.getElementById("audio-icon-" + msgId);
    if (icon) icon.className = isPaused ? "ph ph-play-fill" : "ph ph-pause-fill";
  },

  _resetAudioBars(msgId) {
    document.querySelectorAll(".audio-bar-" + msgId).forEach((bar) => {
      (bar as HTMLElement).style.background = "rgba(255,92,77,0.25)";
    });
  },

  // ═══════════════════════════════════════════
  //  SEND TEXT
  // ═══════════════════════════════════════════
  async sendMessage() {
    const input = document.getElementById("msg-input");
    const content = (input?.value || "").trim();
    if (!content || !this.activeConversation) return;

    const userId = Api.getUserId();
    const isEmojiOnly = /^[\p{Emoji}\s]+$/u.test(content) && content.length <= 6;
    (input as HTMLInputElement).value = "";

    const container = document.getElementById("msg-messages");
    if (container) {
      const now = new Date().toLocaleTimeString("pt-BR", {
        hour: "2-digit", minute: "2-digit",
      });

      const bubble = document.createElement("div");
      bubble.className = "msg-bubble-hover";
      (bubble as HTMLElement).style.cssText = "display:flex; flex-direction:row-reverse; gap:8px; max-width:72%; align-self:flex-end; animation:fadeUp 0.25s ease both;";
      bubble.innerHTML = `
        <div style="padding:12px 18px; border-radius:20px; background:linear-gradient(135deg, #FF5C4D, #E04030); color:#fff; border-bottom-right-radius:6px; box-shadow:0 4px 16px rgba(255,92,77,0.2); max-width:100%;">
          ${isEmojiOnly
            ? `<div style="font-size:40px; line-height:1.2;">${Utils.escapeHtml(content)}</div>`
            : `<div style="font-size:14px; line-height:1.6; word-wrap:break-word;">${Utils.escapeHtml(content).replace(/\n/g, "<br>")}</div>`
          }
          <div style="font-size:10px; opacity:0.55; margin-top:5px; display:flex; align-items:center; justify-content:flex-end; gap:4px;">
            ${now}
            <i class="ph ph-check" style="font-size:13px; opacity:0.6;"></i>
          </div>
        </div>
      `;

      const emptyEl = container.querySelector('[style*="Início da conversa"]');
      if (emptyEl) emptyEl.parentElement.remove();

      container.appendChild(bubble);

      requestAnimationFrame(() => {
        container.scrollTo({ top: container.scrollHeight, behavior: "smooth" });
      });
    }

    try {
      const msgId = `msg-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

      const { error } = await _sb.from("messages").insert({
        id: msgId,
        conversation_id: this.activeConversation.id,
        sender_id: userId,
        content: content,
        type: isEmojiOnly ? "emoji" : "text",
        read: false,
        media_url: "",
        created_at: new Date().toISOString(),
      });

      if (error) {
        console.error("[MSG] Enviar erro:", error.message);
        App.toast("error", "Erro", "Não foi possível enviar");
        return;
      }

      await _sb.from("conversations").update({
        last_message: isEmojiOnly ? content : content.substring(0, 100),
        last_message_at: new Date().toISOString(),
      }).eq("id", this.activeConversation.id);

    } catch (e) {
      console.error("[MSG] Enviar exceção:", e);
      App.toast("error", "Erro", "Não foi possível enviar");
    }
  },

  // ═══════════════════════════════════════════
  //  SEND IMAGE
  // ═══════════════════════════════════════════
  async sendImageMessage(dataUrl) {
    if (!this.activeConversation) return;

    const userId = Api.getUserId();
    const container = document.getElementById("msg-messages");

    if (container) {
      const now = new Date().toLocaleTimeString("pt-BR", {
        hour: "2-digit", minute: "2-digit",
      });

      const bubble = document.createElement("div");
      bubble.className = "msg-bubble-hover";
      (bubble as HTMLElement).style.cssText = "display:flex; flex-direction:row-reverse; gap:8px; max-width:72%; align-self:flex-end; animation:fadeUp 0.25s ease both;";
      bubble.innerHTML = `
        <div style="padding:6px; border-radius:20px; background:linear-gradient(135deg, #FF5C4D, #E04030); border-bottom-right-radius:6px; box-shadow:0 4px 16px rgba(255,92,77,0.2);">
          <img src="${dataUrl}" alt="" style="max-width:280px; max-height:360px; border-radius:14px; object-fit:cover;">
          <div style="font-size:10px; opacity:0.55; margin-top:4px; text-align:right; padding:0 8px 4px; color:#fff;">${now}</div>
        </div>
      `;

      container.appendChild(bubble);
      requestAnimationFrame(() => {
        container.scrollTo({ top: container.scrollHeight, behavior: "smooth" });
      });
    }

    try {
      const msgId = `msg-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

      const { error } = await _sb.from("messages").insert({
        id: msgId,
        conversation_id: this.activeConversation.id,
        sender_id: userId,
        content: "",
        type: "image",
        read: false,
        media_url: dataUrl,
        created_at: new Date().toISOString(),
      });

      if (error) {
        console.error("[MSG] Imagem erro:", error.message);
        App.toast("error", "Erro", "Não foi possível enviar");
        return;
      }

      await _sb.from("conversations").update({
        last_message: "📷 Foto",
        last_message_at: new Date().toISOString(),
      }).eq("id", this.activeConversation.id);

    } catch (e) {
      console.error("[MSG] Imagem exceção:", e);
      App.toast("error", "Erro", "Não foi possível enviar a imagem");
    }
  },

  // ═══════════════════════════════════════════
  //  SEND AUDIO
  // ═══════════════════════════════════════════
  async sendAudioMessage(blob, duration) {
    if (!this.activeConversation) return;

    const userId = Api.getUserId();
    const container = document.getElementById("msg-messages");

    App.toast("info", "Enviando áudio...", duration + "s");

    const reader = new FileReader();
    reader.onload = async (ev) => {
      const dataUrl = (ev.target as FileReader).result;
      const msgId = `msg-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

      this._audioStore[msgId] = dataUrl;

      if (container) {
        const now = new Date().toLocaleTimeString("pt-BR", {
          hour: "2-digit", minute: "2-digit",
        });

        const mins = Math.floor(duration / 60);
        const secs = duration % 60;
        const timeStr = mins + ":" + (secs < 10 ? "0" : "") + secs;

        const bubble = document.createElement("div");
        bubble.className = "msg-bubble-hover";
        (bubble as HTMLElement).style.cssText = "display:flex; flex-direction:row-reverse; gap:8px; max-width:72%; align-self:flex-end; animation:fadeUp 0.25s ease both;";
        bubble.innerHTML = `
          <div style="padding:8px 12px; border-radius:20px; background:linear-gradient(135deg, #FF5C4D, #E04030); border-bottom-right-radius:6px; box-shadow:0 4px 16px rgba(255,92,77,0.2);">
            <div style="display:flex; align-items:center; gap:12px; padding:8px 12px; background:rgba(255,255,255,0.12); border-radius:14px; min-width:220px;">
              <button onclick="MessagesPage.playAudioMsg('${msgId}')"
                style="width:40px; height:40px; border-radius:50%; border:none; background:rgba(255,255,255,0.2); color:#fff; cursor:pointer; display:flex; align-items:center; justify-content:center; flex-shrink:0;">
                <i class="ph ph-play-fill" style="font-size:16px;" id="audio-icon-${msgId}"></i>
              </button>
              <div style="flex:1; height:24px; display:flex; align-items:center; gap:1.5px;">
                ${Array.from({length:24}).map(() => {
                  const h = 4 + Math.random() * 20;
                  return `<div class="audio-bar-${msgId}" style="width:3px; height:${h}px; border-radius:2px; background:rgba(255,255,255,0.25); transition:background 0.2s;"></div>`;
                }).join("")}
              </div>
              <div style="font-size:11px; color:rgba(255,255,255,0.5); font-weight:700; flex-shrink:0;" id="audio-time-${msgId}">${timeStr}</div>
            </div>
            <div style="font-size:10px; opacity:0.55; margin-top:5px; text-align:right; padding:0 4px 2px; color:#fff;">${now}</div>
          </div>
        `;

        container.appendChild(bubble);
        requestAnimationFrame(() => {
          container.scrollTo({ top: container.scrollHeight, behavior: "smooth" });
        });
      }

      try {
        const { error } = await _sb.from("messages").insert({
          id: msgId,
          conversation_id: this.activeConversation.id,
          sender_id: userId,
          content: "",
          type: "audio",
          media_url: dataUrl,
          audio_duration: duration,
          created_at: new Date().toISOString(),
        });

        if (error) {
          console.error("[MSG] Áudio erro:", error);
          const { error: error2 } = await _sb.from("messages").insert({
            id: msgId,
            conversation_id: this.activeConversation.id,
            sender_id: userId,
            content: "",
            type: "audio",
            media_url: dataUrl,
            created_at: new Date().toISOString(),
          });

          if (error2) {
            console.error("[MSG] Áudio erro 2:", error2);
            App.toast("error", "Erro", "Não foi possível enviar");
            return;
          }
        }

        await _sb.from("conversations").update({
          last_message: "🎤 Áudio",
          last_message_at: new Date().toISOString(),
        }).eq("id", this.activeConversation.id);

        App.toast("success", "Áudio enviado!", duration + "s");

        setTimeout(() => {
          this.loadMessages(this.activeConversation.id, true);
        }, 500);

      } catch (e) {
        console.error("[MSG] Áudio exceção:", e);
        App.toast("error", "Erro", "Verifique a conexão");
      }
    };

    reader.readAsDataURL(blob);
  },

  // ═══ MARK AS READ ═══
  async markAsRead(convId) {
    const userId = Api.getUserId();
    try {
      await _sb
        .from("messages")
        .update({ read: true })
        .eq("conversation_id", convId)
        .neq("sender_id", userId);

      const conv = this.conversations.find((c) => c.id === convId);
      if (conv) conv.unread = 0;
    } catch (e) {
      console.error("[MSG] Mark read erro:", e);
    }
  },

  // ═══════════════════════════════════════════
  //  NOVA CONVERSA
  // ═══════════════════════════════════════════
  async showNewChat() {
    const userId = Api.getUserId();

    try {
      const { data: users } = await _sb
        .from("profiles")
        .select("id, name, username, avatar, is_online, equipped_frame")
        .order("name", { ascending: true })
        .limit(100);

      this.allUsers = (users || []).filter((u) => u.id !== userId);
    } catch (e) {
      this.allUsers = [];
    }

    App.openModal(`
      <div>
        <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 6px;">
          <div style="width: 42px; height: 42px; border-radius: 14px; background: rgba(255,92,77,0.1); display: flex; align-items: center; justify-content: center;">
            <i class="ph ph-chat-circle-dots" style="font-size: 20px; color: #FF5C4D;"></i>
          </div>
          <div>
            <h3 style="font-size:18px; font-weight:900; margin:0; color:#F4EDE0;">Nova Conversa</h3>
            <p style="color:rgba(244,237,224,0.25); font-size:12px; margin:0;">Encontre alguém para conversar</p>
          </div>
        </div>

        <div style="display:flex; align-items:center; gap:10px; height:46px; padding:0 16px; background:rgba(244,237,224,0.03); border:1px solid rgba(244,237,224,0.07); border-radius:14px; margin:18px 0;">
          <i class="ph ph-magnifying-glass" style="color:rgba(244,237,224,0.2);"></i>
          <input type="text" placeholder="Buscar por nome ou username..." id="new-chat-search"
            oninput="MessagesPage.filterNewChat(this.value)"
            style="flex:1; background:none; border:none; outline:none; color:#F4EDE0; font-size:13px;">
        </div>

        <div id="new-chat-users" class="msg-scroll" style="max-height:380px; overflow-y:auto; display:flex; flex-direction:column; gap:4px;">
          ${this.allUsers.length === 0 ? `
            <div style="text-align:center; padding:30px; color:rgba(244,237,224,0.25); font-size:13px;">
              Nenhum usuário encontrado
            </div>
          ` : this.allUsers.map((user) => `
            <div onclick="MessagesPage.startConversation('${user.id}')"
              class="msg-option-btn"
              style="padding:12px 14px; border-radius:14px;">
              <!-- ✅ AVATAR COM MOLDURA -->
              <div style="position:relative; flex-shrink:0;">
                ${renderFramedAvatar(Utils.safeImage(user.avatar), user.equipped_frame || "", 46)}
                ${user.is_online ? `
                  <div style="position:absolute; bottom:0; right:0; width:13px; height:13px; border-radius:50%; background:#2ECC71; border:2px solid #14213D; z-index:10;"></div>
                ` : ""}
              </div>
              <div style="flex:1;">
                <div style="font-size:14px; font-weight:700; color:#F4EDE0;">${Utils.escapeHtml(user.name || "Usuário")}</div>
                <div style="font-size:11px; color:rgba(244,237,224,0.2);">${Utils.escapeHtml(user.username || "")}</div>
              </div>
              <i class="ph ph-chat-circle" style="font-size:20px; color:rgba(255,92,77,0.2);"></i>
            </div>
          `).join("")}
        </div>
      </div>
    `);
  },

  filterNewChat(q) {
    const container = document.getElementById("new-chat-users");
    if (!container) return;

    container.querySelectorAll("div[onclick]").forEach((el) => {
      (el as HTMLElement).style.display = el.textContent.toLowerCase().includes(q.toLowerCase()) ? "flex" : "none";
    });
  },

  async startConversation(otherUserId) {
    const userId = Api.getUserId();
    App.closeModal();

    const existing = this.conversations.find((c) => c.otherUserId === otherUserId);
    if (existing) {
      this.selectConversation(existing.id);
      return;
    }

    const convId = `conv-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

    try {
      const { error } = await _sb.from("conversations").insert({
        id: convId,
        user1_id: userId,
        user2_id: otherUserId,
        last_message: "",
        last_message_at: new Date().toISOString(),
      });

      if (error) {
        console.error("[MSG] Criar conversa erro:", error.message);
        App.toast("error", "Erro", "Não foi possível iniciar a conversa");
        return;
      }

      await this.loadConversations();
      this.selectConversation(convId);
      App.toast("success", "Conversa iniciada!", "");

    } catch (e) {
      console.error("[MSG] Criar conversa exceção:", e);
    }
  },

  // ═══════════════════════════════════════════
  //  FILTROS E BUSCA
  // ═══════════════════════════════════════════
  filterChats(filter) {
    document.querySelectorAll(".msg-filter-btn").forEach((btn) => {
      const isActive = btn.dataset.filter === filter;
      (btn as HTMLElement).style.borderBottomColor = isActive ? "#FF5C4D" : "transparent";
      (btn as HTMLElement).style.color = isActive ? "#FF5C4D" : "rgba(244,237,224,0.25)";
    });

    let filtered = [...this.conversations];
    if (filter === "unread") filtered = filtered.filter((c) => c.unread > 0);
    if (filter === "online") filtered = filtered.filter((c) => c.online);

    this.renderConvList(filtered);
  },

  searchConversations(q) {
    document.querySelectorAll("[data-conv-id]").forEach((el) => {
      (el as HTMLElement).style.display = el.textContent.toLowerCase().includes(q.toLowerCase()) ? "flex" : "none";
    });
  },

  // ═══════════════════════════════════════════
  //  EMOJI PICKER
  // ═══════════════════════════════════════════
  showEmojiPicker() {
    const emojis = [
      "😀","😂","🥹","😍","🤩","😎","🤔","😴",
      "❤️","🔥","⭐","🎉","👍","👏","💪","🙏",
      "📚","📖","🎮","🎨","🎵","🎬","💬","✨",
      "🌸","⚡","💀","👑","🫶","😭","🫡","👀",
    ];

    App.openModal(`
      <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 18px;">
        <div style="width: 38px; height: 38px; border-radius: 12px; background: rgba(255,92,77,0.1); display: flex; align-items: center; justify-content: center;">
          <i class="ph ph-smiley" style="font-size: 18px; color: #FF5C4D;"></i>
        </div>
        <h3 style="font-size:16px; font-weight:800; margin:0; color:#F4EDE0;">Escolher Emoji</h3>
      </div>
      <div style="display:grid; grid-template-columns:repeat(8,1fr); gap:8px;">
        ${emojis.map((emoji) => `
          <button onclick="MessagesPage.insertEmoji('${emoji}')"
            class="msg-emoji-btn"
            style="width:50px; height:50px; border-radius:14px; background:rgba(244,237,224,0.03); border:1px solid rgba(244,237,224,0.05); font-size:24px;">
            ${emoji}
          </button>
        `).join("")}
      </div>
    `);
  },

  insertEmoji(emoji) {
    const input = document.getElementById("msg-input");
    if (input) {
      input.value += emoji;
      input.focus();
    }
    App.closeModal();
  },

  // ═══════════════════════════════════════════
  //  ATTACH IMAGE
  // ═══════════════════════════════════════════
  attachImage() {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files[0];
      if (!file) return;

      if (file.size > 5 * 1024 * 1024) {
        App.toast("error", "Imagem muito grande", "Máximo 5MB");
        return;
      }

      const reader = new FileReader();
      reader.onload = (ev) => this.sendImageMessage((ev.target as FileReader).result);
      reader.readAsDataURL(file);
    };
    input.click();
  },

  // ═══════════════════════════════════════════
  //  CHAT OPTIONS
  // ═══════════════════════════════════════════
  showChatOptions() {
    const conv = this.activeConversation;
    if (!conv) return;

    const user = conv.otherUser || {};

    App.openModal(`
      <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 18px;">
        <!-- ✅ AVATAR COM MOLDURA -->
        ${renderFramedAvatar(Utils.safeImage(user.avatar), user.equipped_frame || "", 46)}
        <div>
          <h3 style="font-size:16px; font-weight:800; margin:0; color:#F4EDE0;">
            ${Utils.escapeHtml(user.name || "Usuário")}
          </h3>
          <p style="font-size:12px; color:rgba(244,237,224,0.25); margin:0;">${Utils.escapeHtml(user.username ? "@" + user.username : "")}</p>
        </div>
      </div>

      <div style="display:flex; flex-direction:column; gap:4px;">
        ${[
          { label: "Ver perfil", icon: "user-circle", color: "#F4EDE0", action: `App.closeModal(); window.location.hash='#/user/${conv.otherUserId}'` },
          { label: "Ligação de áudio", icon: "phone", color: "#2ECC71", action: `App.closeModal(); Calls.startCall('${conv.otherUserId}', 'audio', '${(user.name||"").replace(/'/g,"")}')` },
          { label: "Chamada de vídeo", icon: "video-camera", color: "#3B82F6", action: `App.closeModal(); Calls.startCall('${conv.otherUserId}', 'video', '${(user.name||"").replace(/'/g,"")}')` },
          { label: "Silenciar notificações", icon: "bell-slash", color: "#F4EDE0", action: `App.closeModal(); App.toast('info','Silenciado','Notificações desativadas')` },
          { label: "Limpar conversa", icon: "broom", color: "#F4EDE0", action: `App.closeModal(); App.toast('info','Conversa limpa','Em breve')` },
          { label: "Bloquear usuário", icon: "ban", color: "#FF5C4D", action: `App.closeModal(); App.toast('info','Bloqueado','Em breve')` },
          { label: "Denunciar", icon: "warning", color: "#FF5C4D", action: `App.closeModal(); App.toast('info','Denunciado','Obrigado pelo aviso')` },
        ].map((opt) => `
          <button onclick="${opt.action}"
            class="msg-option-btn"
            style="padding:14px 16px; border-radius:12px; background:transparent; border:none; color:${opt.color}; font-family:var(--font-display); font-size:13px; font-weight:600;">
            <i class="ph ph-${opt.icon}" style="font-size:18px;"></i>
            ${opt.label}
          </button>
        `).join("")}
      </div>
      <button onclick="App.closeModal()"
        style="width:100%; padding:14px; margin-top:14px; border-radius:12px; background:rgba(244,237,224,0.04); border:1px solid rgba(244,237,224,0.07); color:rgba(244,237,224,0.35); font-family:var(--font-display); font-size:13px; font-weight:700; cursor:pointer;">
        Fechar
      </button>
    `);
  },
};