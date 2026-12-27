// ═══════════════════════════════════════════
//  BR-GEEK — reader (TypeScript)
//  Convertido automaticamente de reader.js
// ═══════════════════════════════════════════
/// <reference path="../types/global.d.ts" />

// ═══════════════════════════════════════
//  BR-GEEK — READER PAGE (com seletor visível)
// ═══════════════════════════════════════

// @ts-check
const ReaderPage: Record<string, any> = {
  chapter: null,
  pages: [],
  currentPage: 0,
  viewMode: "paged",
  showControls: true,

  render(chapterId) {
    return `
      <div class="reader-page" id="reader-page">

        <!-- TOP BAR -->
        <div class="reader-topbar" id="reader-topbar">
          <button class="btn btn-ghost btn-icon" onclick="history.back()">
            <i class="ph ph-arrow-left"></i>
          </button>
          <div style="flex: 1;">
            <div id="reader-title" style="font-size: var(--fs-md); font-weight: 800; color: var(--text-primary);">Carregando...</div>
            <div id="reader-subtitle" style="font-size: var(--fs-xs); color: var(--text-muted);"></div>
          </div>
          <button class="btn btn-ghost btn-icon" id="reader-bookmark-btn" onclick="ReaderPage.toggleBookmark()">
            <i class="ph ph-bookmark"></i>
          </button>
        </div>

        <!-- MODE SELECTOR (sempre visível) -->
        <div id="reader-mode-bar" style="
          display: flex; align-items: center; justify-content: center; gap: 6px;
          padding: 10px 16px; background: rgba(255,255,255,0.03);
          border-bottom: 1px solid rgba(255,255,255,0.06);
          overflow-x: auto; flex-shrink: 0;
        ">
          ${[
            { key: "paged", label: "Normal", icon: "file" },
            { key: "rtl", label: "Manga", icon: "arrow-left" },
            { key: "vertical", label: "Continuo", icon: "arrow-down" },
            { key: "book", label: "Livro 3D", icon: "book-open" },
          ].map(function(mode) {
            return `
              <button
                class="reader-mode-btn"
                data-mode="${mode.key}"
                onclick="ReaderPage.setViewMode('${mode.key}')"
                style="
                  display: flex; align-items: center; gap: 6px;
                  padding: 10px 16px; border-radius: 12px;
                  border: 1.5px solid rgba(255,255,255,0.08);
                  background: transparent;
                  color: rgba(255,255,255,0.35);
                  font-size: 12px; font-weight: 700; cursor: pointer;
                  white-space: nowrap; transition: all 0.2s;
                "
              >
                <i class="ph ph-${mode.icon}" style="font-size: 16px;"></i>
                ${mode.label}
              </button>
            `;
          }).join("")}
        </div>

        <!-- READER CONTAINER -->
        <div class="reader-container" id="reader-container">

          <!-- Paged / RTL Mode -->
          <div class="reader-flip" id="reader-flip">
            <div class="reader-page-base" id="reader-page-base">
              <img id="reader-page-img" src="" alt="Pagina" class="reader-page-image">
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

            <div class="reader-hint" id="reader-hint">
              Arraste ou use as setas
            </div>
          </div>

          <!-- Vertical Mode -->
          <div class="reader-vertical" id="reader-vertical" style="display: none;"></div>

          <!-- BOOK 3D MODE -->
          <div id="reader-book-3d" style="display: none;">
            <style>
              .book-scene {
                perspective: 2000px;
                display: flex;
                justify-content: center;
                align-items: center;
                min-height: 55vh;
                padding: 20px;
              }
              .book-3d {
                position: relative;
                width: 340px;
                height: 480px;
                transform-style: preserve-3d;
                transition: transform 0.8s cubic-bezier(0.4, 0, 0.2, 1);
                transform: rotateY(-20deg) rotateX(3deg);
              }
              .book-3d:hover {
                transform: rotateY(-10deg) rotateX(1deg);
              }
              .book-cover-3d {
                position: absolute;
                width: 100%; height: 100%;
                border-radius: 6px 14px 14px 6px;
                background: linear-gradient(135deg, #1a1a2e, #16213e, #0f3460);
                box-shadow: inset -4px 0 12px rgba(0,0,0,0.3), 12px 12px 35px rgba(0,0,0,0.5);
                display: flex; flex-direction: column; align-items: center; justify-content: center;
                padding: 30px; cursor: pointer;
                transition: all 0.8s cubic-bezier(0.4, 0, 0.2, 1);
                transform-origin: left center;
                z-index: 100; backface-visibility: hidden;
              }
              .book-cover-3d.opened {
                transform: rotateY(-170deg);
                pointer-events: none;
              }
              .book-page-3d {
                position: absolute;
                width: 100%; height: 100%;
                background: #111827;
                border-radius: 3px; overflow: hidden;
                transform-origin: left center;
                transition: transform 0.7s cubic-bezier(0.4, 0, 0.2, 1);
                backface-visibility: hidden;
                border: 1px solid rgba(255,255,255,0.04);
              }
              .book-page-3d.flipped {
                transform: rotateY(-180deg);
              }
              .book-page-3d img {
                width: 100%; height: 100%;
                object-fit: contain; background: #000;
              }
              .book-spine-3d {
                position: absolute;
                left: -2px; top: 0; width: 16px; height: 100%;
                background: linear-gradient(90deg, #080818, #1a1a2e);
                border-radius: 3px 0 0 3px;
                transform: rotateY(90deg) translateZ(8px);
              }
              .book-glow-3d {
                position: absolute;
                top: -25px; left: -25px; right: -25px; bottom: -25px;
                background: radial-gradient(ellipse, rgba(255,92,77,0.05), transparent 70%);
                pointer-events: none; border-radius: 30px;
              }
              .book-particle-3d {
                position: absolute;
                width: 3px; height: 3px; border-radius: 50%;
                background: rgba(255,215,0,0.5);
                pointer-events: none;
                animation: bookParticle3d 2s ease-in-out infinite;
              }
              @keyframes bookParticle3d {
                0% { opacity: 0; transform: translateY(0) scale(0); }
                50% { opacity: 1; transform: translateY(-25px) scale(1); }
                100% { opacity: 0; transform: translateY(-50px) scale(0); }
              }
              .book-nav-3d {
                display: flex; align-items: center; justify-content: center;
                gap: 18px; margin-top: 10px; padding-bottom: 20px;
              }
              .book-nav-btn-3d {
                width: 48px; height: 48px; border-radius: 50%;
                border: 2px solid rgba(255,92,77,0.25);
                background: rgba(255,92,77,0.06);
                color: #FF5C4D; font-size: 18px; cursor: pointer;
                display: flex; align-items: center; justify-content: center;
                transition: all 0.3s;
              }
              .book-nav-btn-3d:hover {
                background: #FF5C4D; color: #fff; transform: scale(1.1);
                box-shadow: 0 8px 25px rgba(255,92,77,0.3);
              }
              .book-counter-3d {
                color: rgba(255,255,255,0.3); font-size: 13px;
                font-weight: 700; min-width: 120px; text-align: center;
              }
            </style>

            <div class="book-scene">
              <div class="book-3d" id="book-3d">
                <div class="book-glow-3d"></div>
                <div class="book-spine-3d"></div>

                <!-- Capa -->
                <div class="book-cover-3d" id="book-cover-3d" onclick="ReaderPage.openBookCover()">
                  <div class="book-particle-3d" style="left:20%;top:20%;animation-delay:0s;"></div>
                  <div class="book-particle-3d" style="left:60%;top:30%;animation-delay:0.4s;"></div>
                  <div class="book-particle-3d" style="left:40%;top:60%;animation-delay:0.8s;"></div>
                  <div class="book-particle-3d" style="left:75%;top:55%;animation-delay:1.2s;"></div>
                  <div class="book-particle-3d" style="left:30%;top:75%;animation-delay:1.6s;"></div>
                  <div class="book-particle-3d" style="left:55%;top:15%;animation-delay:2s;"></div>

                  <div style="width: 100px; height: 140px; border-radius: 10px; overflow: hidden; margin-bottom: 20px; box-shadow: 0 8px 25px rgba(0,0,0,0.4);">
                    <img id="book-3d-cover-img" src="" alt="" style="width: 100%; height: 100%; object-fit: cover;">
                  </div>

                  <div id="book-3d-title" style="font-size: 18px; font-weight: 900; color: #F4EDE0; text-align: center; margin-bottom: 6px;">
                    Carregando...
                  </div>

                  <div id="book-3d-subtitle" style="font-size: 12px; color: rgba(255,255,255,0.35); text-align: center; margin-bottom: 24px;"></div>

                  <div style="
                    padding: 12px 28px; border-radius: 50px;
                    background: linear-gradient(135deg, #FF5C4D, #E04030);
                    color: #fff; font-weight: 800; font-size: 13px;
                    box-shadow: 0 6px 20px rgba(255,92,77,0.4);
                  ">
                    Abrir Livro
                  </div>
                </div>

                <!-- Paginas -->
                <div id="book-3d-pages"></div>
              </div>
            </div>

            <!-- Navegacao do livro -->
            <div class="book-nav-3d">
              <button class="book-nav-btn-3d" onclick="ReaderPage.bookPrev()">
                <i class="ph ph-caret-left"></i>
              </button>
              <div class="book-counter-3d" id="book-3d-counter">Capa</div>
              <button class="book-nav-btn-3d" onclick="ReaderPage.bookNext()">
                <i class="ph ph-caret-right"></i>
              </button>
            </div>
          </div>
        </div>

        <!-- BOTTOM BAR -->
        <div class="reader-bottombar" id="reader-bottombar">
          <div style="margin-bottom: 12px;">
            <div class="progress-bar" style="height: 5px;">
              <div class="progress-fill" id="reader-progress" style="width: 0%; background: var(--accent); transition: width 0.4s ease;"></div>
            </div>
            <div style="display: flex; justify-content: space-between; margin-top: 8px;">
              <span style="font-size: 11px; color: var(--text-muted);" id="reader-percent">0% concluido</span>
              <span style="font-size: 11px; color: var(--text-muted);" id="reader-counter">Pagina 1 de 0</span>
            </div>
          </div>

          <div style="display: flex; align-items: center; justify-content: center; gap: 12px;">
            <button class="reader-nav-btn" onclick="ReaderPage.goToPage(0)">
              <i class="ph ph-skip-back"></i>
            </button>
            <button class="reader-nav-btn" onclick="ReaderPage.prevPage()">
              <i class="ph ph-caret-left"></i>
            </button>
            <div class="reader-page-number" id="reader-page-number">1</div>
            <button class="reader-nav-btn" onclick="ReaderPage.nextPage()">
              <i class="ph ph-caret-right"></i>
            </button>
            <button class="reader-nav-btn" onclick="ReaderPage.goToPage(ReaderPage.pages.length - 1)">
              <i class="ph ph-skip-forward"></i>
            </button>
          </div>
        </div>
      </div>
    `;
  },

   async init(chapterId) {
    if (!chapterId) return;

    try {
      const chapter = await Api.getChapterById(chapterId);
      if (!chapter) return;

      this.chapter = chapter;
      this.pages = chapter.pages || [];
      this.currentPage = 0;
      this._bookPage = -1;

      document.getElementById("reader-title").textContent =
        chapter.title || "Capitulo " + chapter.number;
      document.getElementById("reader-subtitle").textContent =
        chapter.work_title || "";

      // Busca a capa da obra
      this.workCover = "";
      if (chapter.work_id) {
        try {
          const r = await _sb.from("works").select("cover, title").eq("id", chapter.work_id).maybeSingle();
          if (r.data) {
            this.workCover = r.data.cover || "";
          }
        } catch(e) {
          console.log("[READER] Sem capa da obra");
        }
      }

      this.updatePage();
      this.initGestures();

      // Restaura modo salvo
      const savedMode = localStorage.getItem("brgeek_reader_mode") || "paged";
      this.setViewMode(savedMode);

    } catch (error) {
      console.error("[READER] Erro:", error);
    }
  },

  // ═══ SET VIEW MODE (com destaque visual) ═══
  setViewMode(mode) {
    this.viewMode = mode;
    localStorage.setItem("brgeek_reader_mode", mode);

    const flip = document.getElementById("reader-flip");
    const vertical = document.getElementById("reader-vertical");
    const book3d = document.getElementById("reader-book-3d");

    // Esconde tudo
    if (flip) (flip as HTMLElement).style.display = "none";
    if (vertical) (vertical as HTMLElement).style.display = "none";
    if (book3d) (book3d as HTMLElement).style.display = "none";

    // Mostra o modo certo
    if (mode === "vertical") {
      if (vertical) (vertical as HTMLElement).style.display = "block";
      this.renderVertical();
    } else if (mode === "book") {
      if (book3d) (book3d as HTMLElement).style.display = "block";
      this.buildBookPages();
    } else {
      if (flip) (flip as HTMLElement).style.display = "block";
      this.updatePage();
    }

    // Atualiza botoes do seletor
    document.querySelectorAll(".reader-mode-btn").forEach(function(btn) {
      const isActive = btn.dataset.mode === mode;
      (btn as HTMLElement).style.borderColor = isActive ? "#FF5C4D" : "rgba(255,255,255,0.08)";
      (btn as HTMLElement).style.background = isActive ? "rgba(255,92,77,0.1)" : "transparent";
      (btn as HTMLElement).style.color = isActive ? "#FF5C4D" : "rgba(255,255,255,0.35)";
    });

    console.log("[READER] Modo:", mode);
  },

  // ═══ BOOK 3D ═══
    buildBookPages: function() {
    var container = document.getElementById("book-3d-pages");
    if (!container) return;

    var titleEl = document.getElementById("book-3d-title");
    var subEl = document.getElementById("book-3d-subtitle");
    var coverImg = document.getElementById("book-3d-cover-img");

    if (titleEl) titleEl.textContent = (this.chapter && this.chapter.title) || "Capitulo " + (this.chapter && this.chapter.number);
    if (subEl) subEl.textContent = (this.chapter && this.chapter.work_title) || "";

    // Capa do capitulo > Capa da obra > Primeira pagina
    var chapterCover = (this.chapter && this.chapter.cover) || this.workCover || this.pages[0] || "";
    var chapterBack = (this.chapter && this.chapter.back_cover) || "";

    if (coverImg) coverImg.src = chapterCover || "assets/images/placeholder.svg";

    // Fundo da capa com blur
    var coverEl = document.getElementById("book-cover-3d");
    if (coverEl && chapterCover) {
      (coverEl as HTMLElement).style.backgroundImage = "linear-gradient(135deg, rgba(26,26,46,0.85), rgba(15,52,96,0.85)), url('" + chapterCover + "')";
      (coverEl as HTMLElement).style.backgroundSize = "cover";
      (coverEl as HTMLElement).style.backgroundPosition = "center";
    }

    // Paginas
    var pagesHtml = this.pages.map(function(url, i) {
      return '<div class="book-page-3d" id="book-page-3d-' + i + '" style="z-index: ' + (100 - i) + ';">' +
        '<img src="' + url + '" alt="Pagina ' + (i+1) + '">' +
        '</div>';
    }).join("");

    // Contracapa no final
    if (chapterBack) {
      pagesHtml += '<div class="book-page-3d" id="book-page-3d-back" style="z-index: 0;">' +
        '<img src="' + chapterBack + '" alt="Contracapa" style="object-fit:cover;">' +
        '</div>';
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
      if (counter) counter.textContent = "Pagina 1 / " + this.pages.length;

      this._bookTransitionSound();
    }
  },

   bookNext: function() {
    if (this._bookPage === -1) {
      this.openBookCover();
      return;
    }

    // Se chegou na ultima pagina
    if (this._bookPage >= this.pages.length - 1) {
      if (this._hasBackCover && this._bookPage < this.pages.length) {
        var lastPage = document.getElementById("book-page-3d-" + (this.pages.length - 1));
        if (lastPage) {
          lastPage.classList.add("flipped");
          this._bookTransitionSound();
        }
        this._bookPage = this.pages.length;
        var counter = document.getElementById("book-3d-counter");
        if (counter) counter.textContent = "Contracapa";
        App.toast("info", "Fim!", "Voce chegou ao final do capitulo");
      } else {
        App.toast("info", "Fim!", "Ultima pagina do capitulo");
      }
      return;
    }

    var page = document.getElementById("book-page-3d-" + this._bookPage);
    if (page) {
      page.classList.add("flipped");
      this._bookTransitionSound();
    }

    this._bookPage++;
    this.currentPage = this._bookPage;
    this.updatePage();

    var counter = document.getElementById("book-3d-counter");
    if (counter) counter.textContent = "Pagina " + (this._bookPage + 1) + " / " + this.pages.length;
  },

   bookPrev: function() {
    // Volta da contracapa
    if (this._hasBackCover && this._bookPage === this.pages.length) {
      var lastPage = document.getElementById("book-page-3d-" + (this.pages.length - 1));
      if (lastPage) lastPage.classList.remove("flipped");
      this._bookPage = this.pages.length - 1;
      this.currentPage = this._bookPage;
      this.updatePage();
      var counter = document.getElementById("book-3d-counter");
      if (counter) counter.textContent = "Pagina " + (this._bookPage + 1) + " / " + this.pages.length;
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
    if (counter) counter.textContent = "Pagina " + (this._bookPage + 1) + " / " + this.pages.length;
  },

  _bookTransitionSound() {
    const scene = document.querySelector(".book-3d");
    if (scene) {
      (scene as HTMLElement).style.filter = "brightness(1.1)";
      setTimeout(function() { (scene as HTMLElement).style.filter = "brightness(1)"; }, 150);
    }
  },

  // ═══ PAGE NAVIGATION ═══
  nextPage() {
    if (this.viewMode === "book") { this.bookNext(); return; }
    if (this.currentPage < this.pages.length - 1) {
      this.flipTo("next");
    }
  },

  prevPage() {
    if (this.viewMode === "book") { this.bookPrev(); return; }
    if (this.currentPage > 0) {
      this.flipTo("prev");
    }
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
      this.currentPage = index;
      this.updatePage();
      return;
    }

    this.currentPage = index;
    this.updatePage();
  },

  // ═══ FLIP ANIMATION ═══
  flipTo(direction) {
    const outgoing = document.getElementById("reader-page-outgoing");
    const incoming = document.getElementById("reader-page-incoming");
    const outgoingImg = document.getElementById("reader-page-img-out");
    const incomingImg = document.getElementById("reader-page-img-in");

    if (!outgoing || !incoming) {
      // Sem animacao, troca direto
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

  // ═══ UPDATE PAGE ═══
  updatePage() {
    const img = document.getElementById("reader-page-img");
    const pageNumber = document.getElementById("reader-page-number");
    const progress = document.getElementById("reader-progress");
    const percent = document.getElementById("reader-percent");
    const counter = document.getElementById("reader-counter");

    if (img) img.src = this.pages[this.currentPage] || "";
    if (pageNumber) pageNumber.textContent = this.currentPage + 1;

    const pct = this.pages.length > 0
      ? Math.round(((this.currentPage + 1) / this.pages.length) * 100)
      : 0;

    if (progress) (progress as HTMLElement).style.width = pct + "%";
    if (percent) percent.textContent = pct + "% concluido";
    if (counter) counter.textContent = "Pagina " + (this.currentPage + 1) + " de " + this.pages.length;

    this.saveProgress();
  },

  // ═══ GESTURES ═══
  initGestures() {
    const container = document.getElementById("reader-container");
    if (!container) return;

    let startX = 0;
    let startY = 0;

    container.addEventListener("touchstart", function(e) {
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
    }, { passive: true });

    container.addEventListener("touchend", function(e) {
      const dx = e.changedTouches[0].clientX - startX;
      const dy = e.changedTouches[0].clientY - startY;
      const threshold = 50;

      if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > threshold) {
        const isRTL = ReaderPage.viewMode === "rtl";
        if (isRTL) {
          dx > 0 ? ReaderPage.prevPage() : ReaderPage.nextPage();
        } else {
          dx < 0 ? ReaderPage.nextPage() : ReaderPage.prevPage();
        }
      } else if (Math.abs(dx) < 10 && Math.abs(dy) < 10) {
        if (ReaderPage.viewMode !== "book") ReaderPage.toggleControls();
      }
    }, { passive: true });

    document.addEventListener("keydown", function(e) {
      if (ReaderPage.viewMode === "rtl") {
        if (e.key === "ArrowRight") ReaderPage.prevPage();
        if (e.key === "ArrowLeft") ReaderPage.nextPage();
      } else {
        if (e.key === "ArrowRight") ReaderPage.nextPage();
        if (e.key === "ArrowLeft") ReaderPage.prevPage();
      }
    });
  },

  // ═══ UI CONTROLS ═══
  toggleControls() {
    this.showControls = !this.showControls;
    const topbar = document.getElementById("reader-topbar");
    const bottombar = document.getElementById("reader-bottombar");
    const modeBar = document.getElementById("reader-mode-bar");

    if (topbar) topbar.classList.toggle("hidden", !this.showControls);
    if (bottombar) bottombar.classList.toggle("hidden", !this.showControls);
    if (modeBar) (modeBar as HTMLElement).style.display = this.showControls ? "flex" : "none";
  },

  renderVertical() {
    const container = document.getElementById("reader-vertical");
    if (!container) return;

    container.innerHTML = this.pages.map(function(url, i) {
      return '<img src="' + url + '" alt="Pagina ' + (i+1) + '" style="width:100%;max-width:700px;margin:0 auto;display:block;" loading="lazy">';
    }).join("");
  },

  // ═══ BOOKMARK ═══
  toggleBookmark() {
    const btn = document.getElementById("reader-bookmark-btn");
    if (!btn) return;

    btn.classList.toggle("active");
    const isActive = btn.classList.contains("active");

    if (isActive) {
      btn.innerHTML = '<i class="ph ph-bookmark-simple" style="color: var(--accent);"></i>';
      App.toast("success", "Marcador salvo!", "Pagina " + (this.currentPage + 1));
    } else {
      btn.innerHTML = '<i class="ph ph-bookmark"></i>';
    }
  },

  // ═══ SAVE PROGRESS ═══
  saveProgress() {
    if (!this.chapter) return;

    // @ts-check
const progress: Record<string, any> = {
      chapter_id: this.chapter.id,
      work_id: this.chapter.work_id,
      page: this.currentPage,
      total_pages: this.pages.length,
      updated_at: new Date().toISOString(),
    };

    localStorage.setItem("brgeek_progress", JSON.stringify(progress));
  },
};