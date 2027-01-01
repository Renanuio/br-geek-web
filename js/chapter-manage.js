// ═══════════════════════════════════════════════════════════
//  BR-GEEK — CHAPTER MANAGER v2
//  Adaptado para cada tipo: mangá, livro, novel, fanfic...
//  Comics = upload de páginas | Livros = editor de texto
//  + Compartilhar no Feed + Notifica Seguidores
// ═══════════════════════════════════════════════════════════

const ChapterManager = {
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
            <div style="font-size:24px;font-weight:900;color:#fff;">Gerenciar Capítulos</div>
            <div id="cm-work-title" style="font-size:13px;color:rgba(255,255,255,0.35);">Carregando...</div>
          </div>
        </div>

        <div id="cm-work-info" style="background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.08);border-radius:16px;padding:18px;margin-bottom:24px;display:flex;align-items:center;gap:16px;">
          <div style="color:rgba(255,255,255,0.4);font-size:14px;">Carregando...</div>
        </div>

        <button onclick="ChapterManager.showAddForm()" id="cm-add-btn" style="width:100%;padding:18px;border:2px dashed rgba(255,92,77,0.3);border-radius:16px;background:rgba(255,92,77,0.04);color:#FF5C4D;font-size:15px;font-weight:800;cursor:pointer;margin-bottom:24px;display:flex;align-items:center;justify-content:center;gap:10px;transition:all 0.2s;" onmouseover="this.style.background='rgba(255,92,77,0.08)'" onmouseout="this.style.background='rgba(255,92,77,0.04)'">
          <i class="ph ph-plus-circle" style="font-size:20px;"></i> Adicionar Novo Capítulo
        </button>

        <div id="cm-add-form" style="display:none;"></div>

        <div style="margin-bottom:12px;display:flex;align-items:center;justify-content:space-between;">
          <div style="font-size:18px;font-weight:800;color:#fff;">Capítulos</div>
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
  },

  // ═══════════════════════════════
  //  HELPERS DE TIPO
  // ═══════════════════════════════

  _isComic: function() {
    var t = this.work ? this.work.content_type : "manga";
    return ["manga", "manhwa", "manhua", "hq", "webtoon"].indexOf(t) >= 0;
  },

  _isBook: function() {
    var t = this.work ? this.work.content_type : "manga";
    return ["livro", "novel", "lightnovel", "fanfic"].indexOf(t) >= 0;
  },

  _isLightNovel: function() {
    return this.work && this.work.content_type === "lightnovel";
  },

  _getTypeLabel: function() {
    var t = this.work ? this.work.content_type : "manga";
    var labels = {
      manga: "Mangá", manhwa: "Manhwa", manhua: "Manhua", hq: "HQ",
      webtoon: "Webtoon", livro: "Livro", novel: "Novel",
      lightnovel: "Light Novel", fanfic: "Fanfic", anime: "Anime"
    };
    return labels[t] || t;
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
        var typeEmoji = self._isBook() ? "📚" : "📖";
        info.innerHTML = '<div style="width:50px;height:70px;border-radius:8px;overflow:hidden;background:rgba(255,255,255,0.05);flex-shrink:0;">' +
          (r.data.cover ? '<img src="' + r.data.cover + '" style="width:100%;height:100%;object-fit:cover;">' : '') + '</div>' +
          '<div style="flex:1;"><div style="font-size:15px;font-weight:800;color:#fff;">' + (r.data.title || "") + '</div>' +
          '<div style="font-size:12px;color:rgba(255,255,255,0.3);margin-top:4px;">' + typeEmoji + ' ' + self._getTypeLabel() + '</div></div>' +
          '<a href="#/work/' + self.workId + '" style="padding:10px 16px;border-radius:10px;background:rgba(255,92,77,0.1);border:1px solid rgba(255,92,77,0.2);color:#FF5C4D;font-size:12px;font-weight:700;text-decoration:none;white-space:nowrap;">Ver Obra</a>';
      }
    });
  },

  loadChapters: function() {
    var self = this;
    _sb.from("chapters").select("*").eq("work_id", this.workId).order("number", { ascending: true }).then(function(r) {
      self.chapters = r.data || [];
      self.renderChaptersList();
    });
  },

  renderChaptersList: function() {
    var container = document.getElementById("cm-chapters-list");
    var countEl = document.getElementById("cm-count");
    if (!container) return;
    if (countEl) countEl.textContent = this.chapters.length + " capítulos";

    if (this.chapters.length === 0) {
      container.innerHTML = '<div style="text-align:center;padding:50px 20px;"><div style="font-size:48px;margin-bottom:12px;">📝</div><div style="font-size:15px;font-weight:700;color:rgba(255,255,255,0.2);margin-bottom:6px;">Nenhum capítulo ainda</div><div style="font-size:12px;color:rgba(255,255,255,0.12);">Clique em "Adicionar Novo Capítulo"!</div></div>';
      return;
    }

    var isComic = this._isComic();
    container.innerHTML = this.chapters.map(function(ch, i) {
      var pagesCount = (ch.pages && ch.pages.length) || 0;
      var hasText = ch.content && ch.content.length > 10;
      var infoText = isComic ? pagesCount + " páginas" : (hasText ? "Texto" : "Vazio");
      var infoIcon = isComic ? "images" : "text-aa";

      return '<div style="background:rgba(255,255,255,0.025);border:1px solid rgba(255,255,255,0.06);border-radius:16px;padding:18px;margin-bottom:10px;display:flex;align-items:center;gap:16px;transition:background 0.2s;" onmouseover="this.style.background=\'rgba(255,255,255,0.04)\'" onmouseout="this.style.background=\'rgba(255,255,255,0.025)\'">' +
        '<div style="width:48px;height:48px;border-radius:14px;background:rgba(255,92,77,0.1);display:flex;align-items:center;justify-content:center;font-size:18px;font-weight:900;color:#FF5C4D;flex-shrink:0;">' + (ch.number || i + 1) + '</div>' +
        '<div style="flex:1;min-width:0;"><div style="font-size:15px;font-weight:700;color:#fff;display:flex;align-items:center;gap:6px;flex-wrap:wrap;">' + (ch.title || "Capítulo " + (ch.number || i + 1)) + (ch.is_vip ? ' <span style="padding:2px 6px;border-radius:4px;background:rgba(255,215,0,0.15);color:#FFD700;font-size:9px;font-weight:800;">VIP</span>' : '') + (ch.cover ? ' <span style="padding:2px 6px;border-radius:4px;background:rgba(46,204,113,0.1);color:#2ECC71;font-size:9px;font-weight:700;">CAPA</span>' : '') + (hasText && !isComic ? ' <span style="padding:2px 6px;border-radius:4px;background:rgba(74,222,128,0.1);color:#4ADE80;font-size:9px;font-weight:700;">TEXTO</span>' : '') + '</div>' +
        '<div style="font-size:12px;color:rgba(255,255,255,0.25);margin-top:4px;display:flex;align-items:center;gap:10px;"><span><i class="ph ph-' + infoIcon + '" style="font-size:12px;margin-right:3px;"></i>' + infoText + '</span><span><i class="ph ph-eye" style="font-size:12px;margin-right:3px;"></i>' + (ch.views || 0) + '</span></div></div>' +
        '<div style="display:flex;gap:8px;flex-shrink:0;">' +
        '<a href="#/reader/' + ch.id + '" style="width:36px;height:36px;border-radius:10px;background:rgba(46,204,113,0.1);color:#2ECC71;display:flex;align-items:center;justify-content:center;text-decoration:none;" title="Ler"><i class="ph ph-play"></i></a>' +
        '<button onclick="ChapterManager.deleteChapter(\'' + ch.id + '\')" style="width:36px;height:36px;border-radius:10px;background:rgba(255,82,82,0.1);color:#FF5252;border:none;cursor:pointer;display:flex;align-items:center;justify-content:center;" title="Deletar"><i class="ph ph-trash"></i></button>' +
        '</div></div>';
    }).join("");
  },

  // ═══════════════════════════════
  //  FORMULÁRIO — ADAPTA POR TIPO
  // ═══════════════════════════════

  showAddForm: function() {
    var form = document.getElementById("cm-add-form");
    var btn = document.getElementById("cm-add-btn");
    if (form) {
      form.style.display = "block";
      form.innerHTML = this.buildAddForm();
    }
    if (btn) btn.style.display = "none";
    var numInput = document.getElementById("cm-ch-number");
    if (numInput) numInput.value = this.chapters.length + 1;
  },

  hideAddForm: function() {
    var form = document.getElementById("cm-add-form");
    var btn = document.getElementById("cm-add-btn");
    if (form) { form.style.display = "none"; form.innerHTML = ""; }
    if (btn) btn.style.display = "flex";
    this._pages = [];
    this._coverFile = null;
    this._backCoverFile = null;
  },

  buildAddForm: function() {
    var isComic = this._isComic();
    var isBook = this._isBook();
    var isLightNovel = this._isLightNovel();
    var typeLabel = this._getTypeLabel();
    var typeColor = isBook ? "#4ADE80" : "#FF5C4D";

    // ═══ CONTENT AREA — adapta por tipo ═══
    var contentArea = "";

    if (isComic) {
      contentArea = `
        <!-- PÁGINAS (comics) -->
        <div style="margin-bottom:20px;">
          <div style="font-size:11px;font-weight:700;color:rgba(255,255,255,0.4);margin-bottom:10px;display:flex;align-items:center;gap:6px;">
            <i class="ph ph-images" style="color:#FF5C4D;"></i> PÁGINAS DO CAPÍTULO
            <span style="color:rgba(255,255,255,0.15);font-weight:600;">Arraste ou clique</span>
          </div>
          <div id="cm-pages-dropzone" style="border:2px dashed rgba(255,92,77,0.2);border-radius:16px;padding:30px;text-align:center;cursor:pointer;background:rgba(255,92,77,0.02);" onclick="ChapterManager.pickPages()" ondragover="event.preventDefault();this.style.borderColor='#FF5C4D'" ondragleave="this.style.borderColor='rgba(255,92,77,0.2)'" ondrop="event.preventDefault();ChapterManager.handlePagesDrop(event)">
            <div style="width:56px;height:56px;border-radius:16px;background:rgba(255,92,77,0.1);display:flex;align-items:center;justify-content:center;margin:0 auto 14px;"><i class="ph ph-images" style="font-size:28px;color:#FF5C4D;"></i></div>
            <div style="font-size:14px;font-weight:700;color:rgba(255,255,255,0.5);margin-bottom:6px;">Arraste as páginas aqui ou clique</div>
            <div style="font-size:11px;color:rgba(255,255,255,0.2);">PNG, JPG ou WebP — Máximo 5MB cada</div>
          </div>
          <input type="file" id="cm-pages-input" multiple accept="image/*" style="display:none;" onchange="ChapterManager.handlePagesSelect(event)">
          <div id="cm-pages-preview" style="margin-top:14px;"></div>
        </div>
      `;
    }

    if (isBook) {
      var editorLabel = this.work.content_type === "fanfic" ? "Capítulo da Fanfic" :
                        this.work.content_type === "lightnovel" ? "Capítulo da Light Novel" :
                        this.work.content_type === "novel" ? "Capítulo da Novel" : "Capítulo do Livro";

      var illustrationsSection = isLightNovel ? `
        <div style="margin-bottom:20px;">
          <div style="font-size:11px;font-weight:700;color:rgba(255,255,255,0.4);margin-bottom:10px;display:flex;align-items:center;gap:6px;">
            <i class="ph ph-paint-brush" style="color:#F472B6;"></i> ILUSTRAÇÕES
            <span style="color:rgba(255,255,255,0.15);font-weight:600;">Imagens dentro da light novel</span>
          </div>
          <div id="cm-ilustrations" style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px;"></div>
          <button onclick="ChapterManager.pickIllustrations()" style="padding:10px 20px;border-radius:10px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.1);color:#F4EDE0;font-size:12px;font-weight:700;cursor:pointer;display:flex;align-items:center;gap:6px;">
            <i class="ph ph-plus"></i> Adicionar Ilustração
          </button>
        </div>
      ` : "";

      contentArea = `
        <!-- EDITOR DE TEXTO (books/novels) -->
        <div style="margin-bottom:20px;">
          <div style="font-size:11px;font-weight:700;color:rgba(255,255,255,0.4);margin-bottom:10px;display:flex;align-items:center;gap:6px;">
            <i class="ph ph-text-aa" style="color:#4ADE80;"></i> ${editorLabel.toUpperCase()}
          </div>

          <!-- Toolbar -->
          <div style="display:flex;gap:3px;padding:6px 10px;background:rgba(255,255,255,0.02);border:1px solid rgba(255,255,255,0.06);border-radius:12px 12px 0 0;flex-wrap:wrap;">
            ${[
              { cmd: "bold", icon: "text-b", title: "Negrito" },
              { cmd: "italic", icon: "text-italic", title: "Itálico" },
              { cmd: "underline", icon: "text-underline", title: "Sublinhado" },
              { cmd: "insertUnorderedList", icon: "list-bullets", title: "Lista" },
              { cmd: "justifyLeft", icon: "text-align-left", title: "Esquerda" },
              { cmd: "justifyCenter", icon: "text-align-center", title: "Centro" },
              { cmd: "formatBlock:blockquote", icon: "quotes", title: "Citação" },
            ].map(function(b) {
              return '<button onclick="ChapterManager.formatText(\'' + b.cmd + '\')" title="' + b.title + '" style="width:34px;height:34px;border-radius:8px;background:transparent;border:none;color:rgba(255,255,255,0.4);cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:15px;transition:all 0.2s;" onmouseover="this.style.background=\'rgba(255,255,255,0.06)\';this.style.color=\'#F4EDE0\'" onmouseout="this.style.background=\'transparent\';this.style.color=\'rgba(255,255,255,0.4)\'"><i class="ph ph-' + b.icon + '"></i></button>';
            }).join("")}
            <div style="flex:1;"></div>
            <span id="cm-word-count" style="font-size:10px;color:rgba(255,255,255,0.2);display:flex;align-items:center;padding:0 8px;">0 palavras</span>
          </div>

          <!-- Editor -->
          <div id="cm-text-editor" contenteditable="true" style="
            min-height:350px;max-height:600px;overflow-y:auto;padding:20px;
            background:rgba(255,255,255,0.02);border:1px solid rgba(255,255,255,0.06);
            border-top:none;border-radius:0 0 12px 12px;color:#F4EDE0;font-size:15px;
            line-height:1.9;outline:none;font-family:var(--font-display);
          " oninput="ChapterManager.updateWordCount()">
            <span style="color:rgba(255,255,255,0.12);pointer-events:none;">Escreva seu capítulo aqui...</span>
          </div>
        </div>
        ${illustrationsSection}
      `;
    }

    // ═══ FORM COMPLETO ═══
    return `<div style="background:rgba(255,92,77,0.04);border:1.5px solid rgba(255,92,77,0.15);border-radius:20px;padding:24px;margin-bottom:24px;">` +

      // Header
      `<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:20px;">
        <div style="display:flex;align-items:center;gap:8px;">
          <div style="font-size:18px;font-weight:800;color:#fff;">Novo Capítulo</div>
          <span style="padding:3px 10px;border-radius:8px;background:${typeColor}12;color:${typeColor};font-size:10px;font-weight:800;">${typeLabel}</span>
        </div>
        <button onclick="ChapterManager.hideAddForm()" style="width:32px;height:32px;border-radius:10px;border:none;background:rgba(255,255,255,0.06);color:rgba(255,255,255,0.5);cursor:pointer;display:flex;align-items:center;justify-content:center;"><i class="ph ph-x"></i></button>
      </div>` +

      // Número + Título
      `<div style="display:grid;grid-template-columns:120px 1fr;gap:12px;margin-bottom:16px;">
        <div><div style="font-size:11px;font-weight:700;color:rgba(255,255,255,0.4);margin-bottom:6px;">NÚMERO</div>
        <input id="cm-ch-number" type="number" min="1" value="1" style="width:100%;padding:14px;background:rgba(255,255,255,0.05);border:1.5px solid rgba(255,255,255,0.08);border-radius:12px;color:#fff;font-size:15px;font-weight:800;outline:none;box-sizing:border-box;text-align:center;"></div>
        <div><div style="font-size:11px;font-weight:700;color:rgba(255,255,255,0.4);margin-bottom:6px;">TÍTULO</div>
        <input id="cm-ch-title" placeholder="Título do capítulo" style="width:100%;padding:14px;background:rgba(255,255,255,0.05);border:1.5px solid rgba(255,255,255,0.08);border-radius:12px;color:#fff;font-size:14px;outline:none;box-sizing:border-box;"></div>
      </div>` +

      // Descrição
      `<div style="margin-bottom:16px;"><div style="font-size:11px;font-weight:700;color:rgba(255,255,255,0.4);margin-bottom:6px;">NOTA DO AUTOR (opcional)</div>
      <input id="cm-ch-desc" placeholder="Mensagem para os leitores..." style="width:100%;padding:14px;background:rgba(255,255,255,0.05);border:1.5px solid rgba(255,255,255,0.08);border-radius:12px;color:#fff;font-size:14px;outline:none;box-sizing:border-box;"></div>` +

      // ═══ CONTENT AREA (adaptado por tipo) ═══
      contentArea +

      // ═══ CAPA + CONTRACAPA (Livro 3D) ═══
      `<div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:16px;">
        <div>
          <div style="font-size:11px;font-weight:700;color:rgba(255,92,77,0.6);margin-bottom:8px;display:flex;align-items:center;gap:4px;">
            <i class="ph ph-book-bookmark" style="font-size:14px;"></i> CAPA (Livro 3D)
          </div>
          <div id="cm-cover-dropzone" onclick="document.getElementById('cm-cover-input').click()" style="border:2px dashed rgba(255,92,77,0.25);border-radius:14px;padding:20px;text-align:center;cursor:pointer;background:rgba(255,92,77,0.03);transition:all 0.3s;">
            <div id="cm-cover-preview" style="display:none;">
              <img id="cm-cover-img" style="width:100px;height:140px;object-fit:cover;border-radius:10px;border:2px solid rgba(255,92,77,0.3);">
              <div style="margin-top:6px;font-size:10px;color:#2ECC71;">✓ Selecionada</div>
            </div>
            <div id="cm-cover-empty">
              <i class="ph ph-image-square" style="font-size:32px;color:rgba(255,92,77,0.25);"></i>
              <div style="font-size:12px;font-weight:700;color:rgba(255,255,255,0.35);margin-top:6px;">Escolher capa</div>
              <div style="font-size:10px;color:rgba(255,255,255,0.15);">Livro 3D fechado</div>
            </div>
          </div>
          <input type="file" id="cm-cover-input" accept="image/*" style="display:none;" onchange="ChapterManager.handleCoverSelect(event)">
        </div>
        <div>
          <div style="font-size:11px;font-weight:700;color:rgba(59,130,246,0.6);margin-bottom:8px;display:flex;align-items:center;gap:4px;">
            <i class="ph ph-book-bookmark" style="font-size:14px;"></i> CONTRACAPA
          </div>
          <div id="cm-back-dropzone" onclick="document.getElementById('cm-back-input').click()" style="border:2px dashed rgba(59,130,246,0.25);border-radius:14px;padding:20px;text-align:center;cursor:pointer;background:rgba(59,130,246,0.03);transition:all 0.3s;">
            <div id="cm-back-preview" style="display:none;">
              <img id="cm-back-img" style="width:100px;height:140px;object-fit:cover;border-radius:10px;border:2px solid rgba(59,130,246,0.3);">
              <div style="margin-top:6px;font-size:10px;color:#2ECC71;">✓ Selecionada</div>
            </div>
            <div id="cm-back-empty">
              <i class="ph ph-image-square" style="font-size:32px;color:rgba(59,130,246,0.25);"></i>
              <div style="font-size:12px;font-weight:700;color:rgba(255,255,255,0.35);margin-top:6px;">Escolher contracapa</div>
              <div style="font-size:10px;color:rgba(255,255,255,0.15);">Fim do capítulo</div>
            </div>
          </div>
          <input type="file" id="cm-back-input" accept="image/*" style="display:none;" onchange="ChapterManager.handleBackCoverSelect(event)">
        </div>
      </div>` +

      // ═══ VIP ═══
      `<div style="display:flex;align-items:center;justify-content:space-between;padding:14px 18px;background:rgba(255,215,0,0.04);border:1px solid rgba(255,215,0,0.1);border-radius:12px;margin-bottom:16px;cursor:pointer;" onclick="this.querySelector('input').click()">
        <div><div style="font-size:13px;font-weight:700;color:#FFD700;">⭐ Capítulo VIP</div><div style="font-size:11px;color:rgba(255,255,255,0.3);">Só usuários Premium podem ler</div></div>
        <input type="checkbox" id="cm-ch-vip" style="width:20px;height:20px;accent-color:#FFD700;">
      </div>` +

      // ═══ SHARE TO FEED ═══
      `<div style="padding:14px 18px;background:rgba(255,255,255,0.02);border:1px solid rgba(255,255,255,0.06);border-radius:12px;margin-bottom:20px;">
        <label style="display:flex;align-items:center;gap:12px;cursor:pointer;">
          <input type="checkbox" id="cm-share-feed" checked style="display:none;">
          <div id="cm-share-toggle" onclick="document.getElementById('cm-share-feed').checked=!document.getElementById('cm-share-feed').checked;ChapterManager.updateShareToggle();" style="width:48px;height:26px;border-radius:13px;background:#FF5C4D;position:relative;cursor:pointer;transition:all 0.3s;flex-shrink:0;">
            <div id="cm-share-knob" style="width:22px;height:22px;border-radius:50%;background:#fff;position:absolute;top:2px;right:2px;transition:all 0.3s;box-shadow:0 2px 6px rgba(0,0,0,0.2);"></div>
          </div>
          <div>
            <div style="font-size:13px;font-weight:700;color:#F4EDE0;">📢 Compartilhar no Feed</div>
            <div style="font-size:10px;color:rgba(255,255,255,0.25);margin-top:1px;">Publica no feed + notifica seguidores</div>
          </div>
        </label>
      </div>` +

      // ═══ BOTÕES ═══
      `<div style="display:flex;gap:12px;">
        <button onclick="ChapterManager.hideAddForm()" style="flex:1;padding:16px;border-radius:14px;border:1px solid rgba(255,255,255,0.08);background:rgba(255,255,255,0.03);color:rgba(255,255,255,0.5);font-size:15px;font-weight:700;cursor:pointer;">Cancelar</button>
        <button onclick="ChapterManager.saveChapter()" id="cm-save-btn" style="flex:2;padding:16px;border-radius:14px;border:none;background:linear-gradient(135deg,${isBook ? "#4ADE80,#22C55E" : "#FF5C4D,#E04030"});color:#fff;font-size:15px;font-weight:800;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px;">
          <i class="ph ph-upload-simple" style="font-size:18px;"></i> Publicar Capítulo
        </button>
      </div>
    </div>`;
  },

  // ═══════════════════════════════
  //  TEXT EDITOR HELPERS
  // ═══════════════════════════════

  formatText: function(cmd) {
    if (cmd.startsWith("formatBlock:")) {
      document.execCommand("formatBlock", false, cmd.split(":")[1]);
    } else {
      document.execCommand(cmd, false, null);
    }
  },

  updateWordCount: function() {
    var editor = document.getElementById("cm-text-editor");
    var el = document.getElementById("cm-word-count");
    if (!editor || !el) return;
    var words = (editor.innerText || "").trim().split(/\s+/).filter(function(w) { return w.length > 0; });
    el.textContent = words.length + " palavras";
  },

  pickIllustrations: function() {
    var input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.multiple = true;
    input.onchange = function(e) {
      var container = document.getElementById("cm-ilustrations");
      if (!container) return;
      Array.from(e.target.files).forEach(function(file) {
        var reader = new FileReader();
        reader.onload = function(ev) {
          var div = document.createElement("div");
          div.style.cssText = "width:90px;height:120px;border-radius:10px;overflow:hidden;border:1px solid rgba(255,255,255,0.1);position:relative;";
          div.innerHTML = '<img src="' + ev.target.result + '" style="width:100%;height:100%;object-fit:cover;"><button onclick="this.parentElement.remove()" style="position:absolute;top:3px;right:3px;width:20px;height:20px;border-radius:6px;background:rgba(255,92,77,0.8);border:none;color:#fff;cursor:pointer;font-size:9px;display:flex;align-items:center;justify-content:center;"><i class="ph ph-x"></i></button>';
          container.appendChild(div);
        };
        reader.readAsDataURL(file);
      });
    };
    input.click();
  },

  // ═══════════════════════════════
  //  SHARE TO FEED TOGGLE
  // ═══════════════════════════════

  updateShareToggle: function() {
    var checkbox = document.getElementById("cm-share-feed");
    var toggle = document.getElementById("cm-share-toggle");
    var knob = document.getElementById("cm-share-knob");
    if (!checkbox || !toggle || !knob) return;
    if (checkbox.checked) {
      toggle.style.background = "#FF5C4D";
      knob.style.right = "2px";
      knob.style.left = "auto";
    } else {
      toggle.style.background = "rgba(255,255,255,0.1)";
      knob.style.left = "2px";
      knob.style.right = "auto";
    }
  },

  // ═══════════════════════════════
  //  CAPA / CONTRACAPA
  // ═══════════════════════════════

  handleCoverSelect: function(e) {
    var file = e.target.files && e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) { App.toast("warning", "Só imagens", "Escolha um arquivo de imagem"); return; }
    this._coverFile = file;
    var url = URL.createObjectURL(file);
    var preview = document.getElementById("cm-cover-preview");
    var img = document.getElementById("cm-cover-img");
    var empty = document.getElementById("cm-cover-empty");
    if (preview) preview.style.display = "block";
    if (img) img.src = url;
    if (empty) empty.style.display = "none";
  },

  handleBackCoverSelect: function(e) {
    var file = e.target.files && e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) { App.toast("warning", "Só imagens", "Escolha um arquivo de imagem"); return; }
    this._backCoverFile = file;
    var url = URL.createObjectURL(file);
    var preview = document.getElementById("cm-back-preview");
    var img = document.getElementById("cm-back-img");
    var empty = document.getElementById("cm-back-empty");
    if (preview) preview.style.display = "block";
    if (img) img.src = url;
    if (empty) empty.style.display = "none";
  },

  // ═══════════════════════════════
  //  PÁGINAS (comics)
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
      if (file.size > 5 * 1024 * 1024) { App.toast("warning", "Muito grande", file.name + " excede 5MB"); return; }
      self._pages.push(file);
    });
    this.renderPagesPreview();
  },

  renderPagesPreview: function() {
    var container = document.getElementById("cm-pages-preview");
    if (!container) return;
    if (!this._pages || this._pages.length === 0) { container.innerHTML = ""; return; }

    container.innerHTML = '<div style="font-size:13px;font-weight:700;color:rgba(255,255,255,0.5);margin-bottom:10px;">' + this._pages.length + ' páginas <button onclick="ChapterManager.clearPages()" style="margin-left:10px;padding:4px 12px;border-radius:8px;border:1px solid rgba(255,82,82,0.2);background:rgba(255,82,82,0.08);color:#FF5252;font-size:11px;cursor:pointer;">Limpar</button></div>' +
      '<div style="display:flex;gap:8px;overflow-x:auto;padding-bottom:8px;">' +
      this._pages.map(function(file, i) {
        var url = URL.createObjectURL(file);
        return '<div style="position:relative;flex-shrink:0;"><div style="width:70px;height:95px;border-radius:10px;overflow:hidden;border:2px solid rgba(255,255,255,0.08);"><img src="' + url + '" style="width:100%;height:100%;object-fit:cover;"></div>' +
          '<div style="position:absolute;top:-4px;left:-4px;width:20px;height:20px;border-radius:50%;background:#FF5C4D;color:#fff;font-size:10px;font-weight:900;display:flex;align-items:center;justify-content:center;">' + (i + 1) + '</div>' +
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
  //  SALVAR CAPÍTULO
  // ═══════════════════════════════

  saveChapter: async function() {
    var self = this;
    var userId = Api.getUserId();
    if (!userId) { App.toast("error", "Faça login", ""); return; }

    var number = parseInt((document.getElementById("cm-ch-number") || {}).value) || this.chapters.length + 1;
    var title = (document.getElementById("cm-ch-title") || {}).value || "";
    var desc = (document.getElementById("cm-ch-desc") || {}).value || "";
    var isVip = (document.getElementById("cm-ch-vip") || {}).checked || false;
    var shareToFeed = (document.getElementById("cm-share-feed") || {}).checked;

    var isComic = this._isComic();
    var isBook = this._isBook();
    var isLightNovel = this._isLightNovel();

    // Validação por tipo
    if (isComic && (!this._pages || this._pages.length === 0)) {
      App.toast("error", "Sem páginas", "Adicione pelo menos 1 página!");
      return;
    }

    var textContent = "";
    if (isBook) {
      var editor = document.getElementById("cm-text-editor");
      textContent = editor ? editor.innerHTML : "";
      var plainText = editor ? (editor.innerText || "").trim() : "";
      if (plainText.length < 10) {
        App.toast("error", "Texto vazio", "Escreva o conteúdo do capítulo");
        return;
      }
    }

    var btn = document.getElementById("cm-save-btn");
    if (btn) {
      btn.innerHTML = '<div style="width:18px;height:18px;border:2.5px solid rgba(255,255,255,0.3);border-top-color:#fff;border-radius:50%;animation:spin 0.8s linear infinite;"></div> Publicando...';
      btn.disabled = true;
    }

    try {
      // 1. Upload capa + contracapa
      var coverUrl = await this._uploadFile(this._coverFile, "cover");
      var backUrl = await this._uploadFile(this._backCoverFile, "backcover");

      // 2. Upload páginas (só comics)
      var pageUrls = [];
      if (isComic && this._pages.length > 0) {
        for (var i = 0; i < this._pages.length; i++) {
          if (btn) btn.innerHTML = '<div style="width:18px;height:18px;border:2.5px solid rgba(255,255,255,0.3);border-top-color:#fff;border-radius:50%;animation:spin 0.8s linear infinite;"></div> Enviando... (' + (i + 1) + '/' + this._pages.length + ')';
          var pageUrl = await this._uploadFile(this._pages[i], "page-" + i);
          pageUrls.push(pageUrl);
        }
      }

      // 3. Pega ilustrações (light novel)
      var illustrations = [];
      if (isLightNovel) {
        var ilContainer = document.getElementById("cm-ilustrations");
        if (ilContainer) {
          var imgs = ilContainer.querySelectorAll("img");
          for (var j = 0; j < imgs.length; j++) {
            illustrations.push(imgs[j].src);
          }
        }
      }

      // 4. Salva no banco
      var chapter = {
        id: this.uid(),
        work_id: this.workId,
        title: title.trim() || "Capítulo " + number,
        number: number,
        description: desc.trim(),
        pages: pageUrls,
        page_count: pageUrls.length,
        content: textContent,
        cover: coverUrl,
        back_cover: backUrl,
        is_vip: isVip,
        views: 0,
        created_at: new Date().toISOString()
      };

      var result = await _sb.from("chapters").insert(chapter);
      if (result.error) {
        App.toast("error", "Erro ao salvar", result.error.message);
        if (btn) { btn.innerHTML = 'Tentar novamente'; btn.disabled = false; }
        return;
      }

      // 5. Atualiza contagem na obra
      var chapCount = await _sb.from("chapters").select("id", { count: "exact", head: true }).eq("work_id", this.workId);
      await _sb.from("works").update({ chapters_count: chapCount.count || 0, updated_at: new Date().toISOString() }).eq("id", this.workId);

      // 6. Compartilha no Feed
      if (shareToFeed) {
        await this._shareToFeed(userId, chapter, isComic, isBook);
      }

      // 7. Notifica seguidores
      if (typeof Notifications !== "undefined") {
        try {
          var followers = await _sb.from("user_follows").select("follower_id").eq("following_id", userId);
          var workTitle = this.work ? this.work.title : "Obra";
          var workId = this.workId;
          (followers.data || []).forEach(function(f) {
            if (f.follower_id === userId) return;
            Notifications.create({
              user_id: f.follower_id,
              from_user_id: userId,
              type: "chapter",
              title: "Novo capítulo",
              message: "publicou o capítulo " + number + " de <strong>" + workTitle + "</strong>",
              link: "#/work/" + workId,
            });
          });
        } catch(ne) {}
      }

      // 8. XP
      try {
        var profileResult = await _sb.from("profiles").select("xp, chapters_published").eq("id", userId).maybeSingle();
        if (profileResult.data) {
          await _sb.from("profiles").update({
            xp: (profileResult.data.xp || 0) + 15,
            chapters_published: (profileResult.data.chapters_published || 0) + 1,
          }).eq("id", userId);
        }
      } catch(xe) {}

      App.toast("success", "Capítulo publicado! 🎉", (title.trim() || "Capítulo " + number) + " está no ar!");
      this._pages = [];
      this._coverFile = null;
      this._backCoverFile = null;
      this.hideAddForm();
      this.loadChapters();

    } catch (e) {
      console.error("[CM] Erro:", e);
      App.toast("error", "Erro", e.message);
      if (btn) { btn.innerHTML = '<i class="ph ph-upload-simple"></i> Publicar Capítulo'; btn.disabled = false; }
    }
  },

  // ═══════════════════════════════
  //  SHARE TO FEED
  // ═══════════════════════════════

  _shareToFeed: async function(userId, chapter, isComic, isBook) {
    try {
      var profile = await Api.getProfile(userId);
      var workTitle = this.work ? this.work.title : "Obra";
      var typeEmoji = isBook ? "📚" : "📖";
      var typeLabel = this._getTypeLabel();
      var postImage = chapter.cover || (this.work ? this.work.cover : "") || "";
      var postId = "post-" + Date.now() + "-" + Math.random().toString(36).substr(2, 6);

      var content = typeEmoji + " **Novo capítulo disponível!**\n\n" +
        "**" + workTitle + "** — Capítulo " + chapter.number +
        (chapter.title && chapter.title !== "Capítulo " + chapter.number ? ": " + chapter.title : "") +
        "\n\n" + typeLabel +
        (isComic && chapter.page_count ? " • " + chapter.page_count + " páginas" : "") +
        (isBook ? " • Texto" : "");

      await _sb.from("posts").insert({
        id: postId,
        user_id: userId,
        user_name: profile ? profile.name : "Usuário",
        user_avatar: profile ? profile.avatar : "",
        content: content,
        images: postImage ? [postImage] : [],
        video_url: "",
        likes: 0,
        comments: 0,
        created_at: new Date().toISOString(),
      });
    } catch (e) { console.error("[CM] Erro feed:", e); }
  },

  // ═══════════════════════════════
  //  UPLOAD HELPERS
  // ═══════════════════════════════

  _uploadFile: function(file, label) {
    return new Promise(function(resolve) {
      if (!file) { resolve(""); return; }

      var userId = localStorage.getItem("brgeek_user_id") || "anon";
      var fileName = "covers/" + userId + "/" + Date.now() + "-" + label + ".jpg";

      if (_sb.storage && _sb.storage.from) {
        _sb.storage.from("brgeek-uploads").upload(fileName, file, {
          cacheControl: "3600", upsert: false, contentType: file.type
        }).then(function(r) {
          if (r.error) {
            var reader = new FileReader();
            reader.onload = function(e) { resolve(e.target.result); };
            reader.readAsDataURL(file);
            return;
          }
          var urlData = _sb.storage.from("brgeek-uploads").getPublicUrl(fileName);
          var url = "";
          if (urlData && urlData.data && urlData.data.publicUrl) url = urlData.data.publicUrl;
          else if (urlData && urlData.publicUrl) url = urlData.publicUrl;
          resolve(url || "");
        }).catch(function() {
          var reader = new FileReader();
          reader.onload = function(e) { resolve(e.target.result); };
          reader.readAsDataURL(file);
        });
      } else {
        var reader = new FileReader();
        reader.onload = function(e) { resolve(e.target.result); };
        reader.readAsDataURL(file);
      }
    });
  },

  // ═══════════════════════════════
  //  DELETAR
  // ═══════════════════════════════

  deleteChapter: function(chapterId) {
    if (!confirm("Deletar este capítulo?")) return;
    var self = this;
    _sb.from("chapters").delete().eq("id", chapterId).then(function(r) {
      if (r.error) { App.toast("error", "Erro", r.error.message); return; }
      App.toast("success", "Deletado!", "Capítulo removido");
      self.loadChapters();
    });
  }
};

console.log("[CHAPTERS] ChapterManager v2 carregado!");