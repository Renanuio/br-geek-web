// ═══════════════════════════════════════════
//  BR-GEEK — book-animator (TypeScript)
//  Convertido automaticamente de book-animator.js
// ═══════════════════════════════════════════
/// <reference path="./types/global.d.ts" />

// ═══════════════════════════════════════════════════════════════
//  BR-GEEK — BOOK ANIMATOR (Livro 3D com conteúdo do banco)
// ═══════════════════════════════════════════════════════════════

// @ts-check
const BookAnimator: Record<string, any> = {

  // ═══ ABRE O LIVRO COM ANIMAÇÃO ═══
  async openBook(episodeId) {
    // Puxa o conteúdo do banco
    const { data: episode } = await _sb
      .from("episodes")
      .select("*")
      .eq("id", episodeId)
      .single();

    if (!episode) return;

    // Puxa as páginas
    const { data: pages } = await _sb
      .from("episode_pages")
      .select("*")
      .eq("episode_id", episodeId)
      .order("page_number", { ascending: true });

    const pageList = pages || [];

    // Abre o modal com o livro
    App.openModal("Lendo " + (episode.title || ""), `
      <style>
        /* ═══ LIVRO 3D ═══ */
        .book-scene {
          perspective: 2000px;
          display: flex;
          justify-content: center;
          align-items: center;
          min-height: 500px;
          padding: 20px;
        }

        .book-3d {
          position: relative;
          width: 420px;
          height: 580px;
          transform-style: preserve-3d;
          transition: transform 1.2s cubic-bezier(0.4, 0, 0.2, 1);
          transform: rotateY(-30deg) rotateX(5deg);
        }

        .book-3d:hover {
          transform: rotateY(-15deg) rotateX(2deg);
        }

        /* Capa */
        .book-cover {
          position: absolute;
          width: 100%;
          height: 100%;
          border-radius: 8px 16px 16px 8px;
          background: linear-gradient(135deg, #1a1a2e, #16213e, #0f3460);
          box-shadow:
            inset -5px 0 15px rgba(0,0,0,0.3),
            15px 15px 40px rgba(0,0,0,0.5);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 40px 30px;
          cursor: pointer;
          transition: all 0.6s;
          transform-origin: left center;
          z-index: 10;
          backface-visibility: hidden;
        }

        .book-cover.opened {
          transform: rotateY(-160deg);
          pointer-events: none;
        }

        /* Páginas */
        .book-pages {
          position: absolute;
          width: 100%;
          height: 100%;
          transform-style: preserve-3d;
        }

        .book-page {
          position: absolute;
          width: 100%;
          height: 100%;
          background: #1a1a2e;
          border-radius: 4px;
          padding: 30px;
          box-sizing: border-box;
          transform-origin: left center;
          transition: transform 0.8s cubic-bezier(0.4, 0, 0.2, 1);
          backface-visibility: hidden;
          overflow: hidden;
          border: 1px solid rgba(255,255,255,0.05);
        }

        .book-page.flipped {
          transform: rotateY(-180deg);
        }

        .book-page img {
          width: 100%;
          height: 100%;
          object-fit: contain;
          border-radius: 8px;
        }

        .book-page .page-text {
          color: #F4EDE0;
          font-size: 15px;
          line-height: 1.8;
          font-family: var(--font-body);
          overflow-y: auto;
          height: 100%;
        }

        /* Lombo do livro */
        .book-spine {
          position: absolute;
          left: -2px;
          top: 0;
          width: 20px;
          height: 100%;
          background: linear-gradient(90deg, #0a0a1a, #1a1a2e);
          border-radius: 4px 0 0 4px;
          transform: rotateY(90deg) translateZ(10px);
        }

        /* Navegação */
        .book-nav {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 20px;
          margin-top: 24px;
        }

        .book-nav-btn {
          width: 50px;
          height: 50px;
          border-radius: 50%;
          border: 2px solid rgba(255,92,77,0.3);
          background: rgba(255,92,77,0.08);
          color: #FF5C4D;
          font-size: 20px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.3s;
        }

        .book-nav-btn:hover {
          background: #FF5C4D;
          color: #fff;
          transform: scale(1.1);
          box-shadow: 0 8px 25px rgba(255,92,77,0.3);
        }

        .book-page-counter {
          color: rgba(255,255,255,0.3);
          font-size: 13px;
          font-weight: 700;
          min-width: 80px;
          text-align: center;
        }

        /* Partículas mágicas */
        .book-particle {
          position: absolute;
          width: 4px;
          height: 4px;
          border-radius: 50%;
          background: rgba(255,215,0,0.6);
          pointer-events: none;
          animation: bookParticle 2s ease-in-out infinite;
        }

        @keyframes bookParticle {
          0% { opacity: 0; transform: translateY(0) scale(0); }
          50% { opacity: 1; transform: translateY(-30px) scale(1); }
          100% { opacity: 0; transform: translateY(-60px) scale(0); }
        }

        /* Glow */
        .book-glow {
          position: absolute;
          top: -20px;
          left: -20px;
          right: -20px;
          bottom: -20px;
          background: radial-gradient(ellipse, rgba(255,92,77,0.06), transparent 70%);
          pointer-events: none;
          border-radius: 30px;
        }
      </style>

      <div>
        <div class="book-scene">
          <div class="book-3d" id="book-3d">
            <!-- Glow -->
            <div class="book-glow"></div>

            <!-- Lombo -->
            <div class="book-spine"></div>

            <!-- Capa -->
            <div class="book-cover" id="book-cover" onclick="BookAnimator.openCover()">
              <!-- Partículas -->
              ${Array.from({length: 8}).map((_, i) => `
                <div class="book-particle" style="
                  left: ${20 + Math.random() * 60}%;
                  top: ${20 + Math.random() * 60}%;
                  animation-delay: ${i * 0.3}s;
                  animation-duration: ${1.5 + Math.random() * 1.5}s;
                "></div>
              `).join("")}

              <!-- Imagem da capa -->
              <div style="width: 120px; height: 160px; border-radius: 12px; overflow: hidden; margin-bottom: 24px; box-shadow: 0 10px 30px rgba(0,0,0,0.4);">
                <img src="${Utils.safeImage(episode.cover_image || "")}" alt=""
                  style="width: 100%; height: 100%; object-fit: cover;">
              </div>

              <!-- Título -->
              <div style="font-family: var(--font-display); font-size: 22px; font-weight: 900; color: #F4EDE0; text-align: center; margin-bottom: 8px; text-shadow: 0 2px 10px rgba(0,0,0,0.3);">
                ${Utils.escapeHtml(episode.title || "Sem título")}
              </div>

              <!-- Subtítulo -->
              <div style="font-size: 13px; color: rgba(255,255,255,0.4); text-align: center; margin-bottom: 30px;">
                ${Utils.escapeHtml(episode.description || "")}
              </div>

              <!-- Botão abrir -->
              <div style="
                padding: 14px 32px; border-radius: 50px;
                background: linear-gradient(135deg, #FF5C4D, #E04030);
                color: #fff; font-weight: 800; font-size: 14px;
                box-shadow: 0 8px 25px rgba(255,92,77,0.4);
                animation: pulse 2s infinite;
              ">
                📖 Abrir Livro
              </div>
            </div>

            <!-- Páginas -->
            <div class="book-pages" id="book-pages">
              ${pageList.map((page, i) => `
                <div class="book-page" id="book-page-${i}" style="z-index: ${pageList.length - i};">
                  ${page.image_url ? `
                    <img src="${Utils.safeImage(page.image_url)}" alt="Página ${page.page_number}">
                  ` : `
                    <div class="page-text">
                      ${Utils.escapeHtml(page.content || "").replace(/\n/g, "<br>")}
                    </div>
                  `}
                </div>
              `).join("")}
            </div>
          </div>
        </div>

        <!-- Navegação -->
        <div class="book-nav">
          <button class="book-nav-btn" onclick="BookAnimator.prevPage()">
            <i class="ph ph-caret-left"></i>
          </button>
          <div class="book-page-counter" id="book-counter">
            Capa
          </div>
          <button class="book-nav-btn" onclick="BookAnimator.nextPage()">
            <i class="ph ph-caret-right"></i>
          </button>
        </div>
      </div>
    `);

    // Salva o estado
    this._pages = pageList;
    this._currentPage = -1; // -1 = capa fechada
    this._totalPages = pageList.length;
  },

  // ═══ ABRE A CAPA ═══
  openCover() {
    const cover = document.getElementById("book-cover");
    if (cover && !cover.classList.contains("opened")) {
      cover.classList.add("opened");

      // Som de abrir livro (opcional)
      // this.playSound("book-open");

      // Atualiza contador
      this._currentPage = 0;
      const counter = document.getElementById("book-counter");
      if (counter) counter.textContent = `Página 1 / ${this._totalPages}`;
    }
  },

  // ═══ PRÓXIMA PÁGINA ═══
  nextPage() {
    if (this._currentPage === -1) {
      this.openCover();
      return;
    }

    if (this._currentPage >= this._totalPages - 1) {
      App.toast("info", "Fim!", "Você chegou na última página");
      return;
    }

    const page = document.getElementById(`book-page-${this._currentPage}`);
    if (page) {
      page.classList.add("flipped");

      // Efeito de sombra na página virando
      (page as HTMLElement).style.boxShadow = "-10px 0 30px rgba(0,0,0,0.3)";
    }

    this._currentPage++;
    const counter = document.getElementById("book-counter");
    if (counter) counter.textContent = `Página ${this._currentPage + 1} / ${this._totalPages}`;
  },

  // ═══ PÁGINA ANTERIOR ═══
  prevPage() {
    if (this._currentPage <= 0) {
      // Fecha a capa
      const cover = document.getElementById("book-cover");
      if (cover) cover.classList.remove("opened");
      this._currentPage = -1;
      const counter = document.getElementById("book-counter");
      if (counter) counter.textContent = "Capa";
      return;
    }

    this._currentPage--;
    const page = document.getElementById(`book-page-${this._currentPage}`);
    if (page) {
      page.classList.remove("flipped");
      (page as HTMLElement).style.boxShadow = "none";
    }

    const counter = document.getElementById("book-counter");
    if (counter) counter.textContent = `Página ${this._currentPage + 1} / ${this._totalPages}`;
  },
};