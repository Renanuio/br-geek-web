// ═══════════════════════════════════════════
//  BR-GEEK — chapter-manage (TypeScript)
//  Convertido automaticamente de chapter-manage.js
// ═══════════════════════════════════════════
/// <reference path="./types/global.d.ts" />

// BR-GEEK - CHAPTER MANAGER (com Capa + Contracapa)

// @ts-check
const ChapterManager: Record<string, any> = {
  workId: null,
  work: null,
  chapters: [],
  _pages: [],
  _coverFile: null,
  _backCoverFile: null,

  uid: function() {
    return "ch-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8);
  },

  // ═══════════════════════════════
  //  RENDER PRINCIPAL
  // ═══════════════════════════════

  render: function(workId) {
    this.workId = workId;
    this.chapters = [];
    this._pages = [];
    this._coverFile = null;
    this._backCoverFile = null;

    return `
      <div style="max-width:800px;margin:0 auto;">
        <div style="display:flex;align-items:center;gap:14px;margin-bottom:28px;">
          <button onclick="history.back()" style="width:42px;height:42px;border-radius:12px;border:1px solid rgba(255,255,255,0.08);background:rgba(255,255,255,0.04);color:#fff;cursor:pointer;font-size:18px;display:flex;align-items:center;justify-content:center;">
            <i class="ph ph-arrow-left"></i>
          </button>
          <div>
            <div style="font-size:24px;font-weight:900;color:#fff;">Gerenciar Capitulos</div>
            <div id="cm-work-title" style="font-size:13px;color:rgba(255,255,255,0.35);">Carregando...</div>
          </div>
        </div>

        <div id="cm-work-info" style="background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.08);border-radius:16px;padding:18px;margin-bottom:24px;display:flex;align-items:center;gap:16px;">
          <div style="color:rgba(255,255,255,0.4);font-size:14px;">Carregando...</div>
        </div>

        <button onclick="ChapterManager.showAddForm()" id="cm-add-btn" style="width:100%;padding:18px;border:2px dashed rgba(255,92,77,0.3);border-radius:16px;background:rgba(255,92,77,0.04);color:#FF5C4D;font-size:15px;font-weight:800;cursor:pointer;margin-bottom:24px;display:flex;align-items:center;justify-content:center;gap:10px;">
          <i class="ph ph-plus-circle"></i> Adicionar Novo Capitulo
        </button>

        <div id="cm-add-form" style="display:none;"></div>

        <div style="margin-bottom:12px;display:flex;align-items:center;justify-content:space-between;">
          <div style="font-size:18px;font-weight:800;color:#fff;">Capitulos</div>
          <div id="cm-count" style="font-size:13px;color:rgba(255,255,255,0.3);">0</div>
        </div>

        <div id="cm-chapters-list">
          <div style="text-align:center;padding:30px;color:rgba(255,255,255,0.15);">Carregando...</div>
        </div>

        <div style="height:40px;"></div>
      </div>
    `;
  },

  init: function(workId) {
    this.workId = workId;
    this._pages = [];
    this._coverFile = null;
    this._backCoverFile = null;
    this.loadWork();
    this.loadChapters();
    console.log("[CHAPTERS] Init:", workId);
  },

  // ═══════════════════════════════
  //  CARREGAR DADOS
  // ═══════════════════════════════

  loadWork: function() {
    var self = this;
    if (!this.workId) return;
    _sb.from("works").select("*").eq("id", this.workId).maybeSingle().then(function(r) {
      if (!r.data) return;
      self.work = r.data;
      var t = document.getElementById("cm-work-title");
      if (t) t.textContent = r.data.title || "";
      var info = document.getElementById("cm-work-info");
      if (info) {
        info.innerHTML = '<div style="width:50px;height:70px;border-radius:8px;overflow:hidden;background:rgba(255,255,255,0.05);flex-shrink:0;">' +
          (r.data.cover ? '<img src="' + r.data.cover + '" style="width:100%;height:100%;object-fit:cover;">' : '') + '</div>' +
          '<div style="flex:1;"><div style="font-size:15px;font-weight:800;color:#fff;">' + (r.data.title||"") + '</div>' +
          '<div style="font-size:12px;color:rgba(255,255,255,0.3);margin-top:4px;">' + (r.data.content_type||"") + '</div></div>' +
          '<a href="#/work/' + self.workId + '" style="padding:10px 16px;border-radius:10px;background:rgba(255,92,77,0.1);border:1px solid rgba(255,92,77,0.2);color:#FF5C4D;font-size:12px;font-weight:700;text-decoration:none;white-space:nowrap;">Ver Obra</a>';
      }
    });
  },

  loadChapters: function() {
    var self = this;
    _sb.from("chapters").select("*").eq("work_id", this.workId).order("number", {ascending: true}).then(function(r) {
      self.chapters = r.data || [];
      self.renderChaptersList();
    });
  },

  renderChaptersList: function() {
    var container = document.getElementById("cm-chapters-list");
    var countEl = document.getElementById("cm-count");
    if (!container) return;
    if (countEl) countEl.textContent = this.chapters.length + " capitulos";

    if (this.chapters.length === 0) {
      container.innerHTML = '<div style="text-align:center;padding:50px 20px;"><div style="font-size:15px;font-weight:700;color:rgba(255,255,255,0.2);margin-bottom:6px;">Nenhum capitulo ainda</div><div style="font-size:12px;color:rgba(255,255,255,0.12);">Clique em "Adicionar Novo Capitulo"!</div></div>';
      return;
    }

    container.innerHTML = this.chapters.map(function(ch, i) {
      var pagesCount = (ch.pages && ch.pages.length) || 0;
      return '<div style="background:rgba(255,255,255,0.025);border:1px solid rgba(255,255,255,0.06);border-radius:16px;padding:18px;margin-bottom:10px;display:flex;align-items:center;gap:16px;">' +
        '<div style="width:48px;height:48px;border-radius:14px;background:rgba(255,92,77,0.1);display:flex;align-items:center;justify-content:center;font-size:18px;font-weight:900;color:#FF5C4D;flex-shrink:0;">' + (ch.number || i+1) + '</div>' +
        '<div style="flex:1;min-width:0;"><div style="font-size:15px;font-weight:700;color:#fff;">' + (ch.title || "Capitulo " + (ch.number||i+1)) + (ch.is_vip ? ' <span style="color:#FFD700;font-size:10px;">VIP</span>' : '') + (ch.cover ? ' <span style="color:#2ECC71;font-size:10px;">COM CAPA</span>' : '') + '</div>' +
        '<div style="font-size:12px;color:rgba(255,255,255,0.25);margin-top:4px;">' + pagesCount + ' paginas</div></div>' +
        '<div style="display:flex;gap:8px;flex-shrink:0;">' +
        '<a href="#/reader/' + ch.id + '" style="width:36px;height:36px;border-radius:10px;background:rgba(46,204,113,0.1);color:#2ECC71;display:flex;align-items:center;justify-content:center;text-decoration:none;"><i class="ph ph-play"></i></a>' +
        '<button onclick="ChapterManager.deleteChapter(\'' + ch.id + '\')" style="width:36px;height:36px;border-radius:10px;background:rgba(255,82,82,0.1);color:#FF5252;border:none;cursor:pointer;display:flex;align-items:center;justify-content:center;"><i class="ph ph-trash"></i></button>' +
        '</div></div>';
    }).join("");
  },

  // ═══════════════════════════════
  //  FORMULARIO
  // ═══════════════════════════════

  showAddForm: function() {
    var form = document.getElementById("cm-add-form");
    var btn = document.getElementById("cm-add-btn");
    if (form) {
      (form as HTMLElement).style.display = "block";
      form.innerHTML = this.buildAddForm();
    }
    if (btn) (btn as HTMLElement).style.display = "none";
    var numInput = document.getElementById("cm-ch-number");
    if (numInput) (numInput as HTMLInputElement).value = this.chapters.length + 1;
  },

  hideAddForm: function() {
    var form = document.getElementById("cm-add-form");
    var btn = document.getElementById("cm-add-btn");
    if (form) { (form as HTMLElement).style.display = "none"; form.innerHTML = ""; }
    if (btn) (btn as HTMLElement).style.display = "flex";
    this._pages = [];
    this._coverFile = null;
    this._backCoverFile = null;
  },

  buildAddForm: function() {
    return '<div style="background:rgba(255,92,77,0.04);border:1.5px solid rgba(255,92,77,0.15);border-radius:20px;padding:24px;margin-bottom:24px;">' +

      '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:20px;">' +
      '<div style="font-size:18px;font-weight:800;color:#fff;">Novo Capitulo</div>' +
      '<button onclick="ChapterManager.hideAddForm()" style="width:32px;height:32px;border-radius:10px;border:none;background:rgba(255,255,255,0.06);color:rgba(255,255,255,0.5);cursor:pointer;display:flex;align-items:center;justify-content:center;"><i class="ph ph-x"></i></button>' +
      '</div>' +

      '<div style="display:grid;grid-template-columns:120px 1fr;gap:12px;margin-bottom:16px;">' +
      '<div><div style="font-size:11px;font-weight:700;color:rgba(255,255,255,0.4);margin-bottom:6px;">NUMERO</div>' +
      '<input id="cm-ch-number" type="number" min="1" value="1" style="width:100%;padding:14px;background:rgba(255,255,255,0.05);border:1.5px solid rgba(255,255,255,0.08);border-radius:12px;color:#fff;font-size:15px;outline:none;box-sizing:border-box;"></div>' +
      '<div><div style="font-size:11px;font-weight:700;color:rgba(255,255,255,0.4);margin-bottom:6px;">TITULO</div>' +
      '<input id="cm-ch-title" placeholder="Titulo do capitulo" style="width:100%;padding:14px;background:rgba(255,255,255,0.05);border:1.5px solid rgba(255,255,255,0.08);border-radius:12px;color:#fff;font-size:14px;outline:none;box-sizing:border-box;"></div>' +
      '</div>' +

      '<div style="margin-bottom:16px;"><div style="font-size:11px;font-weight:700;color:rgba(255,255,255,0.4);margin-bottom:6px;">DESCRICAO</div>' +
      '<input id="cm-ch-desc" placeholder="Resumo (opcional)" style="width:100%;padding:14px;background:rgba(255,255,255,0.05);border:1.5px solid rgba(255,255,255,0.08);border-radius:12px;color:#fff;font-size:14px;outline:none;box-sizing:border-box;"></div>' +

      // ═══ CAPA ═══
      '<div style="margin-bottom:14px;">' +
      '<div style="font-size:11px;font-weight:700;color:rgba(255,92,77,0.6);margin-bottom:8px;">CAPA DO LIVRO (quando fechado)</div>' +
      '<div id="cm-cover-dropzone" onclick="document.getElementById(\'cm-cover-input\').click()" style="border:2px dashed rgba(255,92,77,0.25);border-radius:16px;padding:24px;text-align:center;cursor:pointer;background:rgba(255,92,77,0.03);transition:all 0.3s;">' +
      '<div id="cm-cover-preview" style="display:none;">' +
      '<img id="cm-cover-img" style="width:120px;height:160px;object-fit:cover;border-radius:10px;border:2px solid rgba(255,92,77,0.3);">' +
      '<div style="margin-top:8px;font-size:11px;color:#2ECC71;">Capa selecionada</div>' +
      '</div>' +
      '<div id="cm-cover-empty">' +
      '<i class="ph ph-image-square" style="font-size:36px;color:rgba(255,92,77,0.25);"></i>' +
      '<div style="font-size:13px;font-weight:700;color:rgba(255,255,255,0.35);margin-top:8px;">Clique para escolher a capa</div>' +
      '<div style="font-size:11px;color:rgba(255,255,255,0.15);">Aparece no livro 3D fechado</div>' +
      '</div>' +
      '</div>' +
      '<input type="file" id="cm-cover-input" accept="image/*" style="display:none;" onchange="ChapterManager.handleCoverSelect(event)">' +
      '</div>' +

      // ═══ CONTRACAPA ═══
      '<div style="margin-bottom:14px;">' +
      '<div style="font-size:11px;font-weight:700;color:rgba(59,130,246,0.6);margin-bottom:8px;">CONTRACAPA DO LIVRO (quando acabar)</div>' +
      '<div id="cm-back-dropzone" onclick="document.getElementById(\'cm-back-input\').click()" style="border:2px dashed rgba(59,130,246,0.25);border-radius:16px;padding:24px;text-align:center;cursor:pointer;background:rgba(59,130,246,0.03);transition:all 0.3s;">' +
      '<div id="cm-back-preview" style="display:none;">' +
      '<img id="cm-back-img" style="width:120px;height:160px;object-fit:cover;border-radius:10px;border:2px solid rgba(59,130,246,0.3);">' +
      '<div style="margin-top:8px;font-size:11px;color:#2ECC71;">Contracapa selecionada</div>' +
      '</div>' +
      '<div id="cm-back-empty">' +
      '<i class="ph ph-image-square" style="font-size:36px;color:rgba(59,130,246,0.25);"></i>' +
      '<div style="font-size:13px;font-weight:700;color:rgba(255,255,255,0.35);margin-top:8px;">Clique para escolher a contracapa</div>' +
      '<div style="font-size:11px;color:rgba(255,255,255,0.15);">Aparece quando o livro termina</div>' +
      '</div>' +
      '</div>' +
      '<input type="file" id="cm-back-input" accept="image/*" style="display:none;" onchange="ChapterManager.handleBackCoverSelect(event)">' +
      '</div>' +

      // ═══ VIP ═══
      '<div style="display:flex;align-items:center;justify-content:space-between;padding:14px 18px;background:rgba(255,215,0,0.04);border:1px solid rgba(255,215,0,0.1);border-radius:12px;margin-bottom:20px;cursor:pointer;" onclick="this.querySelector(\'input\').click()">' +
      '<div><div style="font-size:13px;font-weight:700;color:#FFD700;">Capitulo VIP</div><div style="font-size:11px;color:rgba(255,255,255,0.3);">So usuarios Premium podem ler</div></div>' +
      '<input type="checkbox" id="cm-ch-vip" style="width:20px;height:20px;accent-color:#FFD700;"></div>' +

      // ═══ PAGINAS ═══
      '<div style="margin-bottom:20px;">' +
      '<div style="font-size:11px;font-weight:700;color:rgba(255,255,255,0.4);margin-bottom:10px;">PAGINAS DO CAPITULO (arraste ou clique)</div>' +
      '<div id="cm-pages-dropzone" style="border:2px dashed rgba(255,92,77,0.2);border-radius:16px;padding:30px;text-align:center;cursor:pointer;background:rgba(255,92,77,0.02);" onclick="ChapterManager.pickPages()" ondragover="event.preventDefault();(this as HTMLElement).style.borderColor =\'#FF5C4D\'" ondragleave="(this as HTMLElement).style.borderColor =\'rgba(255,92,77,0.2)\'" ondrop="event.preventDefault();ChapterManager.handlePagesDrop(event)">' +
      '<div style="width:56px;height:56px;border-radius:16px;background:rgba(255,92,77,0.1);display:flex;align-items:center;justify-content:center;margin:0 auto 14px;"><i class="ph ph-images" style="font-size:28px;color:#FF5C4D;"></i></div>' +
      '<div style="font-size:14px;font-weight:700;color:rgba(255,255,255,0.5);margin-bottom:6px;">Arraste as paginas aqui ou clique</div>' +
      '<div style="font-size:11px;color:rgba(255,255,255,0.2);">PNG, JPG ou WebP - Maximo 5MB cada</div></div>' +
      '<input type="file" id="cm-pages-input" multiple accept="image/*" style="display:none;" onchange="ChapterManager.handlePagesSelect(event)">' +
      '<div id="cm-pages-preview" style="margin-top:14px;"></div></div>' +

      // ═══ BOTOES ═══
      '<div style="display:flex;gap:12px;">' +
      '<button onclick="ChapterManager.hideAddForm()" style="flex:1;padding:16px;border-radius:14px;border:1px solid rgba(255,255,255,0.08);background:rgba(255,255,255,0.03);color:rgba(255,255,255,0.5);font-size:15px;font-weight:700;cursor:pointer;">Cancelar</button>' +
      '<button onclick="ChapterManager.saveChapter()" id="cm-save-btn" style="flex:2;padding:16px;border-radius:14px;border:none;background:linear-gradient(135deg,#FF5C4D,#E04030);color:#fff;font-size:15px;font-weight:800;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px;"><i class="ph ph-upload-simple"></i> Publicar Capitulo</button>' +
      '</div></div>';
  },

  // ═══════════════════════════════
  //  CAPA / CONTRACAPA
  // ═══════════════════════════════

  handleCoverSelect: function(e) {
    var file = (e.target as HTMLInputElement).files && (e.target as HTMLInputElement).files[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      App.toast("warning", "So imagens", "Escolha um arquivo de imagem");
      return;
    }
    this._coverFile = file;
    var url = URL.createObjectURL(file);
    var preview = document.getElementById("cm-cover-preview");
    var img = document.getElementById("cm-cover-img");
    var empty = document.getElementById("cm-cover-empty");
    if (preview) (preview as HTMLElement).style.display = "block";
    if (img) img.src = url;
    if (empty) (empty as HTMLElement).style.display = "none";
    console.log("[CHAPTERS] Capa selecionada:", file.name);
  },

  handleBackCoverSelect: function(e) {
    var file = (e.target as HTMLInputElement).files && (e.target as HTMLInputElement).files[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      App.toast("warning", "So imagens", "Escolha um arquivo de imagem");
      return;
    }
    this._backCoverFile = file;
    var url = URL.createObjectURL(file);
    var preview = document.getElementById("cm-back-preview");
    var img = document.getElementById("cm-back-img");
    var empty = document.getElementById("cm-back-empty");
    if (preview) (preview as HTMLElement).style.display = "block";
    if (img) img.src = url;
    if (empty) (empty as HTMLElement).style.display = "none";
    console.log("[CHAPTERS] Contracapa selecionada:", file.name);
  },

  // ═══════════════════════════════
  //  PAGINAS
  // ═══════════════════════════════

  pickPages: function() {
    var input = document.getElementById("cm-pages-input");
    if (input) input.click();
  },

  handlePagesSelect: function(event) {
    var files = event.target.files;
    if (!files || files.length === 0) return;
    this.processPages(files);
  },

  handlePagesDrop: function(event) {
    event.preventDefault();
    event.stopPropagation();
    var files = event.dataTransfer.files;
    if (!files || files.length === 0) return;
    this.processPages(files);
  },

  processPages: function(files) {
    var self = this;
    Array.from(files).forEach(function(file) {
      if (!file.type.startsWith("image/")) return;
      if (file.size > 5 * 1024 * 1024) {
        App.toast("warning", "Muito grande", file.name + " excede 5MB");
        return;
      }
      self._pages.push(file);
    });
    this.renderPagesPreview();
  },

  renderPagesPreview: function() {
    var container = document.getElementById("cm-pages-preview");
    if (!container) return;
    if (!this._pages || this._pages.length === 0) { container.innerHTML = ""; return; }

    container.innerHTML = '<div style="font-size:13px;font-weight:700;color:rgba(255,255,255,0.5);margin-bottom:10px;">' + this._pages.length + ' paginas <button onclick="ChapterManager.clearPages()" style="margin-left:10px;padding:4px 12px;border-radius:8px;border:1px solid rgba(255,82,82,0.2);background:rgba(255,82,82,0.08);color:#FF5252;font-size:11px;cursor:pointer;">Limpar</button></div>' +
      '<div style="display:flex;gap:8px;overflow-x:auto;padding-bottom:8px;">' +
      this._pages.map(function(file, i) {
        var url = URL.createObjectURL(file);
        return '<div style="position:relative;flex-shrink:0;"><div style="width:70px;height:95px;border-radius:10px;overflow:hidden;border:2px solid rgba(255,255,255,0.08);"><img src="' + url + '" style="width:100%;height:100%;object-fit:cover;"></div>' +
          '<div style="position:absolute;top:-4px;left:-4px;width:20px;height:20px;border-radius:50%;background:#FF5C4D;color:#fff;font-size:10px;font-weight:900;display:flex;align-items:center;justify-content:center;">' + (i+1) + '</div>' +
          '<button onclick="ChapterManager.removePage(' + i + ')" style="position:absolute;top:-4px;right:-4px;width:20px;height:20px;border-radius:50%;border:none;background:#FF5252;color:#fff;font-size:10px;cursor:pointer;display:flex;align-items:center;justify-content:center;">x</button></div>';
      }).join("") + '</div>';
  },

  removePage: function(index) {
    if (this._pages) { this._pages.splice(index, 1); this.renderPagesPreview(); }
  },

  clearPages: function() {
    this._pages = [];
    this.renderPagesPreview();
  },

  // ═══════════════════════════════
  //  SALVAR CAPITULO
  // ═══════════════════════════════

  saveChapter: function() {
    var self = this;
    var number = parseInt((document.getElementById("cm-ch-number") || {}).value) || this.chapters.length + 1;
    var title = (document.getElementById("cm-ch-title") || {}).value || "";
    var desc = (document.getElementById("cm-ch-desc") || {}).value || "";
    var isVip = (document.getElementById("cm-ch-vip") || {}).checked || false;

    if (!this._pages || this._pages.length === 0) {
      App.toast("error", "Sem paginas", "Adicione pelo menos 1 pagina!");
      return;
    }

    var btn = document.getElementById("cm-save-btn");
    if (btn) {
      btn.innerHTML = '<div style="width:18px;height:18px;border:2.5px solid rgba(255,255,255,0.3);border-top-color:#fff;border-radius:50%;animation:spin 0.8s linear infinite;"></div> Enviando capa...';
      (btn as HTMLButtonElement).disabled = true;
    }

    // 1. Upload capa
    this._uploadSingle(this._coverFile, "cover", function(coverUrl) {

      // 2. Upload contracapa
      self._uploadSingle(self._backCoverFile, "backcover", function(backUrl) {

        // 3. Upload paginas
        var urls = [];
        self.uploadAllPages(self._pages, 0, urls, self._pages.length, function(pageUrls) {

          // 4. Salva no banco
          var chapter = {
            id: self.uid(),
            work_id: self.workId,
            title: title.trim(),
            number: number,
            description: desc.trim(),
            pages: pageUrls,
            cover: coverUrl,
            back_cover: backUrl,
            is_vip: isVip,
            views: 0,
            created_at: new Date().toISOString()
          };

          console.log("[CHAPTERS] Salvando capitulo:", chapter);

          _sb.from("chapters").insert(chapter).then(function(r) {
            if (r.error) {
              console.error("[CHAPTERS] Erro SQL:", r.error);
              App.toast("error", "Erro ao salvar", r.error.message);
              if (btn) { btn.innerHTML = 'Tentar novamente'; (btn as HTMLButtonElement).disabled = false; }
              return;
            }

            App.toast("success", "Capitulo publicado!", pageUrls.length + " paginas + capa + contracapa");
            self._pages = [];
            self._coverFile = null;
            self._backCoverFile = null;
            self.hideAddForm();
            self.loadChapters();
          });
        });
      });
    });
  },

  // ═══════════════════════════════
  //  UPLOAD HELPERS
  // ═══════════════════════════════

  _uploadSingle: function(file, label, callback) {
    if (!file) { callback(""); return; }

    var userId = localStorage.getItem("brgeek_user_id") || "anon";
    var fileName = "covers/" + userId + "/" + Date.now() + "-" + label + ".jpg";

    if (_sb.storage && _sb.storage.from) {
      _sb.storage.from("brgeek-uploads").upload(fileName, file, {
        cacheControl: "3600",
        upsert: false,
        contentType: file.type
      }).then(function(r) {
        if (r.error) {
          console.log("[UPLOAD] Storage erro, usando base64:", r.error);
          var reader = new FileReader();
          reader.onload = function(e) { callback(e.target.result); };
          reader.readAsDataURL(file);
          return;
        }
        var urlData = _sb.storage.from("brgeek-uploads").getPublicUrl(fileName);
        var url = "";
        if (urlData && urlData.data && urlData.data.publicUrl) url = urlData.data.publicUrl;
        else if (urlData && urlData.publicUrl) url = urlData.publicUrl;
        console.log("[UPLOAD] " + label + " URL:", url ? "OK" : "fallback");
        callback(url || "");
      }).catch(function(err) {
        console.log("[UPLOAD] Excecao, usando base64:", err);
        var reader = new FileReader();
        reader.onload = function(e) { callback(e.target.result); };
        reader.readAsDataURL(file);
      });
    } else {
      var reader = new FileReader();
      reader.onload = function(e) { callback(e.target.result); };
      reader.readAsDataURL(file);
    }
  },

  uploadAllPages: function(files, index, urls, total, callback) {
    var self = this;
    if (index >= files.length) { callback(urls); return; }

    var file = files[index];
    var btn = document.getElementById("cm-save-btn");
    if (btn) {
      btn.innerHTML = '<div style="width:18px;height:18px;border:2.5px solid rgba(255,255,255,0.3);border-top-color:#fff;border-radius:50%;animation:spin 0.8s linear infinite;"></div> Enviando... (' + (index+1) + '/' + total + ')';
    }

    // Converte pra JPG
    self._convertToJpeg(file).then(function(blob) {
      var userId = localStorage.getItem("brgeek_user_id") || "anon";
      var fileName = "chapters/" + userId + "/" + Date.now() + "-" + index + "-" + Math.random().toString(36).slice(2, 8) + ".jpg";

      if (_sb.storage && _sb.storage.from) {
        _sb.storage.from("brgeek-uploads").upload(fileName, blob, {
          cacheControl: "3600",
          upsert: false,
          contentType: "image/jpeg"
        }).then(function(r) {
          if (r.error) {
            self._toBase64(file, function(b64) {
              urls.push(b64);
              self.uploadAllPages(files, index + 1, urls, total, callback);
            });
            return;
          }
          var urlData = _sb.storage.from("brgeek-uploads").getPublicUrl(fileName);
          var url = "";
          if (urlData && urlData.data && urlData.data.publicUrl) url = urlData.data.publicUrl;
          else if (urlData && urlData.publicUrl) url = urlData.publicUrl;

          if (url) {
            urls.push(url);
            self.uploadAllPages(files, index + 1, urls, total, callback);
          } else {
            self._toBase64(file, function(b64) {
              urls.push(b64);
              self.uploadAllPages(files, index + 1, urls, total, callback);
            });
          }
        }).catch(function() {
          self._toBase64(file, function(b64) {
            urls.push(b64);
            self.uploadAllPages(files, index + 1, urls, total, callback);
          });
        });
      } else {
        self._toBase64(file, function(b64) {
          urls.push(b64);
          self.uploadAllPages(files, index + 1, urls, total, callback);
        });
      }
    });
  },

  _convertToJpeg: function(file) {
    return new Promise(function(resolve) {
      if (file.type === "image/jpeg" || file.type === "image/png") { resolve(file); return; }
      var img = new Image();
      var url = URL.createObjectURL(file);
      img.onload = function() {
        var canvas = document.createElement("canvas");
        canvas.width = img.naturalWidth || img.width;
        canvas.height = img.naturalHeight || img.height;
        canvas.getContext("2d").drawImage(img, 0, 0);
        URL.revokeObjectURL(url);
        canvas.toBlob(function(blob) { resolve(blob || file); }, "image/jpeg", 0.85);
      };
      img.onerror = function() { URL.revokeObjectURL(url); resolve(file); };
      img.src = url;
    });
  },

  _toBase64: function(file, callback) {
    var reader = new FileReader();
    reader.onload = function(e) { callback(e.target.result); };
    reader.readAsDataURL(file);
  },

  // ═══════════════════════════════
  //  DELETAR
  // ═══════════════════════════════

  deleteChapter: function(chapterId) {
    if (!confirm("Deletar este capitulo?")) return;
    var self = this;
    _sb.from("chapters").delete().eq("id", chapterId).then(function(r) {
      if (r.error) { App.toast("error", "Erro", r.error.message); return; }
      App.toast("success", "Deletado!", "Capitulo removido");
      self.loadChapters();
    });
  }
};

console.log("[CHAPTERS] ChapterManager com Capa + Contracapa carregado!");