// ═══════════════════════════════════════════
//  BR-GEEK — calls (TypeScript)
//  Convertido automaticamente de calls.js
// ═══════════════════════════════════════════
/// <reference path="./types/global.d.ts" />

// ═══════════════════════════════════════════════════════════
//  BR-GEEK — CALLS SYSTEM (WebRTC)
//  Ligações de áudio e vídeo
// ═══════════════════════════════════════════════════════════

// @ts-check
const Calls: Record<string, any> = {

  peerConnection: null,
  localStream: null,
  remoteStream: null,
  callChannel: null,
  currentCallId: null,
  callType: "audio",
  isInCall: false,
  isMuted: false,
  isVideoOff: false,
  callStartTime: null,
  callTimer: null,
  receiverId: null,

  // Configurações WebRTC
  config: {
    iceServers: [
      { urls: "stun:stun.l.google.com:19302" },
      { urls: "stun:stun1.l.google.com:19302" },
    ]
  },

  // ═══ HELPERS ═══

  uid: function() {
    return "call-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8);
  },

  getUser: function() {
    return {
      id: localStorage.getItem("brgeek_user_id") || "",
      name: localStorage.getItem("brgeek_user_name") || "",
      avatar: localStorage.getItem("brgeek_user_avatar") || "https://api.dicebear.com/9.x/adventurer/svg?seed=geek1"
    };
  },

  // ═══════════════════════════════════════
  //  RENDER CALL BUTTONS (no chat/perfil)
  // ═══════════════════════════════════════

  renderCallButtons: function(userId, userName) {
    return `
      <div style="display: flex; gap: 8px;">
        <button onclick="Calls.startCall('${userId}', 'audio', '${userName}')" title="Ligação de áudio" style="
          width: 44px; height: 44px; border-radius: 50%; border: none;
          background: rgba(46,204,113,0.12); color: #2ECC71;
          cursor: pointer; display: flex; align-items: center; justify-content: center;
          transition: all 0.2s;
        " onmouseover="(this as HTMLElement).style.background ='rgba(46,204,113,0.22)'"
           onmouseout="(this as HTMLElement).style.background ='rgba(46,204,113,0.12)'">
          <i class="ph ph-phone" style="font-size: 20px;"></i>
        </button>
        <button onclick="Calls.startCall('${userId}', 'video', '${userName}')" title="Chamada de vídeo" style="
          width: 44px; height: 44px; border-radius: 50%; border: none;
          background: rgba(59,130,246,0.12); color: #3B82F6;
          cursor: pointer; display: flex; align-items: center; justify-content: center;
          transition: all 0.2s;
        " onmouseover="(this as HTMLElement).style.background ='rgba(59,130,246,0.22)'"
           onmouseout="(this as HTMLElement).style.background ='rgba(59,130,246,0.12)'">
          <i class="ph ph-video-camera" style="font-size: 20px;"></i>
        </button>
      </div>
    `;
  },

  // ═══════════════════════════════════════
  //  START CALL (chamada saída)
  // ═══════════════════════════════════════

  startCall: function(receiverId, type, receiverName) {
    var self = this;
    var me = this.getUser();

    if (this.isInCall) {
      App.toast("warning", "Já em ligação", "Termine a ligação atual primeiro");
      return;
    }

    this.receiverId = receiverId;
    this.callType = type || "audio";
    this.currentCallId = this.uid();

    console.log("[CALL] Iniciando chamada:", type, "para", receiverId);

    // Salva no banco
    _sb.from("calls").insert({
      id: this.currentCallId,
      caller_id: me.id,
      receiver_id: receiverId,
      call_type: this.callType,
      status: "ringing",
      started_at: new Date().toISOString()
    }).then(function() {
      // Mostra tela de ligando
      self.showOutgoingCallUI(receiverName || "Usuário", type);

      // Conecta ao canal de sinalização
      self.setupSignalingChannel(self.currentCallId, receiverId);

      // Após 1 segundo, envia oferta
      setTimeout(function() {
        self.createOffer();
      }, 1000);
    });
  },

  // ═══════════════════════════════════════
  //  SETUP SIGNALING CHANNEL (Supabase Realtime)
  // ═══════════════════════════════════════

  setupSignalingChannel: function(callId, otherUserId) {
    var self = this;
    var me = this.getUser();

    // Cria canal único pra essa chamada
    this.callChannel = _sb.channel("call-" + callId);

    this.callChannel
      .on("broadcast", { event: "offer" }, function(data) {
        console.log("[CALL] Recebeu oferta");
        self.handleOffer(data.payload);
      })
      .on("broadcast", { event: "answer" }, function(data) {
        console.log("[CALL] Recebeu resposta");
        self.handleAnswer(data.payload);
      })
      .on("broadcast", { event: "ice-candidate" }, function(data) {
        console.log("[CALL] Recebeu ICE candidate");
        self.handleIceCandidate(data.payload);
      })
      .on("broadcast", { event: "end-call" }, function(data) {
        console.log("[CALL] Outro encerrou");
        self.endCall(true);
      })
      .on("broadcast", { event: "decline-call" }, function(data) {
        console.log("[CALL] Chamada recusada");
        self.handleDeclined();
      })
      .subscribe(function(status) {
        console.log("[CALL] Canal status:", status);
      });
  },

  // ═══════════════════════════════════════
  //  LISTEN FOR INCOMING CALLS
  // ═══════════════════════════════════════

  listenForIncomingCalls: function() {
    var self = this;
    var me = this.getUser();

    if (!me.id) return;

    // Monitora novas chamadas onde sou o receiver
    _sb.channel("incoming-calls-" + me.id)
      .on("postgres_changes", {
        event: "INSERT",
        schema: "public",
        table: "calls",
        filter: "receiver_id=eq." + me.id
      }, function(payload) {
        var call = payload.new;

        if (call.status === "ringing" && call.caller_id !== me.id) {
          console.log("[CALL] Chamada recebida de:", call.caller_id);

          // Busca nome do chamador
          _sb.from("profiles").select("name, avatar").eq("id", call.caller_id).maybeSingle().then(function(result) {
            var callerName = result.data ? result.data.name : "Alguém";
            var callerAvatar = result.data ? result.data.avatar : "";

            self.showIncomingCallUI(call.id, call.caller_id, callerName, callerAvatar, call.call_type);
          });
        }
      })
      .subscribe(function(status) {
        console.log("[CALL] Listening incoming:", status);
      });
  },

  // ═══════════════════════════════════════
  //  CREATE PEER CONNECTION
  // ═══════════════════════════════════════

  createPeerConnection: function() {
    var self = this;

    this.peerConnection = new RTCPeerConnection(this.config);

    // ICE candidates
    this.peerConnection.onicecandidate = function(event) {
      if (event.candidate && self.callChannel) {
        self.callChannel.send({
          type: "broadcast",
          event: "ice-candidate",
          payload: { candidate: event.candidate }
        });
      }
    };

    // Stream remoto
    this.peerConnection.ontrack = function(event) {
      console.log("[CALL] Stream remoto recebido");
      self.remoteStream = event.streams[0];

      var remoteVideo = document.getElementById("call-remote-video");
      if (remoteVideo) {
        remoteVideo.srcObject = self.remoteStream;
      }

      // Atualiza status
      self.updateCallStatus("Conectado");
      self.startCallTimer();
    };

    // Conexão state
    this.peerConnection.onconnectionstatechange = function() {
      console.log("[CALL] Connection state:", self.peerConnection.connectionState);

      if (self.peerConnection.connectionState === "failed") {
        App.toast("error", "Ligação falhou", "Não foi possível conectar");
        self.endCall();
      }
    };

    // Adiciona stream local
    if (this.localStream) {
      this.localStream.getTracks().forEach(function(track) {
        self.peerConnection.addTrack(track, self.localStream);
      });
    }

    return this.peerConnection;
  },

  // ═══════════════════════════════════════
  //  GET LOCAL MEDIA (microfone + câmera)
  // ═══════════════════════════════════════

  getLocalMedia: function(videoEnabled) {
    var self = this;

    var constraints = {
      audio: true,
      video: videoEnabled ? {
        width: { ideal: 1280 },
        height: { ideal: 720 },
        facingMode: "user"
      } : false
    };

    return navigator.mediaDevices.getUserMedia(constraints).then(function(stream) {
      self.localStream = stream;

      // Mostra vídeo local
      var localVideo = document.getElementById("call-local-video");
      if (localVideo) {
        localVideo.srcObject = stream;
      }

      return stream;
    });
  },

  // ═══════════════════════════════════════
  //  CREATE OFFER (quem liga)
  // ═══════════════════════════════════════

  createOffer: function() {
    var self = this;

    this.getLocalMedia(this.callType === "video").then(function() {
      self.createPeerConnection();

      self.peerConnection.createOffer().then(function(offer) {
        return self.peerConnection.setLocalDescription(offer);
      }).then(function() {
        // Envia oferta via canal
        if (self.callChannel) {
          self.callChannel.send({
            type: "broadcast",
            event: "offer",
            payload: {
              offer: self.peerConnection.localDescription,
              callType: self.callType
            }
          });
        }
        console.log("[CALL] Oferta enviada");
      });
    }).catch(function(err) {
      console.error("[CALL] Erro mídia:", err);
      App.toast("error", "Erro", "Verifique permissões de câmera/microfone");
      self.endCall();
    });
  },

  // ═══════════════════════════════════════
  //  HANDLE OFFER (quem recebe)
  // ═══════════════════════════════════════

  handleOffer: function(data) {
    var self = this;

    this.getLocalMedia(data.callType === "video").then(function() {
      self.createPeerConnection();

      self.peerConnection.setRemoteDescription(new RTCSessionDescription(data.offer)).then(function() {
        return self.peerConnection.createAnswer();
      }).then(function(answer) {
        return self.peerConnection.setLocalDescription(answer);
      }).then(function() {
        if (self.callChannel) {
          self.callChannel.send({
            type: "broadcast",
            event: "answer",
            payload: { answer: self.peerConnection.localDescription }
          });
        }
        console.log("[CALL] Resposta enviada");
      });
    });
  },

  handleAnswer: function(data) {
    if (this.peerConnection && data.answer) {
      this.peerConnection.setRemoteDescription(new RTCSessionDescription(data.answer));
    }
  },

  handleIceCandidate: function(data) {
    if (this.peerConnection && data.candidate) {
      this.peerConnection.addIceCandidate(new RTCIceCandidate(data.candidate));
    }
  },

  // ═══════════════════════════════════════
  //  INCOMING CALL UI
  // ═══════════════════════════════════════

  showIncomingCallUI: function(callId, callerId, callerName, callerAvatar, callType) {
    var self = this;

    // Remove UI anterior se existir
    var old = document.getElementById("incoming-call-ui");
    if (old) old.remove();

    this.currentCallId = callId;
    this.receiverId = callerId;
    this.callType = callType;

    var overlay = document.createElement("div");
    overlay.id = "incoming-call-ui";
    (overlay as HTMLElement).style.cssText = "position: fixed; inset: 0; z-index: 999999; display: flex; align-items: center; justify-content: center;";

    var isVideo = callType === "video";

    overlay.innerHTML = `
      <div style="
        width: 100%; height: 100%;
        background: linear-gradient(135deg, #0A0C14, #14162a, #0A0C14);
        display: flex; flex-direction: column; align-items: center; justify-content: center;
      ">
        <!-- Efeito de pulso -->
        <div style="position: relative; margin-bottom: 32px;">
          <div style="
            width: 140px; height: 140px; border-radius: 50%;
            background: ${isVideo ? "rgba(59,130,246,0.15)" : "rgba(46,204,113,0.15)"};
            display: flex; align-items: center; justify-content: center;
            animation: callPulse 2s ease-in-out infinite;
          ">
            <div style="
              width: 110px; height: 110px; border-radius: 50%; overflow: hidden;
              border: 3px solid ${isVideo ? "rgba(59,130,246,0.3)" : "rgba(46,204,113,0.3)"};
            ">
              <img src="${callerAvatar || "https://api.dicebear.com/9.x/adventurer/svg?seed=" + encodeURIComponent(callerName)}" style="width:100%;height:100%;object-fit:cover;">
            </div>
          </div>
          <!-- Ícone do tipo de chamada -->
          <div style="
            position: absolute; bottom: -4px; right: -4px;
            width: 40px; height: 40px; border-radius: 50%;
            background: ${isVideo ? "#3B82F6" : "#2ECC71"};
            border: 3px solid #0A0C14;
            display: flex; align-items: center; justify-content: center;
          ">
            <i class="ph ph-${isVideo ? "video-camera" : "phone"}" style="font-size: 18px; color: #fff;"></i>
          </div>
        </div>

        <!-- Nome -->
        <div style="font-size: 32px; font-weight: 900; color: #fff; margin-bottom: 8px;">${callerName}</div>

        <!-- Status -->
        <div id="incoming-call-status" style="font-size: 16px; color: rgba(255,255,255,0.4); margin-bottom: 8px; animation: blink 1.5s ease-in-out infinite;">
          ${isVideo ? "Chamada de vídeo..." : "Ligação de áudio..."}
        </div>

        <!-- Botões -->
        <div style="display: flex; gap: 32px; margin-top: 40px;">
          <!-- Recusar -->
          <div style="text-align: center;">
            <button onclick="Calls.declineCall()" style="
              width: 72px; height: 72px; border-radius: 50%; border: none;
              background: #FF4444; color: #fff;
              cursor: pointer; display: flex; align-items: center; justify-content: center;
              box-shadow: 0 8px 32px rgba(255,68,68,0.4);
              transition: transform 0.2s;
            " onmouseover="(this as HTMLElement).style.transform ='scale(1.1)'"
               onmouseout="(this as HTMLElement).style.transform ='scale(1)'">
              <i class="ph ph-phone-slash" style="font-size: 28px;"></i>
            </button>
            <div style="font-size: 13px; color: rgba(255,255,255,0.3); margin-top: 10px;">Recusar</div>
          </div>

          <!-- Aceitar -->
          <div style="text-align: center;">
            <button onclick="Calls.acceptCall()" style="
              width: 72px; height: 72px; border-radius: 50%; border: none;
              background: #2ECC71; color: #fff;
              cursor: pointer; display: flex; align-items: center; justify-content: center;
              box-shadow: 0 8px 32px rgba(46,204,113,0.4);
              animation: ringBounce 1.5s ease-in-out infinite;
              transition: transform 0.2s;
            " onmouseover="(this as HTMLElement).style.transform ='scale(1.1)'"
               onmouseout="(this as HTMLElement).style.transform ='scale(1)'">
              <i class="ph ph-phone-call" style="font-size: 28px;"></i>
            </button>
            <div style="font-size: 13px; color: rgba(255,255,255,0.3); margin-top: 10px;">Aceitar</div>
          </div>
        </div>
      </div>

      <!-- CSS Animações -->
      <style>
        @keyframes callPulse {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.05); opacity: 0.8; }
        }
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }
        @keyframes ringBounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-6px); }
        }
      </style>
    `;

    document.body.appendChild(overlay);

    // Toca som de ringtone (se disponível)
    this.playRingtone();
  },

  // ═══════════════════════════════════════
  //  OUTGOING CALL UI (chamando)
  // ═══════════════════════════════════════

  showOutgoingCallUI: function(receiverName, type) {
    var old = document.getElementById("outgoing-call-ui");
    if (old) old.remove();

    var isVideo = type === "video";

    var overlay = document.createElement("div");
    overlay.id = "outgoing-call-ui";
    (overlay as HTMLElement).style.cssText = "position: fixed; inset: 0; z-index: 999999; display: flex; align-items: center; justify-content: center;";

    overlay.innerHTML = `
      <div style="
        width: 100%; height: 100%;
        background: linear-gradient(135deg, #0A0C14, #14162a, #0A0C14);
        display: flex; flex-direction: column; align-items: center; justify-content: center;
      ">
        <!-- Avatar com pulso -->
        <div style="position: relative; margin-bottom: 32px;">
          <div style="
            width: 140px; height: 140px; border-radius: 50%;
            background: ${isVideo ? "rgba(59,130,246,0.15)" : "rgba(46,204,113,0.15)"};
            display: flex; align-items: center; justify-content: center;
            animation: callPulse 2s ease-in-out infinite;
          ">
            <div style="
              width: 110px; height: 110px; border-radius: 50%;
              background: rgba(255,255,255,0.06);
              border: 3px solid ${isVideo ? "rgba(59,130,246,0.3)" : "rgba(46,204,113,0.3)"};
              display: flex; align-items: center; justify-content: center;
            ">
              <i class="ph ph-user" style="font-size: 48px; color: rgba(255,255,255,0.15);"></i>
            </div>
          </div>
        </div>

        <!-- Nome -->
        <div style="font-size: 32px; font-weight: 900; color: #fff; margin-bottom: 8px;">${receiverName}</div>

        <!-- Status -->
        <div id="outgoing-call-status" style="font-size: 16px; color: rgba(255,255,255,0.4); margin-bottom: 8px; animation: blink 1.5s ease-in-out infinite;">
          Chamando...
        </div>

        <!-- Controles -->
        <div style="display: flex; gap: 24px; margin-top: 40px;">
          <!-- Mute -->
          <div style="text-align: center;">
            <button onclick="Calls.toggleMute()" id="out-mute-btn" style="
              width: 56px; height: 56px; border-radius: 50%; border: none;
              background: rgba(255,255,255,0.08); color: rgba(255,255,255,0.5);
              cursor: pointer; display: flex; align-items: center; justify-content: center;
            ">
              <i class="ph ph-microphone" style="font-size: 22px;"></i>
            </button>
            <div style="font-size: 11px; color: rgba(255,255,255,0.25); margin-top: 6px;">Microfone</div>
          </div>

          <!-- Encerrar -->
          <div style="text-align: center;">
            <button onclick="Calls.endCall()" style="
              width: 72px; height: 72px; border-radius: 50%; border: none;
              background: #FF4444; color: #fff;
              cursor: pointer; display: flex; align-items: center; justify-content: center;
              box-shadow: 0 8px 32px rgba(255,68,68,0.4);
              transition: transform 0.2s;
            " onmouseover="(this as HTMLElement).style.transform ='scale(1.1)'"
               onmouseout="(this as HTMLElement).style.transform ='scale(1)'">
              <i class="ph ph-phone-slash" style="font-size: 28px;"></i>
            </button>
            <div style="font-size: 13px; color: rgba(255,255,255,0.3); margin-top: 10px;">Cancelar</div>
          </div>

          ${isVideo ? `
          <!-- Camera toggle -->
          <div style="text-align: center;">
            <button onclick="Calls.toggleVideo()" id="out-video-btn" style="
              width: 56px; height: 56px; border-radius: 50%; border: none;
              background: rgba(255,255,255,0.08); color: rgba(255,255,255,0.5);
              cursor: pointer; display: flex; align-items: center; justify-content: center;
            ">
              <i class="ph ph-video-camera" style="font-size: 22px;"></i>
            </button>
            <div style="font-size: 11px; color: rgba(255,255,255,0.25); margin-top: 6px;">Câmera</div>
          </div>
          ` : ""}
        </div>
      </div>

      <style>
        @keyframes callPulse {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.05); opacity: 0.8; }
        }
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }
      </style>
    `;

    document.body.appendChild(overlay);
  },

  // ═══════════════════════════════════════
  //  IN-CALL UI (chamada ativa)
  // ═══════════════════════════════════════

  showInCallUI: function(otherName) {
    // Remove UIs anteriores
    var out = document.getElementById("outgoing-call-ui");
    if (out) out.remove();
    var inc = document.getElementById("incoming-call-ui");
    if (inc) inc.remove();
    var active = document.getElementById("active-call-ui");
    if (active) active.remove();

    var isVideo = this.callType === "video";

    var overlay = document.createElement("div");
    overlay.id = "active-call-ui";
    (overlay as HTMLElement).style.cssText = "position: fixed; inset: 0; z-index: 999999;";

    overlay.innerHTML = `
      <div style="
        width: 100%; height: 100%;
        background: #0A0C14;
        display: flex; flex-direction: column;
        position: relative; overflow: hidden;
      ">
        <!-- Vídeo remoto (tela cheia) -->
        ${isVideo ? `
          <video id="call-remote-video" autoplay playsinline style="
            width: 100%; height: 100%; object-fit: cover;
            background: #14162a;
          "></video>
        ` : `
          <!-- Áudio only: fundo com avatar -->
          <div style="width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; background: linear-gradient(135deg, #0A0C14, #14162a);">
            <div style="text-align: center;">
              <div style="
                width: 120px; height: 120px; border-radius: 50%;
                background: rgba(46,204,113,0.1);
                border: 3px solid rgba(46,204,113,0.2);
                display: flex; align-items: center; justify-content: center;
                margin: 0 auto 20px;
              ">
                <i class="ph ph-user" style="font-size: 48px; color: rgba(255,255,255,0.15);"></i>
              </div>
            </div>
          </div>
          <audio id="call-remote-audio" autoplay></audio>
        `}

        <!-- Vídeo local (PiP) -->
        ${isVideo ? `
          <div style="
            position: absolute; top: 20px; right: 20px;
            width: 180px; height: 120px;
            border-radius: 16px; overflow: hidden;
            border: 2px solid rgba(255,255,255,0.1);
            box-shadow: 0 8px 32px rgba(0,0,0,0.4);
            z-index: 10;
          ">
            <video id="call-local-video" autoplay playsinline muted style="
              width: 100%; height: 100%; object-fit: cover;
              background: #14162a;
              transform: scaleX(-1);
            "></video>
            <div id="call-video-off-indicator" style="
              display: none; position: absolute; inset: 0;
              background: #14162a;
              display: none; align-items: center; justify-content: center;
            ">
              <i class="ph ph-video-camera-slash" style="font-size: 24px; color: rgba(255,255,255,0.2);"></i>
            </div>
          </div>
        ` : ""}

        <!-- Header -->
        <div style="
          position: absolute; top: 0; left: 0; right: 0; z-index: 20;
          padding: 20px 24px;
          background: linear-gradient(180deg, rgba(0,0,0,0.6), transparent);
          display: flex; align-items: center; justify-content: space-between;
        ">
          <div>
            <div style="font-size: 20px; font-weight: 800; color: #fff;">${otherName || "Chamada"}</div>
            <div id="call-status-text" style="font-size: 13px; color: rgba(255,255,255,0.5); margin-top: 2px;">
              Conectando...
            </div>
          </div>
          <div id="call-timer" style="
            padding: 8px 16px; border-radius: 12px;
            background: rgba(255,255,255,0.1); backdrop-filter: blur(10px);
            font-size: 16px; font-weight: 700; color: #fff;
            font-variant-numeric: tabular-nums;
          ">0:00</div>
        </div>

        <!-- Controles -->
        <div style="
          position: absolute; bottom: 40px; left: 0; right: 0; z-index: 20;
          display: flex; align-items: center; justify-content: center; gap: 20px;
        ">
          <!-- Mute -->
          <button onclick="Calls.toggleMute()" id="call-mute-btn" style="
            width: 56px; height: 56px; border-radius: 50%; border: none;
            background: rgba(255,255,255,0.12); color: #fff;
            cursor: pointer; display: flex; align-items: center; justify-content: center;
            backdrop-filter: blur(10px);
            transition: all 0.2s;
          " title="Microfone">
            <i class="ph ph-microphone" style="font-size: 22px;" id="call-mute-icon"></i>
          </button>

          <!-- Vídeo toggle -->
          ${isVideo ? `
          <button onclick="Calls.toggleVideo()" id="call-video-btn" style="
            width: 56px; height: 56px; border-radius: 50%; border: none;
            background: rgba(255,255,255,0.12); color: #fff;
            cursor: pointer; display: flex; align-items: center; justify-content: center;
            backdrop-filter: blur(10px);
            transition: all 0.2s;
          " title="Câmera">
            <i class="ph ph-video-camera" style="font-size: 22px;" id="call-video-icon"></i>
          </button>
          ` : ""}

          <!-- Alternar câmera (só vídeo) -->
          ${isVideo ? `
          <button onclick="Calls.switchCamera()" style="
            width: 56px; height: 56px; border-radius: 50%; border: none;
            background: rgba(255,255,255,0.12); color: #fff;
            cursor: pointer; display: flex; align-items: center; justify-content: center;
            backdrop-filter: blur(10px);
          " title="Trocar câmera">
            <i class="ph ph-camera-rotate" style="font-size: 22px;"></i>
          </button>
          ` : ""}

          <!-- Encerrar -->
          <button onclick="Calls.endCall()" style="
            width: 72px; height: 72px; border-radius: 50%; border: none;
            background: #FF4444; color: #fff;
            cursor: pointer; display: flex; align-items: center; justify-content: center;
            box-shadow: 0 8px 32px rgba(255,68,68,0.4);
            transition: transform 0.2s;
          " onmouseover="(this as HTMLElement).style.transform ='scale(1.1)'"
             onmouseout="(this as HTMLElement).style.transform ='scale(1)'"
             title="Encerrar">
            <i class="ph ph-phone-slash" style="font-size: 28px;"></i>
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);

    this.isInCall = true;
    this.updateCallStatus("Conectando...");
  },

  // ═══════════════════════════════════════
  //  ACCEPT CALL
  // ═══════════════════════════════════════

  acceptCall: function() {
    var self = this;

    // Para o ringtone
    this.stopRingtone();

    // Busca nome do chamador pra mostrar na tela
    _sb.from("profiles").select("name").eq("id", this.receiverId).maybeSingle().then(function(result) {
      var name = result.data ? result.data.name : "Chamada";

      // Atualiza status no banco
      _sb.from("calls").update({
        status: "accepted",
        answered_at: new Date().toISOString()
      }).eq("id", self.currentCallId);

      // Mostra tela de chamada ativa
      self.showInCallUI(name);

      // Sinaliza que aceitou (via canal)
      if (self.callChannel) {
        self.callChannel.send({
          type: "broadcast",
          event: "answer",
          payload: { accepted: true }
        });
      }

      // Configura WebRTC
      self.setupSignalingChannel(self.currentCallId, self.receiverId);

      self.getLocalMedia(self.callType === "video").then(function() {
        self.createPeerConnection();

        self.peerConnection.createOffer().then(function(offer) {
          return self.peerConnection.setLocalDescription(offer);
        }).then(function() {
          if (self.callChannel) {
            self.callChannel.send({
              type: "broadcast",
              event: "offer",
              payload: {
                offer: self.peerConnection.localDescription,
                callType: self.callType
              }
            });
          }
        });
      });
    });
  },

  // ═══════════════════════════════════════
  //  DECLINE CALL
  // ═══════════════════════════════════════

  declineCall: function() {
    this.stopRingtone();

    // Atualiza no banco
    _sb.from("calls").update({
      status: "declined",
      ended_at: new Date().toISOString()
    }).eq("id", this.currentCallId);

    // Notifica o outro via canal
    if (this.callChannel) {
      this.callChannel.send({
        type: "broadcast",
        event: "decline-call",
        payload: {}
      });
    }

    // Remove UI
    var inc = document.getElementById("incoming-call-ui");
    if (inc) inc.remove();

    this.cleanupCall();
    App.toast("info", "Chamada recusada", "");
  },

  handleDeclined: function() {
    App.toast("info", "Chamada recusada", "A pessoa não atendeu");
    this.endCall();
  },

  // ═══════════════════════════════════════
  //  END CALL
  // ═══════════════════════════════════════

  endCall: function(remoteEnded) {
    var self = this;

    // Calcula duração
    var duration = 0;
    if (this.callStartTime) {
      duration = Math.floor((Date.now() - this.callStartTime) / 1000);
    }

    // Atualiza no banco
    if (this.currentCallId) {
      _sb.from("calls").update({
        status: "ended",
        ended_at: new Date().toISOString(),
        duration_seconds: duration
      }).eq("id", this.currentCallId);
    }

    // Notifica o outro
    if (this.callChannel && !remoteEnded) {
      this.callChannel.send({
        type: "broadcast",
        event: "end-call",
        payload: {}
      });
    }

    // Remove UIs
    ["outgoing-call-ui", "incoming-call-ui", "active-call-ui"].forEach(function(id) {
      var el = document.getElementById(id);
      if (el) el.remove();
    });

    this.cleanupCall();

    if (duration > 0) {
      var mins = Math.floor(duration / 60);
      var secs = duration % 60;
      App.toast("info", "Ligação encerrada", "Duração: " + mins + ":" + (secs < 10 ? "0" : "") + secs);
    }
  },

  // ═══════════════════════════════════════
  //  CLEANUP
  // ═══════════════════════════════════════

  cleanupCall: function() {
    // Para stream local
    if (this.localStream) {
      this.localStream.getTracks().forEach(function(track) { track.stop(); });
      this.localStream = null;
    }

    // Fecha peer connection
    if (this.peerConnection) {
      this.peerConnection.close();
      this.peerConnection = null;
    }

    // Fecha canal
    if (this.callChannel) {
      _sb.removeChannel(this.callChannel);
      this.callChannel = null;
    }

    // Para timer
    clearInterval(this.callTimer);

    // Reseta estado
    this.isInCall = false;
    this.isMuted = false;
    this.isVideoOff = false;
    this.currentCallId = null;
    this.callStartTime = null;
    this.remoteStream = null;

    this.stopRingtone();
  },

  // ═══════════════════════════════════════
  //  TOGGLE MUTE
  // ═══════════════════════════════════════

  toggleMute: function() {
    if (!this.localStream) return;

    this.isMuted = !this.isMuted;

    this.localStream.getAudioTracks().forEach(function(track) {
      track.enabled = !Calls.isMuted;
    });

    // Atualiza ícone
    var icon = document.getElementById("call-mute-icon");
    var outIcon = document.getElementById("out-mute-btn");
    if (icon) {
      icon.className = Calls.isMuted ? "ph ph-microphone-slash" : "ph ph-microphone";
      var btn = document.getElementById("call-mute-btn");
      if (btn) {
        (btn as HTMLElement).style.background = Calls.isMuted ? "rgba(255,82,82,0.2)" : "rgba(255,255,255,0.12)";
      }
    }

    if (outIcon) {
      (outIcon as HTMLElement).style.background = this.isMuted ? "rgba(255,82,82,0.2)" : "rgba(255,255,255,0.08)";
      var oIcon = outIcon.querySelector("i");
      if (oIcon) oIcon.className = this.isMuted ? "ph ph-microphone-slash" : "ph ph-microphone";
    }

    App.toast("info", this.isMuted ? "Microfone desligado" : "Microfone ligado", "");
  },

  // ═══════════════════════════════════════
  //  TOGGLE VIDEO
  // ═══════════════════════════════════════

  toggleVideo: function() {
    if (!this.localStream) return;

    this.isVideoOff = !this.isVideoOff;

    this.localStream.getVideoTracks().forEach(function(track) {
      track.enabled = !Calls.isVideoOff;
    });

    var icon = document.getElementById("call-video-icon");
    if (icon) {
      icon.className = Calls.isVideoOff ? "ph ph-video-camera-slash" : "ph ph-video-camera";
    }

    var btn = document.getElementById("call-video-btn");
    if (btn) {
      (btn as HTMLElement).style.background = Calls.isVideoOff ? "rgba(255,82,82,0.2)" : "rgba(255,255,255,0.12)";
    }

    // Mostra/esconde indicador de vídeo off
    var offIndicator = document.getElementById("call-video-off-indicator");
    if (offIndicator) {
      (offIndicator as HTMLElement).style.display = this.isVideoOff ? "flex" : "none";
    }

    var localVideo = document.getElementById("call-local-video");
    if (localVideo) {
      (localVideo as HTMLElement).style.opacity = this.isVideoOff ? "0" : "1";
    }
  },

  // ═══════════════════════════════════════
  //  SWITCH CAMERA
  // ═══════════════════════════════════════

  switchCamera: function() {
    if (!this.localStream) return;

    var self = this;
    var videoTrack = this.localStream.getVideoTracks()[0];

    if (videoTrack) {
      var currentFacing = videoTrack.getSettings().facingMode || "user";
      var newFacing = currentFacing === "user" ? "environment" : "user";

      videoTrack.stop();

      navigator.mediaDevices.getUserMedia({
        video: { facingMode: newFacing }
      }).then(function(newStream) {
        var newVideoTrack = newStream.getVideoTracks()[0];

        // Substitui a track no peer connection
        if (self.peerConnection) {
          var sender = self.peerConnection.getSenders().find(function(s) {
            return s.track && s.track.kind === "video";
          });
          if (sender) sender.replaceTrack(newVideoTrack);
        }

        // Atualiza stream local
        self.localStream.removeTrack(videoTrack);
        self.localStream.addTrack(newVideoTrack);

        var localVideo = document.getElementById("call-local-video");
        if (localVideo) localVideo.srcObject = self.localStream;
      });
    }
  },

  // ═══════════════════════════════════════
  //  CALL TIMER
  // ═══════════════════════════════════════

  startCallTimer: function() {
    var self = this;
    this.callStartTime = Date.now();

    this.callTimer = setInterval(function() {
      var elapsed = Math.floor((Date.now() - self.callStartTime) / 1000);
      var mins = Math.floor(elapsed / 60);
      var secs = elapsed % 60;
      var timerEl = document.getElementById("call-timer");
      if (timerEl) timerEl.textContent = mins + ":" + (secs < 10 ? "0" : "") + secs;
    }, 1000);
  },

  updateCallStatus: function(status) {
    var el = document.getElementById("call-status-text");
    if (el) el.textContent = status;
  },

  // ═══════════════════════════════════════
  //  RINGTONE (som de chamada)
  // ═══════════════════════════════════════

  _ringtoneAudio: null,

  playRingtone: function() {
    try {
      // Gera som via Web Audio API (não precisa de arquivo)
      var ctx = new (window.AudioContext || window.webkitAudioContext)();
      this._ringtoneAudio = ctx;

      var self = this;
      var ringInterval = setInterval(function() {
        if (!document.getElementById("incoming-call-ui")) {
          clearInterval(ringInterval);
          ctx.close().catch(function(){});
          return;
        }

        // Tom de ringtone
        var osc = ctx.createOscillator();
        var gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.(frequency as HTMLInputElement).value = 440;
        osc.type = "sine";
        gain.(gain as HTMLInputElement).value = 0.1;

        osc.start();
        osc.stop(ctx.currentTime + 0.15);

        setTimeout(function() {
          var osc2 = ctx.createOscillator();
          var gain2 = ctx.createGain();
          osc2.connect(gain2);
          gain2.connect(ctx.destination);
          osc2.(frequency as HTMLInputElement).value = 523;
          osc2.type = "sine";
          gain2.(gain as HTMLInputElement).value = 0.1;
          osc2.start();
          osc2.stop(ctx.currentTime + 0.15);
        }, 200);
      }, 1500);
    } catch(e) {
      console.log("[CALL] Ringtone indisponível:", e);
    }
  },

  stopRingtone: function() {
    if (this._ringtoneAudio) {
      this._ringtoneAudio.close().catch(function(){});
      this._ringtoneAudio = null;
    }
  },

  // ═══════════════════════════════════════
  //  HISTORY (histórico de ligações)
  // ═══════════════════════════════════════

  getCallHistory: function(userId) {
    return _sb.from("calls").select("*")
      .or("caller_id.eq." + userId + ",receiver_id.eq." + userId)
      .order("created_at", { ascending: false })
      .limit(50);
  },

  renderCallHistoryItem: function(call, myId) {
    var isOutgoing = call.caller_id === myId;
    var statusIcons = {
      ended: { icon: "phone-call", color: "#2ECC71" },
      missed: { icon: "phone-missed", color: "#FF4444" },
      declined: { icon: "phone-slash", color: "#FF4444" },
      ringing: { icon: "phone-outgoing", color: "#FFB84D" },
    };
    var si = statusIcons[call.status] || statusIcons.ended;

    var duration = call.duration_seconds || 0;
    var dMins = Math.floor(duration / 60);
    var dSecs = duration % 60;

    return `
      <div style="display: flex; align-items: center; gap: 12px; padding: 14px 16px; border-radius: 14px; transition: background 0.2s;"
           onmouseover="(this as HTMLElement).style.background ='rgba(255,255,255,0.03)'"
           onmouseout="(this as HTMLElement).style.background ='transparent'">
        <div style="width: 42px; height: 42px; border-radius: 14px; background: ${si.color}12; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
          <i class="ph ph-${si.icon}" style="font-size: 18px; color: ${si.color};"></i>
        </div>
        <div style="flex: 1;">
          <div style="font-size: 14px; font-weight: 700; color: #fff;">
            ${isOutgoing ? "→ " : "← "}${call.call_type === "video" ? "Vídeo" : "Áudio"}
          </div>
          <div style="font-size: 11px; color: rgba(255,255,255,0.2); margin-top: 2px;">
            ${new Date(call.created_at).toLocaleString("pt-BR")} ${duration > 0 ? "· " + dMins + ":" + (dSecs < 10 ? "0" : "") + dSecs : ""}
          </div>
        </div>
        <button onclick="Calls.startCall('${isOutgoing ? call.receiver_id : call.caller_id}', '${call.call_type}')" style="
          width: 38px; height: 38px; border-radius: 12px; border: none;
          background: rgba(46,204,113,0.1); color: #2ECC71;
          cursor: pointer; display: flex; align-items: center; justify-content: center;
        ">
          <i class="ph ph-phone-call" style="font-size: 16px;"></i>
        </button>
      </div>
    `;
  },
};