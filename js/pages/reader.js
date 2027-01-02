// ═══════════════════════════════════════
//  BR-GEEK — READER PAGE v2 (completo)
// ═══════════════════════════════════════

const ReaderPage = {
  chapter: null,
  pages: [],
  currentPage: 0,
  viewMode: "paged",
  showControls: true,
  workCover: "",
  allChapters: [],
  workId: "",
  _bookPage: -1,
  _hasBackCover: false,
  _hideTimer: null,
  _zoom: 1,
  _isFullscreen: false,
  _keyHandler: null,
  _touchStartX: 0,
  _touchStartY: 0,
  _lastTap: 0,

  render(chapterId) {
    return `
      <div class="reader-page" id="reader-page">

        <!-- TOP BAR -->
        <div class="reader-topbar" id="reader-topbar">
          <button class="btn btn-ghost btn-icon" onclick="history.back()">
            <i class="ph ph-arrow-left"></i>
          </button>
          <div style="flex: 1; min-width: 0;">
            <div id="reader-title" style="font-size: var(--fs-md); font-weight: 800; color: var(--text-primary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">Carregando...</div>
            <div id="reader-subtitle" style="font-size: var(--fs-xs); color: var(--text-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;"></div>
          </div>

          <!-- CHAPTER SELECT -->
          <button class="btn btn-ghost btn-icon" onclick="ReaderPage.toggleChapterList()" title="Capítulos">
            <i class="ph ph-list-bullets"></i>
          </button>

          <!-- ZOOM -->
          <button class="btn btn-ghost btn-icon" onclick="ReaderPage.toggleZoom()" title="Zoom">
            <i class="ph ph-magnifying-glass-plus" id="reader-zoom-icon"></i>
          </button>

          <!-- FULLSCREEN -->
          <button class="btn btn-ghost btn-icon" onclick="ReaderPage.toggleFullscreen()" title="Tela cheia">
            <i class="ph ph-corners-out" id="reader-fullscreen-icon"></i>
          </button>

          <!-- BOOKMARK -->
          <button class="btn btn-ghost btn-icon" id="reader-bookmark-btn" onclick="ReaderPage.toggleBookmark()">
            <i class="ph ph-bookmark"></i>
          </button>
        </div>

        <!-- CHAPTER LIST DROPDOWN -->
        <div id="reader-chapter-list" style="
          display: none; position: absolute; top: 60px; right: 10px; left: 10px;
          max-width: 400px; margin: 0 auto; max-height: 400px; overflow-y: auto;
          background: rgba(15,26,48,0.98); backdrop-filter: blur(20px);
          border: 1px solid rgba(244,237,224,0.08); border-radius: 18px;
          z-index: 9999; box-shadow: 0 20px 60px rgba(0,0,0,0.5);
        ">
          <div style="padding: 16px; border-bottom: 1px solid rgba(244,237,224,0.06); font-size: 14px; font-weight: 800; color: #F4EDE0;">
            <i class="ph ph-list-bullets" style="color: #FF5C4D;"></i> Capítulos
          </div>
          <div id="reader-chapter-list-items" style="padding: 8px;"></div>
        </div>

        <!-- MODE SELECTOR -->
        <div id="reader-mode-bar" style="
          display: flex; align-items: center; justify-content: center; gap: 6px;
          padding: 10px 16px; background: rgba(255,255,255,0.03);
          border-bottom: 1px solid rgba(255,255,255,0.06);
          overflow-x: auto; flex-shrink: 0;
        ">
          ${[
            { key: "paged", label: "Normal", icon: "file" },
            { key: "rtl", label: "Mangá", icon: "arrow-left" },
            { key: "vertical", label: "Contínuo", icon: "arrow-down" },
            { key: "book", label: "Livro 3D", icon: "book-open" },
          ].map(function(mode) {
            return `
              <button class="reader-mode-btn" data-mode="${mode.key}"
                onclick="ReaderPage.setViewMode('${mode.key}')"
                style="
                  display: flex; align-items: center; gap: 6px;
                  padding: 10px 16px; border-radius: 12px;
                  border: 1.5px solid rgba(255,255,255,0.08);
                  background: transparent; color: rgba(255,255,255,0.35);
                  font-size: 12px; font-weight: 700; cursor: pointer;
                  white-space: nowrap; transition: all 0.2s;
                ">
                <i class="ph ph-${mode.icon}" style="font-size: 16px;"></i>
                ${mode.label}
              </button>
            `;
          }).join("")}
        </div>

        <!-- READER CONTAINER -->
        <div class="reader-container" id="reader-container">

          <!-- LOADING OVERLAY -->
          <div id="reader-loading" style="
            position: absolute; inset: 0; display: flex; align-items: center;
            justify-content: center; background: rgba(0,0,0,0.8); z-index: 50;
            flex-direction: column; gap: 16px;
          ">
            <div style="width: 48px; height: 48px; border: 3px solid rgba(255,92,77,0.2); border-top-color: #FF5C4D; border-radius: 50%; animation: spin 0.8s linear infinite;"></div>
            <div style="font-size: 13px; color: rgba(255,255,255,0.4);">Carregando capítulo...</div>
          </div>

          <!-- Paged / RTL Mode -->
          <div class="reader-flip" id="reader-flip">
            <div class="reader-page-base" id="reader-page-base">
              <img id="reader-page-img" src="" alt="Página" class="reader-page-image"
                onload="ReaderPage.onImageLoad()" onerror="ReaderPage.onImageError(this)">
              <div id="reader-img-loading" style="
                position: absolute; inset: 0; display: none; align-items: center;
                justify-content: center; background: rgba(0,0,0,0.3);
              ">
                <div style="width: 32px; height: 32px; border: 2px solid rgba(255,92,77,0.2); border-top-color: #FF5C4D; border-radius: 50%; animation: spin 0.8s linear infinite;"></div>
              </div>
            </div>
            <div class="reader-page-outgoing" id="reader-page-outgoing">
              <img id="reader-page-img-out" src="" alt="" class="reader-page-image">
            </div>
            <div class="reader-page-incoming" id="reader-page-incoming">
              <img id="reader-page-img-in" src="" alt="" class="reader-page-image">
            </div>

            <button class="reader-arrow reader-arrow-left" onclick="ReaderPage.prevPage()">
              <i class="ph ph-caret-left"></i>
            </button>
            <button class="reader-arrow reader-arrow-right" onclick="ReaderPage.nextPage()">
              <i class="ph ph-caret-right"></i>
            </button>

            <div class="reader-hint" id="reader-hint">Arraste ou use as setas</div>
          </div>

          <!-- Vertical Mode -->
          <div class="reader-vertical" id="reader-vertical" style="display: none;"></div>

          <!-- BOOK 3D MODE -->
          <div id="reader-book-3d" style="display: none;">
            <style>
              .book-scene { perspective: 2000px; display: flex; justify-content: center; align-items: center; min-height: 55vh; padding: 20px; }
              .book-3d { position: relative; width: 340px; height: 480px; transform-style: preserve-3d; transition: transform 0.8s cubic-bezier(0.4,0,0.2,1); transform: rotateY(-20deg) rotateX(3deg); }
              .book-3d:hover { transform: rotateY(-10deg) rotateX(1deg); }
              .book-cover-3d { position: absolute; width: 100%; height: 100%; border-radius: 6px 14px 14px 6px; background: linear-gradient(135deg,#1a1a2e,#16213e,#0f3460); box-shadow: inset -4px 0 12px rgba(0,0,0,0.3), 12px 12px 35px rgba(0,0,0,0.5); display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 30px; cursor: pointer; transition: all 0.8s cubic-bezier(0.4,0,0.2,1); transform-origin: left center; z-index: 100; backface-visibility: hidden; }
              .book-cover-3d.opened { transform: rotateY(-170deg); pointer-events: none; }
              .book-page-3d { position: absolute; width: 100%; height: 100%; background: #111827; border-radius: 3px; overflow: hidden; transform-origin: left center; transition: transform 0.7s cubic-bezier(0.4,0,0.2,1); backface-visibility: hidden; border: 1px solid rgba(255,255,255,0.04); }
              .book-page-3d.flipped { transform: rotateY(-180deg); }
              .book-page-3d img { width: 100%; height: 100%; object-fit: contain; background: #000; }
              .book-spine-3d { position: absolute; left: -2px; top: 0; width: 16px; height: 100%; background: linear-gradient(90deg,#080818,#1a1a2e); border-radius: 3px 0 0 3px; transform: rotateY(90deg) translateZ(8px); }
              .book-glow-3d { position: absolute; top: -25px; left: -25px; right: -25px; bottom: -25px; background: radial-gradient(ellipse,rgba(255,92,77,0.05),transparent 70%); pointer-events: none; border-radius: 30px; }
              .book-particle-3d { position: absolute; width: 3px; height: 3px; border-radius: 50%; background: rgba(255,215,0,0.5); pointer-events: none; animation: bookParticle3d 2s ease-in-out infinite; }
              @keyframes bookParticle3d { 0%{opacity:0;transform:translateY(0) scale(0)} 50%{opacity:1;transform:translateY(-25px) scale(1)} 100%{opacity:0;transform:translateY(-50px) scale(0)} }
              .book-nav-3d { display: flex; align-items: center; justify-content: center; gap: 18px; margin-top: 10px; padding-bottom: 20px; }
              .book-nav-btn-3d { width: 48px; height: 48px; border-radius: 50%; border: 2px solid rgba(255,92,77,0.25); background: rgba(255,92,77,0.06); color: #FF5C4D; font-size: 18px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.3s; }
              .book-nav-btn-3d:hover { background: #FF5C4D; color: #fff; transform: scale(1.1); box-shadow: 0 8px 25px rgba(255,92,77,0.3); }
              .book-counter-3d { color: rgba(255,255,255,0.3); font-size: 13px; font-weight: 700; min-width: 120px; text-align: center; }
            </style>
            <div class="book-scene">
              <div class="book-3d" id="book-3d">
                <div class="book-glow-3d"></div>
                <div class="book-spine-3d"></div>
                <div class="book-cover-3d" id="book-cover-3d" onclick="ReaderPage.openBookCover()">
                  <div class="book-particle-3d" style="left:20%;top:20%;animation-delay:0s;"></div>
                  <div class="book-particle-3d" style="left:60%;top:30%;animation-delay:0.4s;"></div>
                  <div class="book-particle-3d" style="left:40%;top:60%;animation-delay:0.8s;"></div>
                  <div class="book-particle-3d" style="left:75%;top:55%;animation-delay:1.2s;"></div>
                  <div class="book-particle-3d" style="left:30%;top:75%;animation-delay:1.6s;"></div>
                  <div class="book-particle-3d" style="left:55%;top:15%;animation-delay:2s;"></div>
                  <div style="width:100px;height:140px;border-radius:10px;overflow:hidden;margin-bottom:20px;box-shadow:0 8px 25px rgba(0,0,0,0.4);">
                    <img id="book-3d-cover-img" src="" alt="" style="width:100%;height:100%;object-fit:cover;">
                  </div>
                  <div id="book-3d-title" style="font-size:18px;font-weight:900;color:#F4EDE0;text-align:center;margin-bottom:6px;">Carregando...</div>
                  <div id="book-3d-subtitle" style="font-size:12px;color:rgba(255,255,255,0.35);text-align:center;margin-bottom:24px;"></div>
                  <div style="padding:12px 28px;border-radius:50px;background:linear-gradient(135deg,#FF5C4D,#E04030);color:#fff;font-weight:800;font-size:13px;box-shadow:0 6px 20px rgba(255,92,77,0.4);">Abrir Livro</div>
                </div>
                <div id="book-3d-pages"></div>
              </div>
            </div>
            <div class="book-nav-3d">
              <button class="book-nav-btn-3d" onclick="ReaderPage.bookPrev()"><i class="ph ph-caret-left"></i></button>
              <div class="book-counter-3d" id="book-3d-counter">Capa</div>
              <button class="book-nav-btn-3d" onclick="ReaderPage.bookNext()"><i class="ph ph-caret-right"></i></button>
            </div>
          </div>

          <!-- ZOOM OVERLAY -->
          <div id="reader-zoom-overlay" style="
            display: none; position: absolute; bottom: 20px; left: 50%;
            transform: translateX(-50%); z-index: 60;
            background: rgba(15,26,48,0.95); backdrop-filter: blur(10px);
            border: 1px solid rgba(255,255,255,0.1); border-radius: 16px;
            padding: 10px 16px; display: none; align-items: center; gap: 10px;
          ">
            <button onclick="ReaderPage.adjustZoom(-0.25)" style="width:36px;height:36px;border-radius:10px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.1);color:#F4EDE0;font-size:18px;cursor:pointer;display:flex;align-items:center;justify-content:center;">−</button>
            <span id="reader-zoom-value" style="font-size:13px;font-weight:800;color:#F4EDE0;min-width:50px;text-align:center;">100%</span>
            <button onclick="ReaderPage.adjustZoom(0.25)" style="width:36px;height:36px;border-radius:10px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.1);color:#F4EDE0;font-size:18px;cursor:pointer;display:flex;align-items:center;justify-content:center;">+</button>
            <button onclick="ReaderPage.resetZoom()" style="padding:6px 12px;border-radius:8px;background:rgba(255,92,77,0.1);border:1px solid rgba(255,92,77,0.2);color:#FF5C4D;font-size:11px;font-weight:700;cursor:pointer;margin-left:4px;">Reset</button>
          </div>
        </div>

        <!-- BOTTOM BAR -->
        <div class="reader-bottombar" id="reader-bottombar">
          <div style="margin-bottom: 12px;">
            <div class="progress-bar" style="height: 5px;">
              <div class="progress-fill" id="reader-progress" style="width: 0%; background: var(--accent); transition: width 0.4s ease;"></div>
            </div>
            <div style="display: flex; justify-content: space-between; margin-top: 8px;">
              <span style="font-size: 11px; color: var(--text-muted);" id="reader-percent">0% concluído</span>
              <span style="font-size: 11px; color: var(--text-muted);" id="reader-counter">Página 1 de 0</span>
            </div>
          </div>

          <div style="display: flex; align-items: center; justify-content: center; gap: 8px;">
            <!-- Prev Chapter -->
            <button class="reader-nav-btn" id="reader-prev-chapter" onclick="ReaderPage.goToPrevChapter()" title="Capítulo anterior" style="display:none;">
              <i class="ph ph-skip-back"></i>
            </button>
            <button class="reader-nav-btn" onclick="ReaderPage.goToPage(0)">
              <i class="ph ph-caret-double-left"></i>
            </button>
            <button class="reader-nav-btn" onclick="ReaderPage.prevPage()">
              <i class="ph ph-caret-left"></i>
            </button>
            <div class="reader-page-number" id="reader-page-number">1</div>
            <button class="reader-nav-btn" onclick="ReaderPage.nextPage()">
              <i class="ph ph-caret-right"></i>
            </button>
            <button class="reader-nav-btn" onclick="ReaderPage.goToPage(ReaderPage.pages.length - 1)">
              <i class="ph ph-caret-double-right"></i>
            </button>
            <!-- Next Chapter -->
            <button class="reader-nav-btn" id="reader-next-chapter" onclick="ReaderPage.goToNextChapter()" title="Próximo capítulo" style="display:none;">
              <i class="ph ph-skip-forward"></i>
            </button>
          </div>
        </div>
      </div>
    `;
  },

  // ═══════════════════════════════════════
  //  INIT
  // ═══════════════════════════════════════
  async init(chapterId) {
    if (!chapterId) return;

    // Reset estado
    this._zoom = 1;
    this._bookPage = -1;
    this._hasBackCover = false;
    this.allChapters = [];
    this.workCover = "";

    try {
      // Mostra loading
      var loadingEl = document.getElementById("reader-loading");
      if (loadingEl) loadingEl.style.display = "flex";

      const chapter = await Api.getChapterById(chapterId);
      if (!chapter) {
        if (loadingEl) loadingEl.innerHTML = '<div style="text-align:center;"><div style="font-size:48px;margin-bottom:12px;">😕</div><div style="font-size:16px;color:#F4EDE0;font-weight:800;">Capítulo não encontrado</div></div>';
        return;
      }

      this.chapter = chapter;
      this.pages = chapter.pages || [];
      this.currentPage = 0;
      this.workId = chapter.work_id || "";

      document.getElementById("reader-title").textContent =
        chapter.title || "Capítulo " + chapter.number;
      document.getElementById("reader-subtitle").textContent =
        chapter.work_title || "";

      // Busca capa da obra + lista de capítulos
      if (chapter.work_id) {
        try {
          var workResult = await _sb.from("works").select("cover, title").eq("id", chapter.work_id).maybeSingle();
          if (workResult.data) {
            this.workCover = workResult.data.cover || "";
          }

          // Lista todos os capítulos da obra
          var chaptersResult = await _sb.from("chapters").select("id, number, title").eq("work_id", chapter.work_id).order("number", { ascending: true });
          this.allChapters = chaptersResult.data || [];
          this.renderChapterList();
          this.updateChapterNavButtons();
        } catch(e) {
          console.log("[READER] Sem dados da obra");
        }
      }

      this.updatePage();
      this.initGestures();
      this.preloadImages();

      // Restaura modo salvo
      const savedMode = localStorage.getItem("brgeek_reader_mode") || "paged";
      this.setViewMode(savedMode);

      // Esconde loading
      if (loadingEl) loadingEl.style.display = "none";

      // Auto-hide controles após 4 segundos
      this.startAutoHide();

      // Restaura progresso salvo
      this.restoreProgress(chapterId);

    } catch (error) {
      console.error("[READER] Erro:", error);
    }
  },

  // ═══════════════════════════════════════
  //  IMAGE LOAD/ERROR
  // ═══════════════════════════════════════
  onImageLoad() {
    var loading = document.getElementById("reader-img-loading");
    if (loading) loading.style.display = "none";
  },

  onImageError(img) {
    img.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='600' viewBox='0 0 400 600'%3E%3Crect fill='%231a1a2e' width='400' height='600'/%3E%3Ctext x='50%25' y='45%25' text-anchor='middle' fill='%23555' font-size='48'%3E😕%3C/text%3E%3Ctext x='50%25' y='55%25' text-anchor='middle' fill='%23444' font-size='16'%3EImagem indisponível%3C/text%3E%3C/svg%3E";
  },

  // ═══════════════════════════════════════
  //  PRELOAD IMAGES
  // ═══════════════════════════════════════
  preloadImages() {
    var start = this.currentPage;
    var end = Math.min(start + 3, this.pages.length);
    for (var i = start; i < end; i++) {
      (function(url) {
        var img = new Image();
        img.src = url;
      })(this.pages[i]);
    }
  },

  // ═══════════════════════════════════════
  //  ZOOM
  // ═══════════════════════════════════════
  toggleZoom() {
    var overlay = document.getElementById("reader-zoom-overlay");
    if (!overlay) return;
    var isVisible = overlay.style.display === "flex";
    overlay.style.display = isVisible ? "none" : "flex";
  },

  adjustZoom(delta) {
    this._zoom = Math.max(0.5, Math.min(4, this._zoom + delta));
    this.applyZoom();
  },

  resetZoom() {
    this._zoom = 1;
    this.applyZoom();
  },

  applyZoom() {
    var img = document.getElementById("reader-page-img");
    if (img) {
      img.style.transform = "scale(" + this._zoom + ")";
      img.style.transition = "transform 0.2s ease";
    }
    var val = document.getElementById("reader-zoom-value");
    if (val) val.textContent = Math.round(this._zoom * 100) + "%";
  },

  // ═══════════════════════════════════════
  //  FULLSCREEN
  // ═══════════════════════════════════════
  toggleFullscreen() {
    var page = document.getElementById("reader-page");
    if (!page) return;

    if (!document.fullscreenElement) {
      page.requestFullscreen().then(function() {
        ReaderPage._isFullscreen = true;
        var icon = document.getElementById("reader-fullscreen-icon");
        if (icon) icon.className = "ph ph-corners-in";
      }).catch(function() {});
    } else {
      document.exitFullscreen().then(function() {
        ReaderPage._isFullscreen = false;
        var icon = document.getElementById("reader-fullscreen-icon");
        if (icon) icon.className = "ph ph-corners-out";
      }).catch(function() {});
    }
  },

  // ═══════════════════════════════════════
  //  CHAPTER LIST
  // ═══════════════════════════════════════
  toggleChapterList() {
    var list = document.getElementById("reader-chapter-list");
    if (!list) return;
    list.style.display = list.style.display === "none" ? "block" : "none";
  },

  renderChapterList() {
    var container = document.getElementById("reader-chapter-list-items");
    if (!container || this.allChapters.length === 0) return;

    var currentId = this.chapter ? this.chapter.id : "";

    container.innerHTML = this.allChapters.map(function(ch) {
      var isCurrent = ch.id === currentId;
      return `
        <div onclick="ReaderPage.goToChapter('${ch.id}')"
          style="padding:12px 16px;border-radius:12px;cursor:pointer;display:flex;align-items:center;gap:12px;
          background:${isCurrent ? 'rgba(255,92,77,0.1)' : 'transparent'};
          color:${isCurrent ? '#FF5C4D' : 'rgba(244,237,224,0.6)'};
          margin-bottom:4px;transition:background 0.2s;font-size:13px;font-weight:${isCurrent ? '800' : '600'};"
          onmouseover="if(!${isCurrent}) this.style.background='rgba(244,237,224,0.04)'"
          onmouseout="if(!${isCurrent}) this.style.background='transparent'">
          <span style="font-size:11px;opacity:0.4;min-width:30px;">#${ch.number || '?'}</span>
          <span style="flex:1;">${ch.title || 'Capítulo ' + (ch.number || '?')}</span>
          ${isCurrent ? '<i class="ph ph-check-circle" style="color:#FF5C4D;font-size:16px;"></i>' : ''}
        </div>
      `;
    }).join("");
  },

  goToChapter(chapterId) {
    var list = document.getElementById("reader-chapter-list");
    if (list) list.style.display = "none";
    window.location.hash = "#/reader/" + chapterId;
  },

  // ═══════════════════════════════════════
  //  CHAPTER NAVIGATION (prev/next chapter)
  // ═══════════════════════════════════════
  updateChapterNavButtons() {
    if (!this.chapter || this.allChapters.length === 0) return;

    var currentIdx = -1;
    for (var i = 0; i < this.allChapters.length; i++) {
      if (this.allChapters[i].id === this.chapter.id) {
        currentIdx = i;
        break;
      }
    }

    var prevBtn = document.getElementById("reader-prev-chapter");
    var nextBtn = document.getElementById("reader-next-chapter");

    if (prevBtn) prevBtn.style.display = currentIdx > 0 ? "" : "none";
    if (nextBtn) nextBtn.style.display = currentIdx < this.allChapters.length - 1 ? "" : "none";
  },

  goToPrevChapter() {
    if (!this.chapter || this.allChapters.length === 0) return;
    var currentIdx = this.allChapters.findIndex(function(ch) { return ch.id === ReaderPage.chapter.id; });
    if (currentIdx > 0) {
      window.location.hash = "#/reader/" + this.allChapters[currentIdx - 1].id;
    }
  },

  goToNextChapter() {
    if (!this.chapter || this.allChapters.length === 0) return;
    var currentIdx = this.allChapters.findIndex(function(ch) { return ch.id === ReaderPage.chapter.id; });
    if (currentIdx < this.allChapters.length - 1) {
      window.location.hash = "#/reader/" + this.allChapters[currentIdx + 1].id;
    }
  },

  // ═══════════════════════════════════════
  //  SET VIEW MODE
  // ═══════════════════════════════════════
  setViewMode(mode) {
    this.viewMode = mode;
    localStorage.setItem("brgeek_reader_mode", mode);
    this.resetZoom();

    const flip = document.getElementById("reader-flip");
    const vertical = document.getElementById("reader-vertical");
    const book3d = document.getElementById("reader-book-3d");

    if (flip) flip.style.display = "none";
    if (vertical) vertical.style.display = "none";
    if (book3d) book3d.style.display = "none";

    if (mode === "vertical") {
      if (vertical) vertical.style.display = "block";
      this.renderVertical();
    } else if (mode === "book") {
      if (book3d) book3d.style.display = "block";
      this.buildBookPages();
    } else {
      if (flip) flip.style.display = "block";
      this.updatePage();
    }

    document.querySelectorAll(".reader-mode-btn").forEach(function(btn) {
      const isActive = btn.dataset.mode === mode;
      btn.style.borderColor = isActive ? "#FF5C4D" : "rgba(255,255,255,0.08)";
      btn.style.background = isActive ? "rgba(255,92,77,0.1)" : "transparent";
      btn.style.color = isActive ? "#FF5C4D" : "rgba(255,255,255,0.35)";
    });
  },

  // ═══════════════════════════════════════
  //  BOOK 3D
  // ═══════════════════════════════════════
  buildBookPages() {
    var container = document.getElementById("book-3d-pages");
    if (!container) return;

    var titleEl = document.getElementById("book-3d-title");
    var subEl = document.getElementById("book-3d-subtitle");
    var coverImg = document.getElementById("book-3d-cover-img");

    if (titleEl) titleEl.textContent = (this.chapter && this.chapter.title) || "Capítulo " + (this.chapter && this.chapter.number);
    if (subEl) subEl.textContent = (this.chapter && this.chapter.work_title) || "";

    var chapterCover = (this.chapter && this.chapter.cover) || this.workCover || this.pages[0] || "";
    var chapterBack = (this.chapter && this.chapter.back_cover) || "";

    if (coverImg) coverImg.src = chapterCover || "assets/images/placeholder.svg";

    var coverEl = document.getElementById("book-cover-3d");
    if (coverEl && chapterCover) {
      coverEl.style.backgroundImage = "linear-gradient(135deg, rgba(26,26,46,0.85), rgba(15,52,96,0.85)), url('" + chapterCover + "')";
      coverEl.style.backgroundSize = "cover";
      coverEl.style.backgroundPosition = "center";
    }

    var pagesHtml = this.pages.map(function(url, i) {
      return '<div class="book-page-3d" id="book-page-3d-' + i + '" style="z-index:' + (100 - i) + ';">' +
        '<img src="' + url + '" alt="Página ' + (i + 1) + '">' +
        '</div>';
    }).join("");

    if (chapterBack) {
      pagesHtml += '<div class="book-page-3d" id="book-page-3d-back" style="z-index:0;">' +
        '<img src="' + chapterBack + '" alt="Contracapa" style="object-fit:cover;"></div>';
    }

    container.innerHTML = pagesHtml;
    this._bookPage = -1;
    this._hasBackCover = !!chapterBack;

    var cover = document.getElementById("book-cover-3d");
    if (cover) cover.classList.remove("opened");

    var counter = document.getElementById("book-3d-counter");
    if (counter) counter.textContent = "Capa";
  },

  openBookCover() {
    const cover = document.getElementById("book-cover-3d");
    if (cover && !cover.classList.contains("opened")) {
      cover.classList.add("opened");
      this._bookPage = 0;
      const counter = document.getElementById("book-3d-counter");
      if (counter) counter.textContent = "Página 1 / " + this.pages.length;
    }
  },

  bookNext() {
    if (this._bookPage === -1) { this.openBookCover(); return; }
    if (this._bookPage >= this.pages.length - 1) {
      if (this._hasBackCover && this._bookPage < this.pages.length) {
        var lastPage = document.getElementById("book-page-3d-" + (this.pages.length - 1));
        if (lastPage) lastPage.classList.add("flipped");
        this._bookPage = this.pages.length;
        var counter = document.getElementById("book-3d-counter");
        if (counter) counter.textContent = "Contracapa";
      } else {
        // Oferece próximo capítulo!
        this.showEndOfChapter();
      }
      return;
    }
    var page = document.getElementById("book-page-3d-" + this._bookPage);
    if (page) page.classList.add("flipped");
    this._bookPage++;
    this.currentPage = this._bookPage;
    this.updatePage();
    var counter = document.getElementById("book-3d-counter");
    if (counter) counter.textContent = "Página " + (this._bookPage + 1) + " / " + this.pages.length;
  },

  bookPrev() {
    if (this._hasBackCover && this._bookPage === this.pages.length) {
      var lastPage = document.getElementById("book-page-3d-" + (this.pages.length - 1));
      if (lastPage) lastPage.classList.remove("flipped");
      this._bookPage = this.pages.length - 1;
      this.currentPage = this._bookPage;
      this.updatePage();
      var counter = document.getElementById("book-3d-counter");
      if (counter) counter.textContent = "Página " + (this._bookPage + 1) + " / " + this.pages.length;
      return;
    }
    if (this._bookPage <= 0) {
      var cover = document.getElementById("book-cover-3d");
      if (cover) cover.classList.remove("opened");
      this._bookPage = -1;
      var counter = document.getElementById("book-3d-counter");
      if (counter) counter.textContent = "Capa";
      return;
    }
    this._bookPage--;
    var page = document.getElementById("book-page-3d-" + this._bookPage);
    if (page) page.classList.remove("flipped");
    this.currentPage = this._bookPage;
    this.updatePage();
    var counter = document.getElementById("book-3d-counter");
    if (counter) counter.textContent = "Página " + (this._bookPage + 1) + " / " + this.pages.length;
  },

  // ═══════════════════════════════════════
  //  END OF CHAPTER
  // ═══════════════════════════════════════
  showEndOfChapter() {
    var currentIdx = -1;
    for (var i = 0; i < this.allChapters.length; i++) {
      if (this.allChapters[i].id === this.chapter.id) { currentIdx = i; break; }
    }
    if (typeof DailyChallenges !== "undefined") DailyChallenges.onReadChapter();
if (typeof DailyChallenges !== "undefined") DailyChallenges.onReadPage(); // por página lida

    var hasNext = currentIdx < this.allChapters.length - 1;
    var nextChapter = hasNext ? this.allChapters[currentIdx + 1] : null;

    App.openModal(`
      <div style="text-align:center;padding:10px;">
        <div style="font-size:48px;margin-bottom:16px;">🎉</div>
        <h3 style="font-size:20px;font-weight:900;color:#F4EDE0;margin-bottom:8px;">Capítulo concluído!</h3>
        <p style="color:rgba(244,237,224,0.4);font-size:13px;margin-bottom:24px;">
          Você terminou "${this.chapter.title || 'Capítulo ' + this.chapter.number}"
        </p>
        ${nextChapter ? `
          <button onclick="App.closeModal(); ReaderPage.goToNextChapter();" style="
            width:100%;height:52px;border-radius:14px;background:linear-gradient(135deg,#FF5C4D,#E04030);
            color:#fff;font-family:var(--font-display);font-size:15px;font-weight:800;border:none;cursor:pointer;
            display:flex;align-items:center;justify-content:center;gap:8px;box-shadow:0 8px 25px rgba(255,92,77,0.3);
          ">
            Próximo: ${nextChapter.title || 'Capítulo ' + nextChapter.number} <i class="ph ph-arrow-right"></i>
          </button>
        ` : `
          <p style="color:rgba(244,237,224,0.3);font-size:13px;">Você está em dia! Nenhum próximo capítulo disponível.</p>
        `}
        <button onclick="App.closeModal(); history.back();" style="
          width:100%;height:44px;border-radius:12px;background:rgba(244,237,224,0.05);
          border:1px solid rgba(244,237,224,0.1);color:rgba(244,237,224,0.5);font-size:13px;font-weight:700;
          cursor:pointer;margin-top:10px;font-family:var(--font-display);
        ">Voltar para a obra</button>
      </div>
    `);
  },

  // ═══════════════════════════════════════
  //  PAGE NAVIGATION
  // ═══════════════════════════════════════
  nextPage() {
    if (this.viewMode === "book") { this.bookNext(); return; }
    if (this.currentPage < this.pages.length - 1) {
      this.flipTo("next");
      this.preloadImages();
    } else {
      this.showEndOfChapter();
    }
    this.resetAutoHide();
  },

  prevPage() {
    if (this.viewMode === "book") { this.bookPrev(); return; }
    if (this.currentPage > 0) {
      this.flipTo("prev");
    }
    this.resetAutoHide();
  },

  goToPage(index) {
    if (index < 0 || index >= this.pages.length) return;
    if (this.viewMode === "book") {
      while (this._bookPage < index) {
        const page = document.getElementById("book-page-3d-" + this._bookPage);
        if (page) page.classList.add("flipped");
        this._bookPage++;
      }
      while (this._bookPage > index) {
        this._bookPage--;
        const page = document.getElementById("book-page-3d-" + this._bookPage);
        if (page) page.classList.remove("flipped");
      }
    }
    this.currentPage = index;
    this.updatePage();
  },

  // ═══════════════════════════════════════
  //  FLIP ANIMATION
  // ═══════════════════════════════════════
  flipTo(direction) {
    const outgoing = document.getElementById("reader-page-outgoing");
    const incoming = document.getElementById("reader-page-incoming");
    const outgoingImg = document.getElementById("reader-page-img-out");
    const incomingImg = document.getElementById("reader-page-img-in");

    if (!outgoing || !incoming) {
      this.currentPage = direction === "next" ? this.currentPage + 1 : this.currentPage - 1;
      this.updatePage();
      return;
    }

    const targetPage = direction === "next" ? this.currentPage + 1 : this.currentPage - 1;
    if (targetPage < 0 || targetPage >= this.pages.length) return;

    outgoingImg.src = this.pages[this.currentPage];
    incomingImg.src = this.pages[targetPage];

    outgoing.classList.remove("flip-out-left", "flip-out-right");
    incoming.classList.remove("flip-in-left", "flip-in-right");
    outgoing.offsetHeight;
    incoming.offsetHeight;

    const isRTL = this.viewMode === "rtl";
    const nextDir = isRTL ? "left" : "right";
    const animDir = direction === "next" ? nextDir : (nextDir === "left" ? "right" : "left");

    outgoing.classList.add("flip-out-" + animDir);
    incoming.classList.add("flip-in-" + animDir);

    var self = this;
    setTimeout(function() {
      self.currentPage = targetPage;
      self.updatePage();
      outgoing.classList.remove("flip-out-left", "flip-out-right");
      incoming.classList.remove("flip-in-left", "flip-in-right");
    }, 500);
  },

  // ═══════════════════════════════════════
  //  UPDATE PAGE
  // ═══════════════════════════════════════
  updatePage() {
    const img = document.getElementById("reader-page-img");
    const pageNumber = document.getElementById("reader-page-number");
    const progress = document.getElementById("reader-progress");
    const percent = document.getElementById("reader-percent");
    const counter = document.getElementById("reader-counter");
    const imgLoading = document.getElementById("reader-img-loading");

    if (imgLoading && this.viewMode !== "vertical" && this.viewMode !== "book") {
      imgLoading.style.display = "flex";
    }

    if (img) {
      img.src = this.pages[this.currentPage] || "";
      this.applyZoom();
    }
    if (pageNumber) pageNumber.textContent = this.currentPage + 1;

    const pct = this.pages.length > 0 ? Math.round(((this.currentPage + 1) / this.pages.length) * 100) : 0;
    if (progress) progress.style.width = pct + "%";
    if (percent) percent.textContent = pct + "% concluído";
    if (counter) counter.textContent = "Página " + (this.currentPage + 1) + " de " + this.pages.length;

    this.saveProgress();
  },

  // ═══════════════════════════════════════
  //  GESTURES (corrigido - sem duplicar listeners)
  // ═══════════════════════════════════════
  initGestures() {
    // Remove listener antigo (fix bug!)
    if (this._keyHandler) {
      document.removeEventListener("keydown", this._keyHandler);
    }

    const container = document.getElementById("reader-container");
    if (!container) return;

    var self = this;
    this._touchStartX = 0;
    this._touchStartY = 0;

    container.addEventListener("touchstart", function(e) {
      self._touchStartX = e.touches[0].clientX;
      self._touchStartY = e.touches[0].clientY;
    }, { passive: true });

    container.addEventListener("touchend", function(e) {
      const dx = e.changedTouches[0].clientX - self._touchStartX;
      const dy = e.changedTouches[0].clientY - self._touchStartY;
      const threshold = 50;

      if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > threshold) {
        const isRTL = self.viewMode === "rtl";
        if (isRTL) {
          dx > 0 ? self.prevPage() : self.nextPage();
        } else {
          dx < 0 ? self.nextPage() : self.prevPage();
        }
      } else if (Math.abs(dx) < 10 && Math.abs(dy) < 10) {
        // Double tap to zoom
        var now = Date.now();
        if (now - self._lastTap < 300 && self.viewMode !== "book") {
          // Double tap = toggle zoom
          if (self._zoom > 1) { self.resetZoom(); } else { self._zoom = 2; self.applyZoom(); }
          self._lastTap = 0;
        } else {
          self._lastTap = now;
          // Single tap = toggle controls (with delay)
          setTimeout(function() {
            if (self._lastTap !== 0) {
              if (self.viewMode !== "book") self.toggleControls();
              self._lastTap = 0;
            }
          }, 310);
        }
      }
    }, { passive: true });

    // Keyboard (único listener — fix!)
    this._keyHandler = function(e) {
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;

      if (e.key === "Escape") {
        // Fecha chapter list se aberto
        var cl = document.getElementById("reader-chapter-list");
        if (cl && cl.style.display !== "none") { cl.style.display = "none"; return; }
      }

      if (self.viewMode === "rtl") {
        if (e.key === "ArrowRight") self.prevPage();
        if (e.key === "ArrowLeft") self.nextPage();
      } else {
        if (e.key === "ArrowRight" || e.key === "ArrowDown" || e.key === " ") { e.preventDefault(); self.nextPage(); }
        if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); self.prevPage(); }
      }

      // Zoom com + e -
      if (e.key === "+" || e.key === "=") { self.adjustZoom(0.25); }
      if (e.key === "-") { self.adjustZoom(-0.25); }
      if (e.key === "0") { self.resetZoom(); }

      // Fullscreen com F
      if (e.key === "f" || e.key === "F") { self.toggleFullscreen(); }
    };

    document.addEventListener("keydown", this._keyHandler);
  },

  // ═══════════════════════════════════════
  //  AUTO-HIDE CONTROLS
  // ═══════════════════════════════════════
  startAutoHide() {
    this.resetAutoHide();
  },

  resetAutoHide() {
    if (this._hideTimer) clearTimeout(this._hideTimer);
    // Mostra controles
    if (!this.showControls) this.toggleControls();
    // Esconde após 4s
    var self = this;
    this._hideTimer = setTimeout(function() {
      if (self.showControls && self.viewMode !== "book") {
        self.toggleControls();
      }
    }, 4000);
  },

  // ═══════════════════════════════════════
  //  UI CONTROLS
  // ═══════════════════════════════════════
  toggleControls() {
    this.showControls = !this.showControls;
    const topbar = document.getElementById("reader-topbar");
    const bottombar = document.getElementById("reader-bottombar");
    const modeBar = document.getElementById("reader-mode-bar");

    if (topbar) {
      topbar.style.transform = this.showControls ? "translateY(0)" : "translateY(-100%)";
      topbar.style.opacity = this.showControls ? "1" : "0";
    }
    if (bottombar) {
      bottombar.style.transform = this.showControls ? "translateY(0)" : "translateY(100%)";
      bottombar.style.opacity = this.showControls ? "1" : "0";
    }
    if (modeBar) modeBar.style.display = this.showControls ? "flex" : "none";
  },

  renderVertical() {
    const container = document.getElementById("reader-vertical");
    if (!container) return;
    container.innerHTML = this.pages.map(function(url, i) {
      return '<img src="' + url + '" alt="Página ' + (i + 1) + '" style="width:100%;max-width:700px;margin:0 auto;display:block;" loading="lazy">';
    }).join("");
  },

  // ═══════════════════════════════════════
  //  BOOKMARK
  // ═══════════════════════════════════════
  toggleBookmark() {
    const btn = document.getElementById("reader-bookmark-btn");
    if (!btn) return;
    btn.classList.toggle("active");
    const isActive = btn.classList.contains("active");
    if (isActive) {
      btn.innerHTML = '<i class="ph ph-bookmark-simple" style="color: var(--accent);"></i>';
      App.toast("success", "Marcador salvo!", "Página " + (this.currentPage + 1));
      this.saveBookmark();
    } else {
      btn.innerHTML = '<i class="ph ph-bookmark"></i>';
    }
  },

  saveBookmark() {
    if (!this.chapter) return;
    var bookmarks = JSON.parse(localStorage.getItem("brgeek_bookmarks") || "{}");
    bookmarks[this.chapter.work_id || this.chapter.id] = {
      chapter_id: this.chapter.id,
      page: this.currentPage,
      saved_at: new Date().toISOString(),
    };
    localStorage.setItem("brgeek_bookmarks", JSON.stringify(bookmarks));
  },

  // ═══════════════════════════════════════
  //  SAVE/RESTORE PROGRESS (localStorage + banco)
  // ═══════════════════════════════════════
  saveProgress() {
    if (!this.chapter) return;

    const progress = {
      chapter_id: this.chapter.id,
      work_id: this.chapter.work_id,
      page: this.currentPage,
      total_pages: this.pages.length,
      updated_at: new Date().toISOString(),
    };

    localStorage.setItem("brgeek_progress", JSON.stringify(progress));

    // Salva no banco também (silenciosamente)
    try {
      var userId = Api.getUserId();
      if (userId && typeof _sb !== "undefined") {
        _sb.from("reading_progress").upsert({
          id: userId + "_" + (this.chapter.work_id || ""),
          user_id: userId,
          work_id: this.chapter.work_id || "",
          chapter_id: this.chapter.id,
          page: this.currentPage,
          total_pages: this.pages.length,
          updated_at: new Date().toISOString(),
        }).then(function() {}).catch(function() {});
      }
    } catch(e) {}
  },

  restoreProgress(chapterId) {
    try {
      var saved = localStorage.getItem("brgeek_progress");
      if (saved) {
        var progress = JSON.parse(saved);
        if (progress.chapter_id === chapterId && progress.page > 0 && progress.page < this.pages.length) {
          this.currentPage = progress.page;
          this.updatePage();
          App.toast("info", "Progresso restaurado", "Continuando da página " + (progress.page + 1));
        }
      }
    } catch(e) {}
  },
};