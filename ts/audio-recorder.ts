// ═══════════════════════════════════════════
//  BR-GEEK — audio-recorder (TypeScript)
//  Convertido automaticamente de audio-recorder.js
// ═══════════════════════════════════════════
/// <reference path="./types/global.d.ts" />

// ═══════════════════════════════════════════════════════════════
//  BR-GEEK — AUDIO RECORDER v3 (WAV — sem chiado, sem bug)
//  Grava via Web Audio API → WAV limpo → toca perfeito
// ═══════════════════════════════════════════════════════════════

// @ts-check
const AudioRecorder: Record<string, any> = {

  audioContext: null,
  mediaStream: null,
  sourceNode: null,
  processorNode: null,
  muteGain: null,
  analyserNode: null,
  recordedChunks: [],
  isRecording: false,
  startTime: 0,
  timerInterval: null,
  waveAnimFrame: null,
  sampleRate: 44100,

  // ═══════════════════════════════════════
  //  TOGGLE
  // ═══════════════════════════════════════

  toggleRecording(chatId) {
    if (this.isRecording) {
      this.stopAndSend(chatId);
    } else {
      this.startRecording(chatId);
    }
  },

  // ═══════════════════════════════════════
  //  START — grava via Web Audio API (WAV)
  // ═══════════════════════════════════════

  startRecording: async function(chatId) {
    var self = this;

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      App.toast("error", "Não suportado", "Seu navegador não suporta gravação de áudio");
      return;
    }

    try {
      // Pede o microfone COM limpeza de ruído
      var stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          channelCount: 1,
          sampleRate: 44100
        }
      });

      self.mediaStream = stream;
      self.recordedChunks = [];
      self.isRecording = true;
      self.startTime = Date.now();

      // Cria AudioContext
      self.audioContext = new (window.AudioContext || window.webkitAudioContext)();
      self.sampleRate = self.audioContext.sampleRate;

      // Se estiver suspenso (autoplay policy), resume
      if (self.audioContext.state === "suspended") {
        await self.audioContext.resume();
      }

      // Fonte: microfone
      self.sourceNode = self.audioContext.createMediaStreamSource(stream);

      // Analyser pra waveform visual
      self.analyserNode = self.audioContext.createAnalyser();
      self.analyserNode.fftSize = 128;
      self.sourceNode.connect(self.analyserNode);

      // ScriptProcessor pra capturar os samples
      self.processorNode = self.audioContext.createScriptProcessor(4096, 1, 1);
      self.processorNode.onaudioprocess = function(e) {
        if (!self.isRecording) return;
        // Copia os samples do canal 0 (mono)
        var data = e.inputBuffer.getChannelData(0);
        self.recordedChunks.push(new Float32Array(data));
      };

      // Gain mudo pra não ecoar alto-falante
      self.muteGain = self.audioContext.createGain();
      self.muteGain.(gain as HTMLInputElement).value = 0;

      // Conecta: mic → processor → mute → destination
      self.sourceNode.connect(self.processorNode);
      self.processorNode.connect(self.muteGain);
      self.muteGain.connect(self.audioContext.destination);

      console.log("[AUDIO] Gravando WAV a", self.sampleRate, "Hz");

      // ── UI: mostra overlay ──
      var overlay = document.getElementById("audio-recording-overlay");
      if (overlay) (overlay as HTMLElement).style.display = "block";

      var btn = document.getElementById("audio-record-btn");
      if (btn) {
        (btn as HTMLElement).style.background = "rgba(255,68,68,0.15)";
        (btn as HTMLElement).style.borderColor = "rgba(255,68,68,0.25)";
        (btn as HTMLElement).style.color = "#FF4444";
        btn.innerHTML = '<i class="ph ph-stop-circle" style="font-size:23px;"></i>';
      }

      // ── Timer ──
      self.timerInterval = setInterval(function() {
        var elapsed = Math.floor((Date.now() - self.startTime) / 1000);
        var mins = Math.floor(elapsed / 60);
        var secs = elapsed % 60;
        var timerEl = document.getElementById("audio-rec-timer");
        if (timerEl) timerEl.textContent = mins + ":" + (secs < 10 ? "0" : "") + secs;
        if (elapsed >= 300) self.stopAndSend(chatId);
      }, 1000);

      // ── Waveform ──
      self.startWaveform();

      App.toast("info", "Gravando...", "Fale agora! Máximo 5 minutos");

    } catch(err) {
      console.error("[AUDIO] Erro ao acessar microfone:", err);

      if (err.name === "NotAllowedError") {
        App.toast("error", "Microfone bloqueado", "Clique no cadeado da barra de endereço e permita o microfone");
      } else if (err.name === "NotFoundError") {
        App.toast("error", "Sem microfone", "Nenhum microfone encontrado");
      } else {
        App.toast("error", "Erro", err.message || "Verifique as permissões do microfone");
      }
    }
  },

  // ═══════════════════════════════════════
  //  WAVEFORM — visualização em tempo real
  // ═══════════════════════════════════════

  startWaveform: function() {
    var self = this;
    var dataArray = new Uint8Array(this.analyserNode.frequencyBinCount);

    function animate() {
      if (!self.isRecording) return;

      self.analyserNode.getByteFrequencyData(dataArray);

      var bars = document.querySelectorAll(".wave-bar");
      bars.forEach(function(bar, i) {
        var value = dataArray[i] || 0;
        var height = 4 + (value / 255) * 30;
        (bar as HTMLElement).style.height = height + "px";
        (bar as HTMLElement).style.background = "rgba(255,92,77," + (0.25 + (value / 255) * 0.75) + ")";
      });

      self.waveAnimFrame = requestAnimationFrame(animate);
    }

    animate();
  },

  // ═══════════════════════════════════════
  //  STOP AND SEND
  // ═══════════════════════════════════════

  stopAndSend: function(chatId) {
    var self = this;

    if (!this.isRecording) return;

    this.isRecording = false;
    clearInterval(this.timerInterval);
    if (this.waveAnimFrame) cancelAnimationFrame(this.waveAnimFrame);

    var duration = Math.floor((Date.now() - this.startTime) / 1000);

    // ── Junta todos os chunks ──
    var totalLength = 0;
    for (var i = 0; i < this.recordedChunks.length; i++) {
      totalLength += this.recordedChunks[i].length;
    }

    if (totalLength === 0) {
      this.cleanup();
      App.toast("error", "Áudio vazio", "Nenhum som foi captado");
      return;
    }

    var merged = new Float32Array(totalLength);
    var offset = 0;
    for (var j = 0; j < this.recordedChunks.length; j++) {
      merged.set(this.recordedChunks[j], offset);
      offset += this.recordedChunks[j].length;
    }

    // ── Codifica pra WAV ──
    var wavBytes = this.encodeWAV(merged);
    var blob = new Blob([wavBytes], { type: "audio/wav" });

    console.log("[AUDIO] WAV gerado:", (blob.size / 1024).toFixed(1) + "KB,", duration + "s,", this.sampleRate + "Hz");

    this.cleanup();

    if (duration < 1) {
      App.toast("warning", "Muito curto", "Grave pelo menos 1 segundo");
      return;
    }

    // ── Envia ──
    this.sendAudio(blob, duration, chatId, "wav");
  },

  // ═══════════════════════════════════════
  //  ENCODE WAV — Float32Array → WAV bytes
  // ═══════════════════════════════════════

  encodeWAV: function(samples) {
    var sampleRate = this.sampleRate;
    var numSamples = samples.length;
    var bytesPerSample = 2; // 16-bit
    var dataSize = numSamples * bytesPerSample;
    var buffer = new ArrayBuffer(44 + dataSize);
    var view = new DataView(buffer);

    function writeString(offset, str) {
      for (var i = 0; i < str.length; i++) {
        view.setUint8(offset + i, str.charCodeAt(i));
      }
    }

    // ── Cabeçalho RIFF ──
    writeString(0, "RIFF");
    view.setUint32(4, 36 + dataSize, true);
    writeString(8, "WAVE");

    // ── Chunk fmt ──
    writeString(12, "fmt ");
    view.setUint32(16, 16, true);          // Tamanho do chunk fmt
    view.setUint16(20, 1, true);           // PCM (sem compressão)
    view.setUint16(22, 1, true);           // Mono
    view.setUint32(24, sampleRate, true);  // Sample rate
    view.setUint32(28, sampleRate * bytesPerSample, true); // Byte rate
    view.setUint16(32, bytesPerSample, true); // Block align
    view.setUint16(34, 16, true);          // Bits per sample

    // ── Chunk data ──
    writeString(36, "data");
    view.setUint32(40, dataSize, true);

    // ── Converte Float32 → Int16 ──
    var offset = 44;
    for (var i = 0; i < numSamples; i++) {
      var s = Math.max(-1, Math.min(1, samples[i]));
      view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
      offset += 2;
    }

    return new Uint8Array(buffer);
  },

  // ═══════════════════════════════════════
  //  CANCEL
  // ═══════════════════════════════════════

  cancelRecording: function() {
    this.isRecording = false;
    clearInterval(this.timerInterval);
    if (this.waveAnimFrame) cancelAnimationFrame(this.waveAnimFrame);
    this.recordedChunks = [];
    this.cleanup();
    App.toast("info", "Cancelado", "Gravação descartada");
  },

  // ═══════════════════════════════════════
  //  CLEANUP — para tudo
  // ═══════════════════════════════════════

  cleanup: function() {
    // Desconecta nós de áudio
    if (this.processorNode) {
      this.processorNode.onaudioprocess = null;
      try { this.processorNode.disconnect(); } catch(e) {}
      this.processorNode = null;
    }
    if (this.sourceNode) {
      try { this.sourceNode.disconnect(); } catch(e) {}
      this.sourceNode = null;
    }
    if (this.muteGain) {
      try { this.muteGain.disconnect(); } catch(e) {}
      this.muteGain = null;
    }
    if (this.analyserNode) {
      try { this.analyserNode.disconnect(); } catch(e) {}
      this.analyserNode = null;
    }

    // Para o microfone
    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach(function(track) { track.stop(); });
      this.mediaStream = null;
    }

    // Fecha AudioContext
    if (this.audioContext) {
      this.audioContext.close().catch(function(){});
      this.audioContext = null;
    }

    // Reseta UI
    var overlay = document.getElementById("audio-recording-overlay");
    if (overlay) (overlay as HTMLElement).style.display = "none";

    var btn = document.getElementById("audio-record-btn");
    if (btn) {
      (btn as HTMLElement).style.background = "rgba(255,92,77,0.08)";
      (btn as HTMLElement).style.borderColor = "rgba(255,92,77,0.15)";
      (btn as HTMLElement).style.color = "#FF5C4D";
      btn.innerHTML = '<i class="ph ph-microphone" style="font-size:23px;"></i>';
    }

    var timer = document.getElementById("audio-rec-timer");
    if (timer) timer.textContent = "0:00";

    // Reseta waveform
    document.querySelectorAll(".wave-bar").forEach(function(bar) {
      (bar as HTMLElement).style.height = "4px";
      (bar as HTMLElement).style.background = "rgba(255,92,77,0.25)";
    });
  },

  // ═══════════════════════════════════════
  //  SEND AUDIO — upload + insert
  // ═══════════════════════════════════════

  sendAudio: function(blob, duration, chatId, ext) {
    var self = this;

    var userId = "";
    if (typeof Api !== "undefined" && Api.getUserId) {
      userId = Api.getUserId();
    } else {
      userId = localStorage.getItem("brgeek_user_id") || "";
    }

    if (!userId) {
      App.toast("error", "Erro", "Faça login novamente");
      return;
    }

    // Usa a conversa ativa se não passou chatId
    if (!chatId && typeof MessagesPage !== "undefined" && MessagesPage.activeConversation) {
      chatId = MessagesPage.activeConversation.id;
    }

    if (!chatId) {
      App.toast("error", "Erro", "Nenhuma conversa ativa");
      return;
    }

    App.toast("info", "Enviando áudio...", duration + "s");

    // ── Tenta upload pro Supabase Storage ──
    if (_sb.storage && _sb.storage.from) {
      var fileName = userId + "/audio-" + Date.now() + "." + (ext || "wav");

      _sb.storage.from("chat-media").upload(fileName, blob, {
        contentType: "audio/wav",
        cacheControl: "3600"
      }).then(function(uploadResult) {
        if (uploadResult.error) {
          console.warn("[AUDIO] Upload falhou, usando fallback:", uploadResult.error);
          self.sendViaDataURL(blob, duration, chatId, userId);
          return;
        }

        // Pega URL pública
        var urlData = _sb.storage.from("chat-media").getPublicUrl(fileName);
        var audioUrl = "";

        if (urlData && urlData.data && urlData.data.publicUrl) {
          audioUrl = urlData.data.publicUrl;
        }

        console.log("[AUDIO] Upload OK:", audioUrl);
        self.insertAudioMessage(chatId, userId, audioUrl, duration);

      }).catch(function(err) {
        console.warn("[AUDIO] Upload catch:", err);
        self.sendViaDataURL(blob, duration, chatId, userId);
      });

      return;
    }

    // Sem Storage, usa data URL direto
    self.sendViaDataURL(blob, duration, chatId, userId);
  },

  // ═══ FALLBACK: data URL ═══
  sendViaDataURL: function(blob, duration, chatId, userId) {
    var self = this;

    // WAV grande demais pra data URL? Só se passar de 2MB
    if (blob.size > 2 * 1024 * 1024) {
      App.toast("error", "Áudio muito grande", "O upload falhou e o áudio excede o limite. Tente gravar menos tempo.");
      return;
    }

    console.log("[AUDIO] Usando data URL fallback:", (blob.size / 1024).toFixed(1) + "KB");

    var reader = new FileReader();
    reader.onload = function(ev) {
      self.insertAudioMessage(chatId, userId, (ev.target as FileReader).result, duration);
    };
    reader.onerror = function() {
      App.toast("error", "Erro", "Não foi possível processar o áudio");
    };
    reader.readAsDataURL(blob);
  },

  // ═══ INSERT NO BANCO ═══
  insertAudioMessage: function(chatId, userId, audioUrl, duration) {
    var msgId = "msg-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8);

    var msgData = {
      id: msgId,
      conversation_id: chatId,
      sender_id: userId,
      content: "",
      type: "audio",
      media_url: audioUrl,
      audio_duration: duration,
      created_at: new Date().toISOString()
    };

    _sb.from("messages").insert(msgData).then(function(result) {
      if (result.error) {
        console.error("[AUDIO] Erro ao inserir:", result.error);

        // Tenta sem audio_duration (coluna pode não existir)
        delete msgData.audio_duration;

        _sb.from("messages").insert(msgData).then(function(result2) {
          if (result2.error) {
            console.error("[AUDIO] Erro segunda tentativa:", result2.error);
            App.toast("error", "Erro", "Rode o SQL de correção");
          } else {
            onAudioSent();
          }
        });
        return;
      }

      onAudioSent();
    }).catch(function(err) {
      console.error("[AUDIO] Catch:", err);
      App.toast("error", "Erro", "Verifique a conexão");
    });

    function onAudioSent() {
      console.log("[AUDIO] ✅ Mensagem enviada!");

      // Atualiza conversa
      _sb.from("conversations").update({
        last_message: "🎤 Áudio (" + duration + "s)",
        last_message_at: new Date().toISOString()
      }).eq("id", chatId).then(function(){}).catch(function(){});

      // Recarrega mensagens
      if (typeof MessagesPage !== "undefined" && MessagesPage.loadMessages) {
        MessagesPage.loadMessages(chatId);
      }

      App.toast("success", "Áudio enviado!", duration + "s de gravação");
    }
  },
};