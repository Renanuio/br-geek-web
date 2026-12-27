// ═══════════════════════════════════════════
//  BR-GEEK — file-picker (TypeScript)
//  Convertido automaticamente de file-picker.js
// ═══════════════════════════════════════════
/// <reference path="./types/global.d.ts" />

// ═══════════════════════════════════════════════════════════════
//  BR-GEEK — FILE PICKER
//  Abre o explorador de arquivos do dispositivo
//  Suporta: imagem, múltiplas, drag & drop, preview
// ═══════════════════════════════════════════════════════════════

// @ts-check
const FilePicker: Record<string, any> = {

  // ═══════════════════════════════════════
  //  PICK SINGLE IMAGE — abre explorador
  // ═══════════════════════════════════════

  pickImage: function(callback, options) {
    options = options || {};

    var input = document.createElement("input");
    input.type = "file";
    input.accept = options.accept || "image/*";
    (input as HTMLElement).style.display = "none";

    // No mobile abre câmera + galeria
    if (options.capture) {
      input.capture = "environment";
    }

    input.onchange = function(e) {
      var file = (e.target as HTMLInputElement).files[0];
      if (!file) return;

      // Valida tamanho
      var maxSize = options.maxSize || 10 * 1024 * 1024; // 10MB padrão
      if (file.size > maxSize) {
        App.toast("error", "Arquivo muito grande", "Máximo " + (maxSize / 1024 / 1024) + "MB");
        return;
      }

      // Lê como data URL
      var reader = new FileReader();
      reader.onload = function(ev) {
        callback({
          file: file,
          dataUrl: (ev.target as FileReader).result,
          name: file.name,
          size: file.size,
          type: file.type
        });
      };
      reader.readAsDataURL(file);
    };

    document.body.appendChild(input);
    input.click();

    // Limpa depois
    setTimeout(function() {
      document.body.removeChild(input);
    }, 1000);
  },

  // ═══════════════════════════════════════
  //  PICK MULTIPLE IMAGES
  // ═══════════════════════════════════════

  pickMultipleImages: function(callback, options) {
    options = options || {};

    var input = document.createElement("input");
    input.type = "file";
    input.accept = options.accept || "image/*";
    input.multiple = true;
    (input as HTMLElement).style.display = "none";

    input.onchange = function(e) {
      var files = Array.from((e.target as HTMLInputElement).files || []);
      if (files.length === 0) return;

      var maxFiles = options.maxFiles || 10;
      if (files.length > maxFiles) {
        App.toast("warning", "Muitos arquivos", "Máximo " + maxFiles + " imagens");
        files = files.slice(0, maxFiles);
      }

      var maxSize = options.maxSize || 10 * 1024 * 1024;
      var results = [];
      var loaded = 0;

      files.forEach(function(file, index) {
        if (file.size > maxSize) {
          App.toast("warning", "Pulado", file.name + " é muito grande");
          loaded++;
          if (loaded === files.length) callback(results);
          return;
        }

        var reader = new FileReader();
        reader.onload = function(ev) {
          results.push({
            file: file,
            dataUrl: (ev.target as FileReader).result,
            name: file.name,
            size: file.size,
            type: file.type,
            index: index
          });

          loaded++;
          if (loaded === files.length) {
            // Ordena por índice original
            results.sort(function(a, b) { return a.index - b.index; });
            callback(results);
          }
        };
        reader.readAsDataURL(file);
      });
    };

    document.body.appendChild(input);
    input.click();
    setTimeout(function() { document.body.removeChild(input); }, 1000);
  },

  // ═══════════════════════════════════════
  //  PICK ANY FILE (PDF, ZIP, etc.)
  // ═══════════════════════════════════════

  pickFile: function(callback, options) {
    options = options || {};

    var input = document.createElement("input");
    input.type = "file";
    input.accept = options.accept || "*/*";
    if (options.multiple) input.multiple = true;
    (input as HTMLElement).style.display = "none";

    input.onchange = function(e) {
      var files = Array.from((e.target as HTMLInputElement).files || []);
      if (files.length === 0) return;

      if (options.multiple) {
        callback(files.map(function(f) {
          return { file: f, name: f.name, size: f.size, type: f.type };
        }));
      } else {
        var f = files[0];
        callback({ file: f, name: f.name, size: f.size, type: f.type });
      }
    };

    document.body.appendChild(input);
    input.click();
    setTimeout(function() { document.body.removeChild(input); }, 1000);
  },

  // ═══════════════════════════════════════
  //  SHOW PICKER MODAL (bonito, com preview)
  // ═══════════════════════════════════════

  showPickerModal: function(callback, options) {
    options = options || {};
    var title = options.title || "Selecionar Imagem";

    App.openModal(title, `
      <div>
        <!-- Área de drag & drop -->
        <div id="file-drop-zone" style="
          border: 2px dashed rgba(255,92,77,0.2); border-radius: 20px;
          padding: 40px 20px; text-align: center;
          background: rgba(255,92,77,0.03);
          cursor: pointer; transition: all 0.2s;
          margin-bottom: 16px;
        "
        onclick="FilePicker.pickImage(function(result) {
          FilePicker._showPreview(result, '${callback.toString().replace(/'/g, "\\'")}');
        }, ${JSON.stringify(options).replace(/'/g, "\\'")})"
        ondragover="event.preventDefault(); (this as HTMLElement).style.borderColor ='rgba(255,92,77,0.5)'; (this as HTMLElement).style.background ='rgba(255,92,77,0.08)'"
        ondragleave="(this as HTMLElement).style.borderColor ='rgba(255,92,77,0.2)'; (this as HTMLElement).style.background ='rgba(255,92,77,0.03)'"
        ondrop="event.preventDefault(); (this as HTMLElement).style.borderColor ='rgba(255,92,77,0.2)'; FilePicker._handleDrop(event, '${callback.toString().replace(/'/g, "\\'")}')">

          <div style="width: 80px; height: 80px; border-radius: 24px; background: rgba(255,92,77,0.08); display: flex; align-items: center; justify-content: center; margin: 0 auto 16px;">
            <i class="ph ph-image-square" style="font-size: 36px; color: rgba(255,92,77,0.3);"></i>
          </div>
          <div style="font-size: 16px; font-weight: 700; color: #F4EDE0; margin-bottom: 6px;">
            Clique para escolher ou arraste aqui
          </div>
          <div style="font-size: 12px; color: rgba(244,237,224,0.25);">
            PNG, JPG, GIF, WebP — até ${(options.maxSize || 10*1024*1024) / 1024 / 1024}MB
          </div>
        </div>

        <!-- Botões extras -->
        <div style="display: flex; gap: 10px;">
          <button onclick="FilePicker.pickImage(function(result) { window._filePickerCallback(result); App.closeModal(); }, ${JSON.stringify(options).replace(/'/g, "\\'")})" style="
            flex: 1; padding: 14px; border: 1px solid rgba(255,92,77,0.2);
            border-radius: 14px; background: rgba(255,92,77,0.08);
            color: #FF5C4D; font-family: var(--font-display); font-size: 13px;
            font-weight: 700; cursor: pointer; display: flex; align-items: center;
            justify-content: center; gap: 8px;
          ">
            <i class="ph ph-folder-open" style="font-size: 18px;"></i>
            Explorador de Arquivos
          </button>

          <button onclick="FilePicker.pickImage(function(result) { window._filePickerCallback(result); App.closeModal(); }, { capture: true, ...${JSON.stringify(options).replace(/'/g, "\\'")} })" style="
            flex: 1; padding: 14px; border: 1px solid rgba(59,130,246,0.2);
            border-radius: 14px; background: rgba(59,130,246,0.08);
            color: #3B82F6; font-family: var(--font-display); font-size: 13px;
            font-weight: 700; cursor: pointer; display: flex; align-items: center;
            justify-content: center; gap: 8px;
          ">
            <i class="ph ph-camera" style="font-size: 18px;"></i>
            Tirar Foto
          </button>
        </div>

        <button onclick="App.closeModal()" style="
          width: 100%; padding: 14px; margin-top: 10px; border: none;
          border-radius: 14px; background: rgba(244,237,224,0.05);
          color: rgba(244,237,224,0.3); font-family: var(--font-display);
          font-size: 13px; font-weight: 700; cursor: pointer;
        ">Cancelar</button>
      </div>
    `);

    // Guarda callback
    window._filePickerCallback = callback;
  },

  // ═══════════════════════════════════════
  //  UPLOAD TO SUPABASE STORAGE
  // ═══════════════════════════════════════

  uploadToStorage: function(dataUrl, bucket, path, callback) {
    // Converte data URL pra Blob
    var arr = dataUrl.split(",");
    var mime = arr[0].match(/:(.*?);/)[1];
    var bstr = atob(arr[1]);
    var n = bstr.length;
    var u8arr = new Uint8Array(n);

    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }

    var blob = new Blob([u8arr], { type: mime });

    _sb.storage.from(bucket).upload(path, blob, {
      contentType: mime,
      cacheControl: "3600"
    }).then(function(result) {
      if (result.error) {
        console.warn("[UPLOAD] Erro:", result.error);
        callback(dataUrl); // Fallback: data URL
        return;
      }

      var urlData = _sb.storage.from(bucket).getPublicUrl(path);
      var publicUrl = (urlData && urlData.data && urlData.data.publicUrl) ? urlData.data.publicUrl : dataUrl;
      callback(publicUrl);
    }).catch(function() {
      callback(dataUrl); // Fallback
    });
  },
};