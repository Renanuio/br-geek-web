// ═══════════════════════════════════════════
//  BR-GEEK — uploads (TypeScript)
//  Convertido automaticamente de uploads.js
// ═══════════════════════════════════════════
/// <reference path="./types/global.d.ts" />

// ═══════════════════════════════════════════════════════════
//  BR-GEEK — UPLOAD SYSTEM (PC / Web)
//  Explorador de arquivos, drag & drop, Ctrl+V, Supabase Storage
// ═══════════════════════════════════════════════════════════

// @ts-check
const Upload: Record<string, any> = {

  bucket: "brgeek-uploads",
  maxSize: 5 * 1024 * 1024, // 5MB
  allowedTypes: ["image/jpeg", "image/png", "image/gif", "image/webp", "image/svg+xml"],

  // ═══════════════════════════════════════
  //  RENDER FILE INPUT — zona de upload
  // ═══════════════════════════════════════

  renderFileInput: function(options) {
    options = options || {};
    var id = options.id || "upload-" + Date.now();
    var label = options.label || "Selecionar imagem";
    var currentImage = options.currentImage || "";
    var height = options.height || 180;
    var callback = options.onChange || "";

    return `
      <div id="${id}-container">
        <div style="font-size: 12px; font-weight: 700; color: rgba(255,255,255,0.5); margin-bottom: 8px; letter-spacing: 0.5px;">
          ${label}
        </div>

        <!-- Drop Zone / Preview -->
        <div id="${id}-dropzone" onclick="Upload.openFilePicker('${id}')" style="
          width: 100%; height: ${height}px;
          border: 2px dashed rgba(255,255,255,0.12);
          border-radius: 16px;
          display: flex; align-items: center; justify-content: center;
          cursor: pointer; overflow: hidden;
          background: rgba(255,255,255,0.02);
          transition: all 0.3s;
          position: relative;
        " onmouseover="(this as HTMLElement).style.borderColor ='rgba(255,92,77,0.5)'; (this as HTMLElement).style.background ='rgba(255,92,77,0.04)'"
           onmouseout="(this as HTMLElement).style.borderColor ='rgba(255,255,255,0.12)'; (this as HTMLElement).style.background ='rgba(255,255,255,0.02)'"
           ondragover="event.preventDefault(); event.stopPropagation(); (this as HTMLElement).style.borderColor ='#FF5C4D'; (this as HTMLElement).style.background ='rgba(255,92,77,0.08)'"
           ondragleave="(this as HTMLElement).style.borderColor ='rgba(255,255,255,0.12)'; (this as HTMLElement).style.background ='rgba(255,255,255,0.02)'"
           ondrop="event.preventDefault(); event.stopPropagation(); (this as HTMLElement).style.borderColor ='rgba(255,255,255,0.12)'; (this as HTMLElement).style.background ='rgba(255,255,255,0.02)'; Upload.handleDrop(event, '${id}')">

          <!-- Conteúdo quando vazio -->
          <div id="${id}-placeholder" style="text-align: center; padding: 20px;">
            <!-- Ícone grande -->
            <div style="width: 56px; height: 56px; border-radius: 16px; background: rgba(255,92,77,0.1); display: flex; align-items: center; justify-content: center; margin: 0 auto 14px;">
              <i class="ph ph-folder-open" style="font-size: 28px; color: #FF5C4D;"></i>
            </div>

            <!-- Texto -->
            <div style="font-size: 14px; font-weight: 700; color: rgba(255,255,255,0.5); margin-bottom: 6px;">
              Clique para escolher do seu PC
            </div>
            <div style="font-size: 11px; color: rgba(255,255,255,0.2); margin-bottom: 16px;">
              ou arraste e solte aqui · Ctrl+V para colar
            </div>

            <!-- Botão principal -->
            <div onclick="event.stopPropagation(); Upload.openFilePicker('${id}')" style="
              display: inline-flex; align-items: center; gap: 8px;
              padding: 10px 20px; border-radius: 12px;
              background: rgba(255,92,77,0.15); border: 1px solid rgba(255,92,77,0.3);
              color: #FF5C4D; font-size: 12px; font-weight: 700; cursor: pointer;
              transition: all 0.2s;
            " onmouseover="(this as HTMLElement).style.background ='rgba(255,92,77,0.25)'"
               onmouseout="(this as HTMLElement).style.background ='rgba(255,92,77,0.15)'">
              <i class="ph ph-magnifying-glass-plus" style="font-size: 16px;"></i>
              Procurar Arquivos
            </div>
          </div>

          <!-- Loading overlay -->
          <div id="${id}-loading" style="
            display: none; position: absolute; inset: 0;
            background: rgba(0,0,0,0.65); backdrop-filter: blur(8px);
            flex-direction: column; align-items: center; justify-content: center; z-index: 10;
          ">
            <div class="spin" style="width: 32px; height: 32px; border: 3px solid rgba(255,255,255,0.15); border-top-color: #FF5C4D; border-radius: 50%; margin-bottom: 12px;"></div>
            <div style="font-size: 13px; color: rgba(255,255,255,0.6); font-weight: 700;">Enviando imagem...</div>
            <div id="${id}-progress-text" style="font-size: 11px; color: rgba(255,255,255,0.3); margin-top: 4px;">Preparando...</div>
          </div>
        </div>

        <!-- Input de arquivo (escondido) -->
        <input type="file" id="${id}-input" accept="image/jpeg,image/png,image/gif,image/webp" style="display: none;"
               onchange="Upload.handleFileSelect(event, '${id}', '${callback}')">

        <!-- Valor hidden -->
        <input type="hidden" id="${id}-value">

        <!-- URL alternativa -->
        <div style="display: flex; align-items: center; gap: 8px; margin-top: 10px;">
          <div style="flex: 1; height: 1px; background: rgba(255,255,255,0.06);"></div>
          <span style="font-size: 11px; color: rgba(255,255,255,0.2); font-weight: 600;">ou cole uma URL</span>
          <div style="flex: 1; height: 1px; background: rgba(255,255,255,0.06);"></div>
        </div>
        <input id="${id}-url" placeholder="https://exemplo.com/imagem.jpg" oninput="Upload.handleUrlInput('${id}', this.value, '${callback}')" style="
          width: 100%; margin-top: 10px; padding: 10px 14px;
          background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.06);
          border-radius: 10px; color: #fff; font-size: 13px; outline: none;
        ">
      </div>
    `;
  },

  // ═══════════════════════════════════════
  //  OPEN FILE PICKER — abre explorador do PC
  // ═══════════════════════════════════════

  openFilePicker: function(id) {
    // Se já tem preview, não abre (precisa clicar no lápis ou X)
    if (document.getElementById(id + "-preview")) return;

    var input = document.getElementById(id + "-input");
    if (input) input.click();
  },

  // ═══════════════════════════════════════
  //  FILE SELECT — escolheu arquivo do PC
  // ═══════════════════════════════════════

  handleFileSelect: function(event, id, callback) {
    var file = event.target.files[0];
    if (!file) return;
    this.processFile(file, id, callback);
  },

  // ═══════════════════════════════════════
  //  DRAG & DROP — arrastou arquivo
  // ═══════════════════════════════════════

  handleDrop: function(event, id) {
    event.preventDefault();
    event.stopPropagation();

    var file = event.dataTransfer.files[0];
    if (!file) return;

    // Tenta pegar callback do input
    var input = document.getElementById(id + "-input");
    var callback = "";
    if (input && input.getAttribute("onchange")) {
      var match = input.getAttribute("onchange").match(/'([^']*)'\)$/);
      if (match) callback = match[1];
    }

    this.processFile(file, id, callback);
  },

  // ═══════════════════════════════════════
  //  CLIPBOARD PASTE — Ctrl+V com imagem
  // ═══════════════════════════════════════

  initPaste: function(id) {
    var self = this;
    document.addEventListener("paste", function(e) {
      // Só processa se a zona de upload está visível
      var dropzone = document.getElementById(id + "-dropzone");
      if (!dropzone) return;

      var items = (e.clipboardData || (e as any).originalEvent && (e as any).originalEvent.clipboardData || {}).items;
      if (!items) return;

      for (var i = 0; i < items.length; i++) {
        if (items[i].type.indexOf("image") !== -1) {
          var file = items[i].getAsFile();
          if (file) {
            e.preventDefault();
            self.processFile(file, id, "");
            App.toast("info", "Imagem colada!", "Detectada do Ctrl+V");
            return;
          }
        }
      }
    });
  },

  // ═══════════════════════════════════════
  //  PROCESS FILE — valida + preview + upload
  // ═══════════════════════════════════════

  processFile: function(file, id, callback) {
    var self = this;

    console.log("[UPLOAD] Arquivo:", file.name, file.type, (file.size / 1024 / 1024).toFixed(2) + "MB");

    // Valida tipo
    if (this.allowedTypes.indexOf(file.type) < 0) {
      App.toast("error", "Formato inválido", "Use PNG, JPG, GIF ou WebP. Você enviou: " + file.type);
      return;
    }

    // Valida tamanho
    if (file.size > this.maxSize) {
      App.toast("error", "Arquivo muito grande", "Máximo 5MB. Sua imagem tem " + (file.size / 1024 / 1024).toFixed(1) + "MB");
      return;
    }

    // Loading
    var loading = document.getElementById(id + "-loading");
    if (loading) (loading as HTMLElement).style.display = "flex";

    var progressText = document.getElementById(id + "-progress-text");
    if (progressText) progressText.textContent = "Lendo imagem...";

    // Preview imediato
    var reader = new FileReader();
    reader.onload = function(e) {
      console.log("[UPLOAD] Preview gerado");
      self.updatePreview(id, e.target.result);

      if (progressText) progressText.textContent = "Enviando para o servidor...";

      self.uploadToStorage(file, id, callback, e.target.result);
    };
    reader.onerror = function() {
      App.toast("error", "Erro ao ler arquivo", "Tente outra imagem");
      self.hideLoading(id);
    };
    reader.readAsDataURL(file);
  },

  // ═══════════════════════════════════════
  //  UPLOAD PARA SUPABASE STORAGE
  // ═══════════════════════════════════════

  uploadToStorage: function(file, id, callback, base64Fallback) {
    var self = this;
    var userId = localStorage.getItem("brgeek_user_id") || "anon";

    var ext = (file.name || "image.jpg").split(".").pop().toLowerCase();
    if (["jpg", "jpeg", "png", "gif", "webp", "svg"].indexOf(ext) < 0) ext = "jpg";
    var fileName = userId + "/" + Date.now() + "-" + Math.random().toString(36).slice(2, 8) + "." + ext;

    console.log("[UPLOAD] Enviando:", fileName);

    if (!_sb.storage || !_sb.storage.from) {
      console.log("[UPLOAD] Storage indisponível, usando base64");
      self.finishUpload(id, base64Fallback, callback);
      return;
    }

    _sb.storage
      .from(this.bucket)
      .upload(fileName, file, {
        cacheControl: "3600",
        upsert: false,
        contentType: file.type
      })
      .then(function(result) {
        if (result.error) {
          console.error("[UPLOAD] Erro Storage:", result.error);
          self.finishUpload(id, base64Fallback, callback);
          return;
        }

        var urlData = _sb.storage.from(self.bucket).getPublicUrl(fileName);
        var publicUrl = "";

        if (urlData) {
          if (urlData.data && urlData.data.publicUrl) {
            publicUrl = urlData.data.publicUrl;
          } else if (urlData.publicUrl) {
            publicUrl = urlData.publicUrl;
          }
        }

        if (publicUrl) {
          console.log("[UPLOAD] URL:", publicUrl);
          self.finishUpload(id, publicUrl, callback);
        } else {
          self.finishUpload(id, base64Fallback, callback);
        }
      })
      .catch(function(err) {
        console.error("[UPLOAD] Exceção:", err);
        self.finishUpload(id, base64Fallback, callback);
      });
  },

  finishUpload: function(id, url, callback) {
    this.updatePreview(id, url);
    this.setValue(id, url);
    this.hideLoading(id);

    App.toast("success", "Imagem adicionada!", "Pronto para usar");

    if (callback && typeof callback === "string" && callback.length > 0) {
      try {
        var fn = new Function("url", callback);
        fn(url);
      } catch(e) {
        console.log("[UPLOAD] Callback ignorado:", e);
      }
    }
  },

  // ═══════════════════════════════════════
  //  UPDATE PREVIEW
  // ═══════════════════════════════════════

  updatePreview: function(id, src) {
    var dropzone = document.getElementById(id + "-dropzone");
    if (!dropzone) return;

    // Esconde placeholder
    var placeholder = document.getElementById(id + "-placeholder");
    if (placeholder) (placeholder as HTMLElement).style.display = "none";

    // Remove preview antigo
    var oldPreview = document.getElementById(id + "-preview");
    if (oldPreview) oldPreview.remove();

    var oldOverlay = document.getElementById(id + "-overlay");
    if (oldOverlay) oldOverlay.remove();

    var oldInfo = document.getElementById(id + "-info");
    if (oldInfo) oldInfo.remove();

    // Nova imagem
    var img = document.createElement("img");
    img.id = id + "-preview";
    img.src = src;
    (img as HTMLElement).style.cssText = "width: 100%; height: 100%; object-fit: cover; border-radius: 14px;";
    dropzone.appendChild(img);

    // Overlay com botões
    var overlay = document.createElement("div");
    overlay.id = id + "-overlay";
    (overlay as HTMLElement).style.cssText = "position: absolute; top: 8px; right: 8px; display: flex; gap: 6px; z-index: 5;";

    // Botão trocar (lápis)
    var changeBtn = document.createElement("button");
    changeBtn.innerHTML = '<i class="ph ph-pencil-simple" style="font-size: 14px;"></i>';
    changeBtn.title = "Trocar imagem";
    (changeBtn as HTMLElement).style.cssText = "width: 32px; height: 32px; border-radius: 10px; border: none; background: rgba(0,0,0,0.6); color: #fff; cursor: pointer; display: flex; align-items: center; justify-content: center; backdrop-filter: blur(4px); transition: background 0.2s;";
    changeBtn.onmouseover = function() { (this as HTMLElement).style.background = "rgba(59,130,246,0.7)"; };
    changeBtn.onmouseout = function() { (this as HTMLElement).style.background = "rgba(0,0,0,0.6)"; };
    changeBtn.onclick = function(e) {
      e.stopPropagation();
      Upload.clearFile(id);
      setTimeout(function() { Upload.openFilePicker(id); }, 100);
    };

    // Botão remover (X)
    var removeBtn = document.createElement("button");
    removeBtn.innerHTML = '<i class="ph ph-x" style="font-size: 14px;"></i>';
    removeBtn.title = "Remover imagem";
    (removeBtn as HTMLElement).style.cssText = "width: 32px; height: 32px; border-radius: 10px; border: none; background: rgba(255,82,82,0.7); color: #fff; cursor: pointer; display: flex; align-items: center; justify-content: center; backdrop-filter: blur(4px); transition: background 0.2s;";
    removeBtn.onmouseover = function() { (this as HTMLElement).style.background = "rgba(255,82,82,0.9)"; };
    removeBtn.onmouseout = function() { (this as HTMLElement).style.background = "rgba(255,82,82,0.7)"; };
    removeBtn.onclick = function(e) {
      e.stopPropagation();
      Upload.clearFile(id);
    };

    overlay.appendChild(changeBtn);
    overlay.appendChild(removeBtn);
    dropzone.appendChild(overlay);

    // Info
    var info = document.createElement("div");
    info.id = id + "-info";
    (info as HTMLElement).style.cssText = "position: absolute; bottom: 8px; left: 8px; padding: 5px 12px; border-radius: 8px; background: rgba(0,0,0,0.5); backdrop-filter: blur(4px); z-index: 5;";
    info.innerHTML = '<span style="font-size: 10px; color: rgba(255,255,255,0.8); font-weight: 700; display: flex; align-items: center; gap: 4px;"><i class="ph ph-check-circle-fill" style="font-size: 12px; color: #2ECC71;"></i> Imagem selecionada</span>';
    dropzone.appendChild(info);
  },

  // ═══════════════════════════════════════
  //  URL INPUT
  // ═══════════════════════════════════════

  handleUrlInput: function(id, url, callback) {
    if (!url || !url.trim()) return;
    var cleanUrl = url.trim();
    if (cleanUrl.indexOf("http") !== 0) return;

    this.updatePreview(id, cleanUrl);
    this.setValue(id, cleanUrl);
  },

  // ═══════════════════════════════════════
  //  GET/SET VALUE
  // ═══════════════════════════════════════

  setValue: function(id, value) {
    var field = document.getElementById(id + "-value");
    if (field) (field as HTMLInputElement).value = value;
  },

  getValue: function(id) {
    var field = document.getElementById(id + "-value");
    return field ? field.value : "";
  },

  // ═══════════════════════════════════════
  //  CLEAR FILE
  // ═══════════════════════════════════════

  clearFile: function(id) {
    var dropzone = document.getElementById(id + "-dropzone");
    if (!dropzone) return;

    var preview = document.getElementById(id + "-preview");
    if (preview) preview.remove();

    var overlay = document.getElementById(id + "-overlay");
    if (overlay) overlay.remove();

    var info = document.getElementById(id + "-info");
    if (info) info.remove();

    var placeholder = document.getElementById(id + "-placeholder");
    if (placeholder) (placeholder as HTMLElement).style.display = "block";

    this.setValue(id, "");

    var input = document.getElementById(id + "-input");
    if (input) (input as HTMLInputElement).value = "";

    var urlInput = document.getElementById(id + "-url");
    if (urlInput) (urlInput as HTMLInputElement).value = "";
  },

  // ═══════════════════════════════════════
  //  HIDE LOADING
  // ═══════════════════════════════════════

  hideLoading: function(id) {
    var loading = document.getElementById(id + "-loading");
    if (loading) (loading as HTMLElement).style.display = "none";
  },

  // ═══════════════════════════════════════
  //  INIT ALL — bind tudo após render
  // ═══════════════════════════════════════

  initAll: function() {
    var self = this;
    var containers = document.querySelectorAll('[id$="-dropzone"]');

    containers.forEach(function(el) {
      var id = el.id.replace("-dropzone", "");
      self.initPaste(id);
    });

    console.log("[UPLOAD] Iniciado em", containers.length, "zonas de upload");
  },
};