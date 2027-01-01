// ═══════════════════════════════════════════════════════════
//  BR-GEEK — CREATE PAGE v3 (100% DINÂMICO)
//  Escolhe o que criar → formulário se adapta completamente
//  Post no Feed | Mangá | Livro | Anime | Novel | Fanfic...
// ═══════════════════════════════════════════════════════════

const CreatePage = {

  mode: null,            // null = landing, "post", "work"
  selectedType: "manga",
  selectedGenres: [],
  _postImages: [],
  _postVideoFile: null,
  _coverData: "",
  _bannerData: "",
    _trailerFile: null,
  _trailerData: "",

  pickTrailer: function() {
    var input = document.createElement("input");
    input.type = "file";
    input.accept = "video/mp4,video/mov,video/webm,video/*";
    input.style.display = "none";
    document.body.appendChild(input);
    input.onchange = function(e) {
      var file = e.target.files && e.target.files[0];
      if (!file) return;
      if (!file.type.startsWith("video/")) { App.toast("warning", "Formato inválido", "Escolha um arquivo de vídeo"); return; }
      if (file.size > 100 * 1024 * 1024) { App.toast("error", "Muito grande", "Trailer: máximo 100MB"); return; }

      CreatePage._trailerFile = file;
      var url = URL.createObjectURL(file);
      var player = document.getElementById("cf-trailer-player");
      var preview = document.getElementById("cf-trailer-preview");
      var empty = document.getElementById("cf-trailer-empty");
      var nameEl = document.getElementById("cf-trailer-name");
      var area = document.getElementById("cf-trailer-area");

      if (player) player.src = url;
      if (preview) preview.style.display = "block";
      if (empty) empty.style.display = "none";
      if (nameEl) nameEl.textContent = file.name;
      if (area) { area.style.borderColor = "rgba(46,204,113,0.3)"; area.style.borderStyle = "solid"; }

      document.body.removeChild(input);
    };
    input.click();
  },

  removeTrailer: function() {
    this._trailerFile = null;
    this._trailerData = "";
    var player = document.getElementById("cf-trailer-player");
    var preview = document.getElementById("cf-trailer-preview");
    var empty = document.getElementById("cf-trailer-empty");
    var area = document.getElementById("cf-trailer-area");
    if (player) { player.pause(); player.src = ""; }
    if (preview) preview.style.display = "none";
    if (empty) empty.style.display = "block";
    if (area) { area.style.borderColor = "rgba(255,255,255,0.1)"; area.style.borderStyle = "dashed"; }
  },

  // ═══ HELPERS ═══

  getUser: function() {
    return {
      id: localStorage.getItem("brgeek_user_id") || "",
      name: localStorage.getItem("brgeek_user_name") || "",
      avatar: localStorage.getItem("brgeek_user_avatar") || "https://api.dicebear.com/9.x/adventurer/svg?seed=geek1"
    };
  },

  uid: function() {
    return "id-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8);
  },

  // ═══ CONFIGURAÇÕES DOS TIPOS ═══

  contentTypes: {
    post:       { label: "Post no Feed",   icon: "chat-circle-text", color: "#3B82F6", desc: "Compartilhe com a comunidade", isPost: true },
    manga:      { label: "Mangá",          icon: "book-open",        color: "#FF5C4D", desc: "Quadrinhos japoneses" },
    manhwa:     { label: "Manhwa",         icon: "scroll",           color: "#FF8FAB", desc: "Quadrinhos coreanos" },
    manhua:     { label: "Manhua",         icon: "yin-yang",         color: "#FFB84D", desc: "Quadrinhos chineses" },
    hq:         { label: "HQ",             icon: "mask-happy",       color: "#38BDF8", desc: "Histórias em quadrinhos" },
    webtoon:    { label: "Webtoon",        icon: "device-mobile",    color: "#A78BFA", desc: "Quadrinhos digitais verticais" },
    livro:      { label: "Livro",          icon: "book",             color: "#4ADE80", desc: "Livros e romances" },
    novel:      { label: "Novel",          icon: "book-bookmark",    color: "#FBBF24", desc: "Romances literários" },
    lightnovel: { label: "Light Novel",    icon: "lightbulb",        color: "#F472B6", desc: "Novels leves japonesas" },
    fanfic:     { label: "Fanfic",         icon: "pencil-simple",    color: "#69DB7C", desc: "Histórias de fãs" },
    anime:      { label: "Anime",          icon: "television",       color: "#E879F9", desc: "Animes e séries animadas" },
  },

  genres: {
    manga:       ["Ação", "Aventura", "Comédia", "Drama", "Fantasia", "Ficção Científica", "Horror", "Isekai", "Mecha", "Mistério", "Romance", "Slice of Life", "Sobrenatural", "Suspense", "Terror", "Esporte", "Musical", "Psicológico"],
    manhwa:      ["Ação", "Aventura", "Comédia", "Drama", "Fantasia", "Ficção Científica", "Horror", "Isekai", "Romance", "Slice of Life", "Sobrenatural", "Suspense", "Vingança", "Dungeons", "Sistema de Nível", "Reencarnação", "Psicológico", "Escolar"],
    manhua:      ["Ação", "Aventura", "Comédia", "Cultivo", "Drama", "Fantasia", "Artes Marciais", "Romance", "Sobrenatural", "Suspense", "Wuxia", "Xianxia", "Reencarnação", "Psicológico"],
    hq:          ["Ação", "Aventura", "Comédia", "Crime", "Drama", "Fantasia", "Ficção Científica", "Horror", "Mistério", "Romance", "Super-herói", "Suspense", "Terror", "Guerra", "Western", "Policial"],
    webtoon:     ["Ação", "Aventura", "Comédia", "Drama", "Fantasia", "Ficção Científica", "Horror", "Romance", "Slice of Life", "Sobrenatural", "Suspense", "Escolar", "Escritório", "Vida Diária", "Psicológico"],
    livro:       ["Ficção", "Não-ficção", "Romance", "Fantasia", "Ficção Científica", "Terror", "Suspense", "Mistério", "Biografia", "História", "Autoajuda", "Negócios", "Poesia", "Drama", "Aventura", "Juvenil", "Infantil", "Histórico", "Policial", "Filosofia"],
    novel:       ["Ficção", "Romance", "Fantasia", "Ficção Científica", "Terror", "Suspense", "Mistério", "Drama", "Aventura", "Histórico", "Policial", "Literatura Brasileira", "Clássico", "Contemporâneo"],
    lightnovel:  ["Ação", "Aventura", "Comédia", "Drama", "Fantasia", "Ficção Científica", "Horror", "Isekai", "Romance", "Slice of Life", "Sobrenatural", "Mecha", "Escolar", "Psicológico", "Reencarnação"],
    fanfic:      ["Ação", "Aventura", "Comédia", "Drama", "Fantasia", "Ficção Científica", "Horror", "Romance", "Slice of Life", "Sobrenatural", "Crossover", "Alternate Universe", "One-shot", "Self-insert", "Slow Burn", "Enemies to Lovers"],
    anime:       ["Ação", "Aventura", "Comédia", "Drama", "Fantasia", "Ficção Científica", "Horror", "Isekai", "Mecha", "Romance", "Slice of Life", "Sobrenatural", "Esporte", "Musical", "Psicológico", "Shounen", "Shoujo", "Seinen", "Josei", "Cyberpunk"],
  },

  statuses: {
    manga:       ["Em andamento", "Concluído", "Hiato", "Cancelado"],
    manhwa:      ["Em andamento", "Concluído", "Hiato", "Cancelado"],
    manhua:      ["Em andamento", "Concluído", "Hiato", "Cancelado"],
    hq:          ["Em andamento", "Concluído", "Hiato", "Cancelado"],
    webtoon:     ["Em andamento", "Concluído", "Hiato", "Cancelado"],
    livro:       ["Publicado", "Pré-venda", "Esgotado", "Em edição"],
    novel:       ["Publicado", "Em escrita", "Concluído", "Abandonado"],
    lightnovel:  ["Em andamento", "Concluído", "Hiato", "Cancelado"],
    fanfic:      ["Em andamento", "Concluído", "Hiato", "Abandonado"],
    anime:       ["Em exibição", "Concluído", "Anunciado", "Cancelado", "Temporada completa"],
  },

  demographics: ["Shounen", "Shoujo", "Seinen", "Josei", "Kodomomuka", "Geral"],
  ageRatings: ["Livre", "10+", "12+", "14+", "16+", "18+"],
  formats: {
    livro:      ["Capa dura", "Capa flexível", "Bolso", "E-book", "Audiolivro"],
    novel:      ["Capa dura", "Capa flexível", "Bolso", "E-book"],
    lightnovel: ["Tankōbon", "Bunkobon", "E-book"],
    manga:      ["Tankōbon", "Kanzenban", "Bunkoban", "E-book"],
    manhwa:     ["Volume", "Web", "E-book"],
    manhua:     ["Volume", "Web", "E-book"],
    hq:         ["Trade Paperback", "Hardcover", "Floppy", "Omnibus", "E-book"],
    webtoon:    ["Digital", "Web"],
    fanfic:     ["Digital", "Web", "E-book"],
    anime:      ["TV", "Filme", "OVA", "ONA", "Especial"],
  },

  _isComicType: function(t) { return ["manga", "manhwa", "manhua", "hq", "webtoon"].indexOf(t) >= 0; },
  _isBookType: function(t) { return ["livro", "novel", "lightnovel", "fanfic"].indexOf(t) >= 0; },
  _isAnimeType: function(t) { return t === "anime"; },
  _isFanficType: function(t) { return t === "fanfic"; },
  _isLightNovelType: function(t) { return t === "lightnovel"; },
  _hasArtist: function(t) { return ["manga", "manhwa", "manhua", "hq", "webtoon", "lightnovel"].indexOf(t) >= 0; },
  _hasDemographic: function(t) { return ["manga", "manhwa", "manhua", "lightnovel", "anime"].indexOf(t) >= 0; },

  // ═══════════════════════════════════════
  //  RENDER PRINCIPAL
  // ═══════════════════════════════════════

  render: function() {
    this.mode = null;
    this.selectedGenres = [];
    this._postImages = [];
    this._postVideoFile = null;
    this._coverData = "";
    this._bannerData = "";
    this.selectedType = "manga";
    this.renderLanding();
  },

  // ═══════════════════════════════════════
  //  LANDING — "O que quer criar?"
  // ═══════════════════════════════════════

  renderLanding: function() {
    this.mode = null;

    var html = `
    <div style="max-width: 850px; margin: 0 auto;">

      <div style="text-align: center; margin-bottom: 36px;">
        <div style="font-size: 32px; font-weight: 900; color: #fff; margin-bottom: 8px;">O que você quer criar?</div>
        <div style="font-size: 15px; color: rgba(255,255,255,0.35);">Escolha o tipo de conteúdo para começar</div>
      </div>

      <!-- POST NO FEED — destaque -->
      <div onclick="CreatePage.showPostForm()" style="
        background: linear-gradient(135deg, rgba(59,130,246,0.08), rgba(59,130,246,0.02));
        border: 2px solid rgba(59,130,246,0.2); border-radius: 20px; padding: 28px;
        margin-bottom: 24px; cursor: pointer; display: flex; align-items: center; gap: 20px;
        transition: all 0.3s;
      " onmouseover="this.style.borderColor='rgba(59,130,246,0.5)';this.style.transform='translateY(-2px)'" onmouseout="this.style.borderColor='rgba(59,130,246,0.2)';this.style.transform='translateY(0)'">
        <div style="width: 64px; height: 64px; border-radius: 18px; background: rgba(59,130,246,0.15); display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
          <i class="ph ph-chat-circle-text" style="font-size: 32px; color: #3B82F6;"></i>
        </div>
        <div style="flex: 1;">
          <div style="font-size: 20px; font-weight: 900; color: #fff;">Post no Feed</div>
          <div style="font-size: 13px; color: rgba(255,255,255,0.35); margin-top: 4px;">Texto, imagens, vídeos — compartilhe com a comunidade</div>
        </div>
        <div style="padding: 10px 20px; border-radius: 12px; background: rgba(59,130,246,0.15); color: #3B82F6; font-size: 13px; font-weight: 800; flex-shrink: 0;">Criar →</div>
      </div>

      <!-- OBRAS -->
      <div style="font-size: 16px; font-weight: 800; color: rgba(255,255,255,0.5); margin-bottom: 14px;">OU CRIE UMA OBRA</div>
      <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); gap: 12px;">
        ${Object.keys(this.contentTypes).filter(function(k) { return k !== "post"; }).map(function(key) {
          var t = CreatePage.contentTypes[key];
          return `
            <div onclick="CreatePage.showWorkForm('${key}')" style="
              padding: 22px 14px; border-radius: 18px; cursor: pointer; text-align: center;
              border: 2px solid rgba(255,255,255,0.06); background: rgba(255,255,255,0.02);
              transition: all 0.3s;
            " onmouseover="this.style.borderColor='${t.color}';this.style.background='${t.color}10';this.style.transform='translateY(-3px)'"
               onmouseout="this.style.borderColor='rgba(255,255,255,0.06)';this.style.background='rgba(255,255,255,0.02)';this.style.transform='translateY(0)'">
              <div style="width: 50px; height: 50px; border-radius: 16px; background: ${t.color}15; display: flex; align-items: center; justify-content: center; margin: 0 auto 12px;">
                <i class="ph ph-${t.icon}" style="font-size: 26px; color: ${t.color};"></i>
              </div>
              <div style="font-size: 14px; font-weight: 800; color: rgba(255,255,255,0.8);">${t.label}</div>
              <div style="font-size: 10px; color: rgba(255,255,255,0.25); margin-top: 4px;">${t.desc}</div>
            </div>
          `;
        }).join("")}
      </div>

      <div style="height: 60px;"></div>
    </div>`;

    App.renderInMain(html);
  },

  // ═══════════════════════════════════════
  //  POST NO FEED — FORMULÁRIO
  // ═══════════════════════════════════════

  showPostForm: function() {
    this.mode = "post";
    this._postImages = [];
    this._postVideoFile = null;
    var user = this.getUser();

    var html = `
    <div style="max-width: 700px; margin: 0 auto;">

      <!-- Header -->
      <div style="display: flex; align-items: center; gap: 14px; margin-bottom: 28px;">
        <button onclick="CreatePage.renderLanding()" style="width: 42px; height: 42px; border-radius: 12px; border: 1px solid rgba(255,255,255,0.08); background: rgba(255,255,255,0.04); color: #fff; cursor: pointer; display: flex; align-items: center; justify-content: center;">
          <i class="ph ph-arrow-left" style="font-size: 18px;"></i>
        </button>
        <div>
          <div style="font-size: 24px; font-weight: 900; color: #fff;">Criar Post</div>
          <div style="font-size: 13px; color: rgba(255,255,255,0.3);">Publique no feed da comunidade</div>
        </div>
      </div>

      <div style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08); border-radius: 20px; padding: 24px;">

        <!-- Author -->
        <div style="display: flex; align-items: center; gap: 14px; margin-bottom: 20px;">
          <div style="width: 48px; height: 48px; border-radius: 14px; overflow: hidden; background: rgba(255,255,255,0.05); flex-shrink: 0;">
            <img src="${user.avatar}" style="width: 100%; height: 100%; object-fit: cover;">
          </div>
          <div>
            <div style="font-size: 15px; font-weight: 800; color: #F4EDE0;">${user.name || "Você"}</div>
            <div style="font-size: 11px; color: rgba(255,255,255,0.3);">Postando no Feed</div>
          </div>
        </div>

        <!-- Texto -->
        <div style="margin-bottom: 18px;">
          <div style="font-size: 12px; font-weight: 700; color: rgba(255,255,255,0.5); margin-bottom: 8px;">O QUE VOCÊ QUER COMPARTILHAR? *</div>
          <textarea id="post-content" rows="6" placeholder="Escreva algo incrível... Use **negrito** e *itálico*" style="
            width: 100%; padding: 16px; background: rgba(255,255,255,0.04);
            border: 1.5px solid rgba(255,255,255,0.08); border-radius: 14px;
            color: #fff; font-size: 15px; outline: none; resize: vertical;
            line-height: 1.6; box-sizing: border-box;
          "></textarea>
          <div id="post-char-count" style="font-size: 10px; color: rgba(255,255,255,0.2); text-align: right; margin-top: 4px;">0 caracteres</div>
        </div>

        <!-- IMAGENS -->
        <div style="margin-bottom: 18px;">
          <div style="font-size: 12px; font-weight: 700; color: rgba(255,255,255,0.5); margin-bottom: 10px;">IMAGENS (opcional — máx. 4)</div>
          <div id="post-images-grid" style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-bottom: 10px;"></div>
          <button onclick="CreatePage.pickPostImages()" style="
            width: 100%; padding: 14px; border-radius: 12px; border: 2px dashed rgba(255,255,255,0.1);
            background: rgba(255,255,255,0.02); color: rgba(255,255,255,0.4); font-size: 13px;
            font-weight: 700; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 8px;
            transition: all 0.2s;
          " onmouseover="this.style.borderColor='rgba(59,130,246,0.3)';this.style.color='#3B82F6'" onmouseout="this.style.borderColor='rgba(255,255,255,0.1)';this.style.color='rgba(255,255,255,0.4)'">
            <i class="ph ph-image" style="font-size: 18px;"></i> Adicionar Imagem
          </button>
        </div>

        <!-- VÍDEO DO COMPUTADOR -->
        <div style="margin-bottom: 18px;">
          <div style="font-size: 12px; font-weight: 700; color: rgba(255,255,255,0.5); margin-bottom: 10px;">VÍDEO (do seu dispositivo — opcional)</div>
          <div id="post-video-area" style="
            width: 100%; min-height: 140px; border-radius: 14px; border: 2px dashed rgba(255,255,255,0.1);
            background: rgba(255,255,255,0.02); cursor: pointer; transition: all 0.3s; position: relative;
          "
            onclick="if(!event.target.closest('video'))CreatePage.pickPostVideo()"
            ondragover="event.preventDefault();this.style.borderColor='#3B82F6';this.style.background='rgba(59,130,246,0.04)'"
            ondragleave="this.style.borderColor='rgba(255,255,255,0.1)';this.style.background='rgba(255,255,255,0.02)'"
            ondrop="event.preventDefault();this.style.borderColor='rgba(255,255,255,0.1)';this.style.background='rgba(255,255,255,0.02)';CreatePage.handleVideoDrop(event)">

            <div id="post-video-preview" style="display: none; width: 100%; position: relative; padding: 8px;">
              <video id="post-video-player" controls style="width: 100%; max-height: 300px; border-radius: 12px; background: #000;"></video>
              <div style="display: flex; align-items: center; justify-content: space-between; margin-top: 8px; padding: 0 4px;">
                <div style="font-size: 11px; color: rgba(255,255,255,0.4); display: flex; align-items: center; gap: 6px;">
                  <i class="ph ph-check-circle" style="color: #2ECC71; font-size: 14px;"></i>
                  <span id="post-video-name">video.mp4</span>
                  <span id="post-video-size" style="color: rgba(255,255,255,0.2);"></span>
                </div>
                <button onclick="event.stopPropagation();CreatePage.removePostVideo()" style="
                  padding: 4px 12px; border-radius: 8px; border: 1px solid rgba(255,82,82,0.2);
                  background: rgba(255,82,82,0.08); color: #FF5252; font-size: 11px; font-weight: 700;
                  cursor: pointer; display: flex; align-items: center; gap: 4px;
                ">
                  <i class="ph ph-trash" style="font-size: 12px;"></i> Remover
                </button>
              </div>
            </div>

            <div id="post-video-empty" style="text-align: center; padding: 30px 20px;">
              <div style="width: 56px; height: 56px; border-radius: 16px; background: rgba(59,130,246,0.1); display: flex; align-items: center; justify-content: center; margin: 0 auto 12px;">
                <i class="ph ph-video-camera" style="font-size: 28px; color: #3B82F6;"></i>
              </div>
              <div style="font-size: 14px; font-weight: 700; color: rgba(255,255,255,0.4);">Arraste um vídeo ou clique para escolher</div>
              <div style="font-size: 11px; color: rgba(255,255,255,0.15); margin-top: 4px;">MP4, MOV, WebM — Máximo 50MB</div>
            </div>
          </div>
        </div>

        <!-- Link pra obra -->
        <div style="margin-bottom: 18px;">
          <div style="font-size: 12px; font-weight: 700; color: rgba(255,255,255,0.5); margin-bottom: 8px;">VINCULAR A UMA OBRA (opcional)</div>
          <input id="post-work-link" placeholder="Nome da obra" style="
            width: 100%; padding: 14px; background: rgba(255,255,255,0.04);
            border: 1.5px solid rgba(255,255,255,0.08); border-radius: 12px;
            color: #fff; font-size: 14px; outline: none; box-sizing: border-box;
          ">
        </div>

        <!-- Tags -->
        <div style="margin-bottom: 20px;">
          <div style="font-size: 12px; font-weight: 700; color: rgba(255,255,255,0.5); margin-bottom: 8px;">TAGS (separadas por vírgula)</div>
          <input id="post-tags" placeholder="Ex: mangá, review, recomendação" style="
            width: 100%; padding: 14px; background: rgba(255,255,255,0.04);
            border: 1.5px solid rgba(255,255,255,0.08); border-radius: 12px;
            color: #fff; font-size: 14px; outline: none; box-sizing: border-box;
          ">
        </div>

        <!-- Preview -->
        <div id="post-preview-area" style="display: none; margin-bottom: 18px;">
          <div style="font-size: 12px; font-weight: 700; color: rgba(255,255,255,0.5); margin-bottom: 8px;">PREVIEW</div>
          <div id="post-preview-content" style="padding: 16px; background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.06); border-radius: 14px; color: #F4EDE0; font-size: 14px; line-height: 1.6;"></div>
        </div>

        <!-- Botões -->
        <div style="display: flex; gap: 12px;">
          <button onclick="CreatePage.previewPost()" style="
            flex: 1; padding: 14px; border-radius: 14px; border: 1px solid rgba(255,255,255,0.1);
            background: rgba(255,255,255,0.03); color: rgba(255,255,255,0.5); font-size: 14px;
            font-weight: 700; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 6px;
          "><i class="ph ph-eye" style="font-size: 18px;"></i> Preview</button>
          <button onclick="CreatePage.publishPost()" id="post-publish-btn" style="
            flex: 2; padding: 14px; border-radius: 14px; border: none;
            background: linear-gradient(135deg, #3B82F6, #2563EB);
            color: #fff; font-size: 15px; font-weight: 800; cursor: pointer;
            display: flex; align-items: center; justify-content: center; gap: 8px;
            box-shadow: 0 6px 25px rgba(59,130,246,0.3);
          "><i class="ph ph-paper-plane-tilt" style="font-size: 20px;"></i> Publicar no Feed</button>
        </div>
      </div>

      <div style="background: rgba(59,130,246,0.04); border: 1px solid rgba(59,130,246,0.1); border-radius: 16px; padding: 18px; margin-top: 16px;">
        <div style="font-size: 13px; font-weight: 800; color: #3B82F6; margin-bottom: 10px;">💡 Dicas</div>
        <div style="font-size: 12px; color: rgba(255,255,255,0.35); line-height: 1.8;">
          • Use **texto** para <strong>negrito</strong> e *texto* para <em>itálico</em><br>
          • Adicione imagens para mais engajamento<br>
          • Envie vídeos direto do seu computador<br>
          • Vincule a uma obra pra facilitar a descoberta
        </div>
      </div>

      <div style="height: 40px;"></div>
    </div>`;

    App.renderInMain(html);

    setTimeout(function() {
      var textarea = document.getElementById("post-content");
      var counter = document.getElementById("post-char-count");
      if (textarea && counter) {
        textarea.addEventListener("input", function() { counter.textContent = textarea.value.length + " caracteres"; });
      }
    }, 200);
  },

  // ═══════════════════════════════════════
  //  WORK FORM — adapta 100% por tipo
  // ═══════════════════════════════════════

  showWorkForm: function(type) {
    this.mode = "work";
    this.selectedType = type;
    this.selectedGenres = [];
    this._coverData = "";
    this._bannerData = "";
    var t = this.contentTypes[type];
    var isComic = this._isComicType(type);
    var isBook = this._isBookType(type);
    var isAnime = this._isAnimeType(type);
    var isFanfic = this._isFanficType(type);
    var isLightNovel = this._isLightNovelType(type);
    var hasArtist = this._hasArtist(type);
    var hasDemo = this._hasDemographic(type);
    var statuses = this.statuses[type] || ["Em andamento", "Concluído"];
    var formats = this.formats[type] || ["Digital"];

    // ═══ Campos dinâmicos baseados no tipo ═══
    var authorLabel = isAnime ? "ESTÚDIO / DIRETOR" : (isFanfic ? "AUTOR(A) DA FANFIC" : "AUTOR(A)");
    var authorPlaceholder = isAnime ? "Ex: Studio Ghibli" : (isFanfic ? "Seu nome ou pseudônimo" : "Nome do autor");
    var artistLabel = isAnime ? "ESTÚDIO DE ANIMAÇÃO" : "ARTISTA / DESENHISTA";
    var artistPlaceholder = isAnime ? "Ex: MAPPA, Ufotable" : "Nome do artista";
    var totalLabel = isAnime ? "TOTAL DE EPISÓDIOS" : (isBook ? "TOTAL DE PÁGINAS" : "TOTAL DE CAPÍTULOS");
    var totalPlaceholder = isAnime ? "24" : (isBook ? "350" : "0");
    var titlePlaceholder = isAnime ? "Nome do anime" : (isBook ? "Título do " + t.label : "Título da obra");
    var descPlaceholder = isAnime ? "Sinopse do anime..." : (isBook ? "Sobre o que é esse " + t.label + "?" : "Sobre o que é essa obra?");

    // Seções condicionais
    var fanficField = isFanfic ? `
      <div style="margin-bottom: 18px;">
        <div style="font-size: 12px; font-weight: 700; color: rgba(255,255,255,0.5); margin-bottom: 8px;">BASEADO EM (obra original)</div>
        <input id="cf-based-on" placeholder="Ex: Naruto, Harry Potter, Marvel..." style="width: 100%; padding: 14px; background: rgba(255,255,255,0.05); border: 1.5px solid rgba(255,255,255,0.08); border-radius: 12px; color: #fff; font-size: 14px; outline: none; box-sizing: border-box;">
      </div>` : "";

    var bookFields = (type === "livro" || type === "novel") ? `
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 18px;">
        <div>
          <div style="font-size: 12px; font-weight: 700; color: rgba(255,255,255,0.5); margin-bottom: 8px;">EDITORA (opcional)</div>
          <input id="cf-publisher" placeholder="Ex: Intrínseca, Rocco..." style="width: 100%; padding: 14px; background: rgba(255,255,255,0.05); border: 1.5px solid rgba(255,255,255,0.08); border-radius: 12px; color: #fff; font-size: 14px; outline: none; box-sizing: border-box;">
        </div>
        <div>
          <div style="font-size: 12px; font-weight: 700; color: rgba(255,255,255,0.5); margin-bottom: 8px;">ISBN (opcional)</div>
          <input id="cf-isbn" placeholder="978-85-XXXXX-XX-X" style="width: 100%; padding: 14px; background: rgba(255,255,255,0.05); border: 1.5px solid rgba(255,255,255,0.08); border-radius: 12px; color: #fff; font-size: 14px; outline: none; box-sizing: border-box;">
        </div>
      </div>` : "";

        var animeFields = isAnime ? `
      <div style="margin-bottom: 18px;">
        <div style="font-size: 12px; font-weight: 700; color: rgba(255,255,255,0.5); margin-bottom: 8px;">TEMPORADA (opcional)</div>
        <input id="cf-season" placeholder="Ex: Temporada 1, Arco de Chunin..." style="width: 100%; padding: 14px; background: rgba(255,255,255,0.05); border: 1.5px solid rgba(255,255,255,0.08); border-radius: 12px; color: #fff; font-size: 14px; outline: none; box-sizing: border-box;">
      </div>
      <div style="margin-bottom: 18px;">
        <div style="font-size: 12px; font-weight: 700; color: rgba(255,255,255,0.5); margin-bottom: 10px;">TRAILER / ABERTURA (escolha do dispositivo — opcional)</div>
        <div id="cf-trailer-area" onclick="CreatePage.pickTrailer()" style="
          width: 100%; min-height: 120px; border-radius: 14px; border: 2px dashed rgba(255,255,255,0.1);
          background: rgba(255,255,255,0.02); cursor: pointer; display: flex; align-items: center;
          justify-content: center; flex-direction: column; gap: 8px; transition: all 0.3s;
        " onmouseover="this.style.borderColor='rgba(232,121,249,0.3)'" onmouseout="this.style.borderColor='rgba(255,255,255,0.1)'">
          <div id="cf-trailer-preview" style="display: none; width: 100%; padding: 8px;">
            <video id="cf-trailer-player" controls style="width: 100%; max-height: 250px; border-radius: 10px; background: #000;"></video>
            <div style="display: flex; align-items: center; justify-content: space-between; margin-top: 6px; padding: 0 4px;">
              <div style="font-size: 11px; color: rgba(255,255,255,0.4); display: flex; align-items: center; gap: 4px;">
                <i class="ph ph-check-circle" style="color: #2ECC71;"></i>
                <span id="cf-trailer-name">trailer.mp4</span>
              </div>
              <button onclick="event.stopPropagation();CreatePage.removeTrailer()" style="padding: 3px 10px; border-radius: 6px; border: 1px solid rgba(255,82,82,0.2); background: rgba(255,82,82,0.08); color: #FF5252; font-size: 10px; font-weight: 700; cursor: pointer;">Remover</button>
            </div>
          </div>
          <div id="cf-trailer-empty" style="text-align: center; padding: 20px;">
            <div style="width: 50px; height: 50px; border-radius: 14px; background: rgba(232,121,249,0.1); display: flex; align-items: center; justify-content: center; margin: 0 auto 10px;">
              <i class="ph ph-film-strip" style="font-size: 26px; color: #E879F9;"></i>
            </div>
            <div style="font-size: 13px; font-weight: 700; color: rgba(255,255,255,0.4);">Clique para escolher o trailer</div>
            <div style="font-size: 11px; color: rgba(255,255,255,0.15); margin-top: 4px;">MP4, MOV, WebM — Máximo 100MB</div>
          </div>
        </div>
      </div>` : "";

    var demoFields = hasDemo ? `
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 18px;">
        <div>
          <div style="font-size: 12px; font-weight: 700; color: rgba(255,255,255,0.5); margin-bottom: 8px;">DEMOGRÁFICO</div>
          <select id="cf-demographic" style="width: 100%; padding: 14px; background: rgba(255,255,255,0.05); border: 1.5px solid rgba(255,255,255,0.08); border-radius: 12px; color: #fff; font-size: 14px; outline: none;">
            <option value="">Selecione</option>
            ${this.demographics.map(function(d) { return '<option value="' + d + '">' + d + '</option>'; }).join("")}
          </select>
        </div>
        <div>
          <div style="font-size: 12px; font-weight: 700; color: rgba(255,255,255,0.5); margin-bottom: 8px;">FAIXA ETÁRIA</div>
          <select id="cf-age" style="width: 100%; padding: 14px; background: rgba(255,255,255,0.05); border: 1.5px solid rgba(255,255,255,0.08); border-radius: 12px; color: #fff; font-size: 14px; outline: none;">
            ${this.ageRatings.map(function(a) { return '<option value="' + a + '">' + a + '</option>'; }).join("")}
          </select>
        </div>
      </div>` : "";

    var formatOptions = formats.map(function(f) { return '<option value="' + f + '">' + f + '</option>'; }).join("");
    var statusOptions = statuses.map(function(s) { return '<option value="' + s + '">' + s + '</option>'; }).join("");

    var html = `
    <div style="max-width: 800px; margin: 0 auto;">

      <!-- Header -->
      <div style="display: flex; align-items: center; gap: 14px; margin-bottom: 28px;">
        <button onclick="CreatePage.renderLanding()" style="width: 42px; height: 42px; border-radius: 12px; border: 1px solid rgba(255,255,255,0.08); background: rgba(255,255,255,0.04); color: #fff; cursor: pointer; display: flex; align-items: center; justify-content: center;">
          <i class="ph ph-arrow-left" style="font-size: 18px;"></i>
        </button>
        <div style="flex: 1;">
          <div style="display: flex; align-items: center; gap: 10px;">
            <div style="font-size: 24px; font-weight: 900; color: #fff;">Criar ${t.label}</div>
            <span style="padding: 4px 12px; border-radius: 8px; background: ${t.color}15; color: ${t.color}; font-size: 11px; font-weight: 800;">
              <i class="ph ph-${t.icon}" style="margin-right: 4px;"></i>${t.label}
            </span>
          </div>
          <div style="font-size: 13px; color: rgba(255,255,255,0.3);">${t.desc}</div>
        </div>
      </div>

      <!-- ═══ STEP 1: INFORMAÇÕES ═══ -->
      <div style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08); border-radius: 20px; padding: 24px; margin-bottom: 20px;">
        <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 20px;">
          <div style="width: 32px; height: 32px; border-radius: 10px; background: ${t.color}15; display: flex; align-items: center; justify-content: center; color: ${t.color}; font-weight: 900; font-size: 14px;">1</div>
          <div style="font-size: 18px; font-weight: 800; color: #fff;">Informações ${isAnime ? "do Anime" : (isBook ? "do " + t.label : "da Obra")}</div>
        </div>

        <!-- Título -->
        <div style="margin-bottom: 18px;">
          <div style="font-size: 12px; font-weight: 700; color: rgba(255,255,255,0.5); margin-bottom: 8px;">TÍTULO *</div>
          <input id="cf-title" placeholder="${titlePlaceholder}" style="width: 100%; padding: 14px; background: rgba(255,255,255,0.05); border: 1.5px solid rgba(255,255,255,0.08); border-radius: 12px; color: #fff; font-size: 15px; outline: none; box-sizing: border-box;">
        </div>

        <!-- Título alternativo -->
        <div style="margin-bottom: 18px;">
          <div style="font-size: 12px; font-weight: 700; color: rgba(255,255,255,0.5); margin-bottom: 8px;">TÍTULO ALTERNATIVO (opcional)</div>
          <input id="cf-alt-title" placeholder="Título em outro idioma, sigla, etc" style="width: 100%; padding: 14px; background: rgba(255,255,255,0.05); border: 1.5px solid rgba(255,255,255,0.08); border-radius: 12px; color: #fff; font-size: 14px; outline: none; box-sizing: border-box;">
        </div>

        <!-- Sinopse -->
        <div style="margin-bottom: 18px;">
          <div style="font-size: 12px; font-weight: 700; color: rgba(255,255,255,0.5); margin-bottom: 8px;">${isAnime ? "SINOPSE" : "SINOPSE / DESCRIÇÃO"} *</div>
          <textarea id="cf-desc" rows="4" placeholder="${descPlaceholder}" style="width: 100%; padding: 14px; background: rgba(255,255,255,0.05); border: 1.5px solid rgba(255,255,255,0.08); border-radius: 12px; color: #fff; font-size: 14px; outline: none; resize: vertical; box-sizing: border-box;"></textarea>
        </div>

        <!-- Autor + Artista -->
        <div style="display: grid; grid-template-columns: ${hasArtist ? "1fr 1fr" : "1fr"}; gap: 12px; margin-bottom: 18px;">
          <div>
            <div style="font-size: 12px; font-weight: 700; color: rgba(255,255,255,0.5); margin-bottom: 8px;">${authorLabel} *</div>
            <input id="cf-author" placeholder="${authorPlaceholder}" style="width: 100%; padding: 14px; background: rgba(255,255,255,0.05); border: 1.5px solid rgba(255,255,255,0.08); border-radius: 12px; color: #fff; font-size: 14px; outline: none; box-sizing: border-box;">
          </div>
          ${hasArtist ? '<div><div style="font-size: 12px; font-weight: 700; color: rgba(255,255,255,0.5); margin-bottom: 8px;">' + artistLabel + ' (opcional)</div><input id="cf-artist" placeholder="' + artistPlaceholder + '" style="width: 100%; padding: 14px; background: rgba(255,255,255,0.05); border: 1.5px solid rgba(255,255,255,0.08); border-radius: 12px; color: #fff; font-size: 14px; outline: none; box-sizing: border-box;"></div>' : ""}
        </div>

        ${fanficField}
        ${bookFields}

        <!-- Status + Formato -->
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 18px;">
          <div>
            <div style="font-size: 12px; font-weight: 700; color: rgba(255,255,255,0.5); margin-bottom: 8px;">STATUS</div>
            <select id="cf-status" style="width: 100%; padding: 14px; background: rgba(255,255,255,0.05); border: 1.5px solid rgba(255,255,255,0.08); border-radius: 12px; color: #fff; font-size: 14px; outline: none;">${statusOptions}</select>
          </div>
          <div>
            <div style="font-size: 12px; font-weight: 700; color: rgba(255,255,255,0.5); margin-bottom: 8px;">FORMATO</div>
            <select id="cf-format" style="width: 100%; padding: 14px; background: rgba(255,255,255,0.05); border: 1.5px solid rgba(255,255,255,0.08); border-radius: 12px; color: #fff; font-size: 14px; outline: none;">${formatOptions}</select>
          </div>
        </div>

        ${demoFields}

        <!-- Ano + Total -->
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 18px;">
          <div>
            <div style="font-size: 12px; font-weight: 700; color: rgba(255,255,255,0.5); margin-bottom: 8px;">ANO DE PUBLICAÇÃO</div>
            <input id="cf-year" type="number" placeholder="2025" min="1900" max="2099" style="width: 100%; padding: 14px; background: rgba(255,255,255,0.05); border: 1.5px solid rgba(255,255,255,0.08); border-radius: 12px; color: #fff; font-size: 14px; outline: none; box-sizing: border-box;">
          </div>
          <div>
            <div style="font-size: 12px; font-weight: 700; color: rgba(255,255,255,0.5); margin-bottom: 8px;">${totalLabel}</div>
            <input id="cf-total" type="number" placeholder="${totalPlaceholder}" min="0" style="width: 100%; padding: 14px; background: rgba(255,255,255,0.05); border: 1.5px solid rgba(255,255,255,0.08); border-radius: 12px; color: #fff; font-size: 14px; outline: none; box-sizing: border-box;">
          </div>
        </div>

        ${animeFields}

        <!-- Tags extras -->
        <div>
          <div style="font-size: 12px; font-weight: 700; color: rgba(255,255,255,0.5); margin-bottom: 8px;">TAGS EXTRA (separadas por vírgula)</div>
          <input id="cf-tags" placeholder="Ex: shounen, ação, ninja..." style="width: 100%; padding: 14px; background: rgba(255,255,255,0.05); border: 1.5px solid rgba(255,255,255,0.08); border-radius: 12px; color: #fff; font-size: 14px; outline: none; box-sizing: border-box;">
        </div>
      </div>

      <!-- ═══ STEP 2: CAPA E BANNER ═══ -->
      <div style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08); border-radius: 20px; padding: 24px; margin-bottom: 20px;">
        <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 20px;">
          <div style="width: 32px; height: 32px; border-radius: 10px; background: ${t.color}15; display: flex; align-items: center; justify-content: center; color: ${t.color}; font-weight: 900; font-size: 14px;">2</div>
          <div style="font-size: 18px; font-weight: 800; color: #fff;">Capa e Banner</div>
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
          <div>
            <div style="font-size: 12px; font-weight: 700; color: rgba(255,255,255,0.5); margin-bottom: 10px;">🖼️ CAPA (escolha do dispositivo)</div>
            <div id="cp-cover-area" onclick="CreatePage.pickCover()" style="height: 220px; border-radius: 16px; border: 2px dashed rgba(255,255,255,0.1); background: rgba(255,255,255,0.02); cursor: pointer; display: flex; align-items: center; justify-content: center; overflow: hidden; transition: all 0.3s;" onmouseover="this.style.borderColor='${t.color}40'" onmouseout="this.style.borderColor='rgba(255,255,255,0.1)'">
              <div id="cp-cover-preview" style="display: none; width: 100%; height: 100%; position: relative;">
                <img id="cp-cover-img" style="width: 100%; height: 100%; object-fit: cover;">
                <button onclick="event.stopPropagation();CreatePage.removeCover()" style="position: absolute; top: 8px; right: 8px; width: 28px; height: 28px; border-radius: 8px; background: rgba(255,82,82,0.85); border: none; color: #fff; cursor: pointer; display: flex; align-items: center; justify-content: center;"><i class="ph ph-x"></i></button>
              </div>
              <div id="cp-cover-empty" style="text-align: center;">
                <i class="ph ph-image-square" style="font-size: 40px; color: rgba(255,255,255,0.1);"></i>
                <div style="font-size: 13px; font-weight: 700; color: rgba(255,255,255,0.3); margin-top: 8px;">Clique para escolher</div>
              </div>
            </div>
          </div>
          <div>
            <div style="font-size: 12px; font-weight: 700; color: rgba(255,255,255,0.5); margin-bottom: 10px;">🖼️ BANNER (escolha do dispositivo)</div>
            <div id="cp-banner-area" onclick="CreatePage.pickBanner()" style="height: 220px; border-radius: 16px; border: 2px dashed rgba(255,255,255,0.1); background: rgba(255,255,255,0.02); cursor: pointer; display: flex; align-items: center; justify-content: center; overflow: hidden; transition: all 0.3s;" onmouseover="this.style.borderColor='${t.color}40'" onmouseout="this.style.borderColor='rgba(255,255,255,0.1)'">
              <div id="cp-banner-preview" style="display: none; width: 100%; height: 100%; position: relative;">
                <img id="cp-banner-img" style="width: 100%; height: 100%; object-fit: cover;">
                <button onclick="event.stopPropagation();CreatePage.removeBanner()" style="position: absolute; top: 8px; right: 8px; width: 28px; height: 28px; border-radius: 8px; background: rgba(255,82,82,0.85); border: none; color: #fff; cursor: pointer; display: flex; align-items: center; justify-content: center;"><i class="ph ph-x"></i></button>
              </div>
              <div id="cp-banner-empty" style="text-align: center;">
                <i class="ph ph-image-square" style="font-size: 40px; color: rgba(255,255,255,0.1);"></i>
                <div style="font-size: 13px; font-weight: 700; color: rgba(255,255,255,0.3); margin-top: 8px;">Clique para escolher</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- ═══ STEP 3: GÊNEROS ═══ -->
      <div style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08); border-radius: 20px; padding: 24px; margin-bottom: 20px;">
        <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 6px;">
          <div style="width: 32px; height: 32px; border-radius: 10px; background: ${t.color}15; display: flex; align-items: center; justify-content: center; color: ${t.color}; font-weight: 900; font-size: 14px;">3</div>
          <div style="font-size: 18px; font-weight: 800; color: #fff;">Gêneros</div>
        </div>
        <div style="font-size: 13px; color: rgba(255,255,255,0.35); margin-bottom: 16px; padding-left: 42px;">Selecione até 5 gêneros</div>
        <div id="genres-container" style="display: flex; flex-wrap: wrap; gap: 8px;">${this.renderGenres(type)}</div>
      </div>

      <!-- ═══ BOTÃO PUBLICAR ═══ -->
      <button onclick="CreatePage.handleCreateWork()" id="create-work-btn" style="
        width: 100%; padding: 18px; border: none; border-radius: 16px;
        background: linear-gradient(135deg, ${t.color}, ${t.color}CC);
        color: #fff; font-size: 17px; font-weight: 900; cursor: pointer;
        display: flex; align-items: center; justify-content: center; gap: 10px;
        box-shadow: 0 8px 30px ${t.color}40; transition: transform 0.2s;
      " onmouseover="this.style.transform='translateY(-2px)'" onmouseout="this.style.transform='translateY(0)'">
        <i class="ph ph-rocket-launch" style="font-size: 22px;"></i>
        Publicar ${t.label}
      </button>

      <div style="height: 40px;"></div>
    </div>`;

    App.renderInMain(html);
  },

  // ═══════════════════════════════════════
  //  GENRES
  // ═══════════════════════════════════════

  renderGenres: function(type) {
    var genres = this.genres[type] || this.genres.manga;
    var self = this;
    var t = this.contentTypes[type] || this.contentTypes.manga;
    return genres.map(function(g, i) {
      var active = self.selectedGenres.indexOf(g) >= 0;
      return '<button onclick="CreatePage.toggleGenre(\'' + g + '\')" id="genre-' + i + '" style="padding: 8px 18px; border-radius: 10px; cursor: pointer; font-size: 13px; font-weight: 600; border: 1.5px solid ' + (active ? t.color : "rgba(255,255,255,0.08)") + '; background: ' + (active ? t.color + "15" : "rgba(255,255,255,0.03)") + '; color: ' + (active ? t.color : "rgba(255,255,255,0.5)") + '; transition: all 0.2s;">' + g + '</button>';
    }).join("");
  },

  toggleGenre: function(genre) {
    var index = this.selectedGenres.indexOf(genre);
    if (index >= 0) { this.selectedGenres.splice(index, 1); }
    else {
      if (this.selectedGenres.length >= 5) { App.toast("warning", "Limite", "Máximo de 5 gêneros"); return; }
      this.selectedGenres.push(genre);
    }
    var genres = this.genres[this.selectedType] || this.genres.manga;
    var t = this.contentTypes[this.selectedType] || this.contentTypes.manga;
    var self = this;
    genres.forEach(function(g, i) {
      var btn = document.getElementById("genre-" + i);
      if (!btn) return;
      var active = self.selectedGenres.indexOf(g) >= 0;
      btn.style.borderColor = active ? t.color : "rgba(255,255,255,0.08)";
      btn.style.background = active ? t.color + "15" : "rgba(255,255,255,0.03)";
      btn.style.color = active ? t.color : "rgba(255,255,255,0.5)";
    });
  },

  // ═══════════════════════════════════════
  //  CAPA / BANNER (upload do dispositivo)
  // ═══════════════════════════════════════

  pickCover: function() {
    var input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.onchange = function(e) {
      var file = e.target.files && e.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function(ev) {
        CreatePage._coverData = ev.target.result;
        var img = document.getElementById("cp-cover-img");
        var preview = document.getElementById("cp-cover-preview");
        var empty = document.getElementById("cp-cover-empty");
        if (img) img.src = ev.target.result;
        if (preview) preview.style.display = "block";
        if (empty) empty.style.display = "none";
      };
      reader.readAsDataURL(file);
    };
    input.click();
  },

  removeCover: function() {
    this._coverData = "";
    var img = document.getElementById("cp-cover-img");
    var preview = document.getElementById("cp-cover-preview");
    var empty = document.getElementById("cp-cover-empty");
    if (img) img.src = "";
    if (preview) preview.style.display = "none";
    if (empty) empty.style.display = "block";
  },

  pickBanner: function() {
    var input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.onchange = function(e) {
      var file = e.target.files && e.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function(ev) {
        CreatePage._bannerData = ev.target.result;
        var img = document.getElementById("cp-banner-img");
        var preview = document.getElementById("cp-banner-preview");
        var empty = document.getElementById("cp-banner-empty");
        if (img) img.src = ev.target.result;
        if (preview) preview.style.display = "block";
        if (empty) empty.style.display = "none";
      };
      reader.readAsDataURL(file);
    };
    input.click();
  },

  removeBanner: function() {
    this._bannerData = "";
    var img = document.getElementById("cp-banner-img");
    var preview = document.getElementById("cp-banner-preview");
    var empty = document.getElementById("cp-banner-empty");
    if (img) img.src = "";
    if (preview) preview.style.display = "none";
    if (empty) empty.style.display = "block";
  },

  // ═══════════════════════════════════════
  //  POST — IMAGENS
  // ═══════════════════════════════════════

  pickPostImages: function() {
    if (this._postImages.length >= 4) { App.toast("warning", "Limite", "Máximo de 4 imagens"); return; }
    var input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.multiple = true;
    input.onchange = function(e) {
      Array.from(e.target.files).forEach(function(file) {
        if (CreatePage._postImages.length >= 4) return;
        var reader = new FileReader();
        reader.onload = function(ev) {
          CreatePage._postImages.push(ev.target.result);
          CreatePage.renderPostImages();
        };
        reader.readAsDataURL(file);
      });
    };
    input.click();
  },

  renderPostImages: function() {
    var grid = document.getElementById("post-images-grid");
    if (!grid) return;
    grid.innerHTML = this._postImages.map(function(url, i) {
      return '<div style="position:relative;aspect-ratio:1;border-radius:12px;overflow:hidden;border:1px solid rgba(255,255,255,0.08);">' +
        '<img src="' + url + '" style="width:100%;height:100%;object-fit:cover;">' +
        '<button onclick="CreatePage.removePostImage(' + i + ')" style="position:absolute;top:4px;right:4px;width:24px;height:24px;border-radius:8px;background:rgba(255,92,77,0.85);border:none;color:#fff;cursor:pointer;font-size:11px;display:flex;align-items:center;justify-content:center;"><i class="ph ph-x"></i></button></div>';
    }).join("");
  },

  removePostImage: function(i) {
    this._postImages.splice(i, 1);
    this.renderPostImages();
  },

  // ═══════════════════════════════════════
  //  POST — VÍDEO DO COMPUTADOR (FIXED!)
  // ═══════════════════════════════════════

  pickPostVideo: function() {
    var input = document.createElement("input");
    input.type = "file";
    input.accept = "video/mp4,video/mov,video/webm,video/avi,video/quicktime,video/*";
    input.style.display = "none";
    document.body.appendChild(input);
    input.onchange = function(e) {
      var file = e.target.files && e.target.files[0];
      if (file) CreatePage.processVideoFile(file);
      document.body.removeChild(input);
    };
    input.click();
  },

  handleVideoDrop: function(e) {
    var files = e.dataTransfer.files;
    if (!files || files.length === 0) return;
    var file = files[0];
    if (!file.type.startsWith("video/")) { App.toast("warning", "Formato inválido", "Escolha um arquivo de vídeo"); return; }
    this.processVideoFile(file);
  },

  processVideoFile: function(file) {
    if (!file.type.startsWith("video/")) { App.toast("warning", "Formato inválido", "Escolha um arquivo de vídeo (MP4, MOV, WebM)"); return; }
    if (file.size > 50 * 1024 * 1024) { App.toast("error", "Muito grande!", "O vídeo excede 50MB"); return; }

    this._postVideoFile = file;
    var url = URL.createObjectURL(file);
    var player = document.getElementById("post-video-player");
    var preview = document.getElementById("post-video-preview");
    var empty = document.getElementById("post-video-empty");
    var nameEl = document.getElementById("post-video-name");
    var sizeEl = document.getElementById("post-video-size");
    var area = document.getElementById("post-video-area");

    if (player) player.src = url;
    if (preview) preview.style.display = "block";
    if (empty) empty.style.display = "none";
    if (nameEl) nameEl.textContent = file.name;
    if (sizeEl) sizeEl.textContent = "(" + (file.size / (1024 * 1024)).toFixed(1) + " MB)";
    if (area) { area.style.borderColor = "rgba(46,204,113,0.3)"; area.style.borderStyle = "solid"; }
  },

  removePostVideo: function() {
    this._postVideoFile = null;
    var player = document.getElementById("post-video-player");
    var preview = document.getElementById("post-video-preview");
    var empty = document.getElementById("post-video-empty");
    var area = document.getElementById("post-video-area");
    if (player) { player.pause(); player.src = ""; }
    if (preview) preview.style.display = "none";
    if (empty) empty.style.display = "block";
    if (area) { area.style.borderColor = "rgba(255,255,255,0.1)"; area.style.borderStyle = "dashed"; }
  },

  // ═══════════════════════════════════════
  //  POST — PREVIEW
  // ═══════════════════════════════════════

  previewPost: function() {
    var content = (document.getElementById("post-content") || {}).value || "";
    var previewArea = document.getElementById("post-preview-area");
    var previewContent = document.getElementById("post-preview-content");
    if (!previewArea || !previewContent) return;
    if (!content.trim()) { App.toast("warning", "Vazio", "Escreva algo antes de pré-visualizar"); return; }
    previewArea.style.display = "block";
    var html = content.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*(.+?)\*/g, '<em>$1</em>').replace(/\n/g, '<br>');
    previewContent.innerHTML = html;
  },

  // ═══════════════════════════════════════
  //  POST — PUBLICAR
  // ═══════════════════════════════════════

   publishPost: async function() {
    var userId = Api.getUserId();
    if (!userId) { App.toast("error", "Faça login", ""); return; }

    var content = (document.getElementById("post-content") || {}).value || "";
    var workLink = (document.getElementById("post-work-link") || {}).value || "";
    var tagsRaw = (document.getElementById("post-tags") || {}).value || "";

    if (!content.trim()) { App.toast("error", "Post vazio", "Escreva algo para publicar"); return; }

    var btn = document.getElementById("post-publish-btn");
    if (btn) { btn.disabled = true; btn.innerHTML = '<div style="width:18px;height:18px;border:2.5px solid rgba(255,255,255,0.3);border-top-color:#fff;border-radius:50%;animation:spin 0.8s linear infinite;"></div> Publicando...'; }

    try {
      var profile = await Api.getProfile(userId);
      var postId = "post-" + Date.now() + "-" + Math.random().toString(36).substr(2, 6);

      // ═══ UPLOAD DO VÍDEO (bucket "videos") ═══
      var videoUrl = "";
      if (this._postVideoFile) {
        if (btn) btn.innerHTML = '<div style="width:18px;height:18px;border:2.5px solid rgba(255,255,255,0.3);border-top-color:#fff;border-radius:50%;animation:spin 0.8s linear infinite;"></div> Enviando vídeo...';

        var ext = this._postVideoFile.name.split(".").pop() || "mp4";
        var fileName = userId + "/" + Date.now() + "-" + Math.random().toString(36).slice(2, 8) + "." + ext;

        var uploadResult = await _sb.storage.from("videos").upload(fileName, this._postVideoFile, {
          cacheControl: "3600",
          upsert: false,
          contentType: this._postVideoFile.type || "video/mp4"
        });

        if (uploadResult.error) {
          console.error("[POST] Erro upload vídeo:", uploadResult.error);
          App.toast("error", "Erro no upload", uploadResult.error.message);
          if (btn) { btn.disabled = false; btn.innerHTML = '<i class="ph ph-paper-plane-tilt" style="font-size:20px;"></i> Publicar no Feed'; }
          return;
        }

        var urlData = _sb.storage.from("videos").getPublicUrl(fileName);
        if (urlData && urlData.data && urlData.data.publicUrl) {
          videoUrl = urlData.data.publicUrl;
        } else if (urlData && urlData.publicUrl) {
          videoUrl = urlData.publicUrl;
        }
        console.log("[POST] Vídeo URL:", videoUrl);
      }

      if (btn) btn.innerHTML = '<div style="width:18px;height:18px;border:2.5px solid rgba(255,255,255,0.3);border-top-color:#fff;border-radius:50%;animation:spin 0.8s linear infinite;"></div> Salvando...';

      var result = await _sb.from("posts").insert({
        id: postId, user_id: userId, user_name: profile ? profile.name : "Usuário",
        user_avatar: profile ? profile.avatar : "", content: content.trim(),
        images: this._postImages, video_url: videoUrl, likes: 0, comments: 0,
        created_at: new Date().toISOString(),
      });

      if (result.error) {
        App.toast("error", "Erro ao publicar", result.error.message);
        if (btn) { btn.disabled = false; btn.innerHTML = '<i class="ph ph-paper-plane-tilt" style="font-size:20px;"></i> Publicar no Feed'; }
        return;
      }

      // Notifica seguidores
      if (typeof Notifications !== "undefined") {
        try {
          var followers = await _sb.from("user_follows").select("follower_id").eq("following_id", userId);
          (followers.data || []).forEach(function(f) {
            if (f.follower_id === userId) return;
            Notifications.create({ user_id: f.follower_id, from_user_id: userId, type: "system", title: "Novo post", message: "fez uma nova publicação no feed", link: "#/feed" });
          });
        } catch(ne) {}
      }

      // XP
      try {
        var pr = await _sb.from("profiles").select("xp, posts_count").eq("id", userId).maybeSingle();
        if (pr.data) { await _sb.from("profiles").update({ xp: (pr.data.xp || 0) + 5, posts_count: (pr.data.posts_count || 0) + 1 }).eq("id", userId); }
      } catch(xe) {}

      App.toast("success", "Post publicado! 🎉", "Seu post está no feed!");
      this._postImages = [];
      this._postVideoFile = null;
      setTimeout(function() { window.location.hash = "#/feed"; }, 1000);

    } catch (e) {
      console.error("[POST] Erro:", e);
      App.toast("error", "Erro", e.message);
      if (btn) { btn.disabled = false; btn.innerHTML = '<i class="ph ph-paper-plane-tilt" style="font-size:20px;"></i> Publicar no Feed'; }
    }
  },

  // ═══════════════════════════════════════
  //  WORK — PUBLICAR OBRA
  // ═══════════════════════════════════════

   handleCreateWork: async function() {
    var self = this;
    var user = this.getUser();
    var type = this.selectedType;
    var t = this.contentTypes[type];

    var title = (document.getElementById("cf-title") || {}).value || "";
    var altTitle = (document.getElementById("cf-alt-title") || {}).value || "";
    var desc = (document.getElementById("cf-desc") || {}).value || "";
    var author = (document.getElementById("cf-author") || {}).value || "";
    var artist = (document.getElementById("cf-artist") || {}).value || "";
    var basedOn = (document.getElementById("cf-based-on") || {}).value || "";
    var publisher = (document.getElementById("cf-publisher") || {}).value || "";
    var isbn = (document.getElementById("cf-isbn") || {}).value || "";
    var status = (document.getElementById("cf-status") || {}).value || "Em andamento";
    var format = (document.getElementById("cf-format") || {}).value || "Digital";
    var demographic = (document.getElementById("cf-demographic") || {}).value || "";
    var ageRating = (document.getElementById("cf-age") || {}).value || "Livre";
    var year = parseInt((document.getElementById("cf-year") || {}).value) || new Date().getFullYear();
    var total = parseInt((document.getElementById("cf-total") || {}).value) || 0;
    var season = (document.getElementById("cf-season") || {}).value || "";
    var tagsRaw = (document.getElementById("cf-tags") || {}).value || "";
    var cover = this._coverData || "";
    var banner = this._bannerData || "";

    if (!title.trim()) { App.toast("error", "Título obrigatório", "Dê um título para sua obra"); return; }
    if (!desc.trim()) { App.toast("error", "Sinopse obrigatória", "Descreva sua obra"); return; }
    if (!author.trim()) { App.toast("error", "Autor obrigatório", "Informe o autor"); return; }

    if (typeof Security !== "undefined") {
      if (Security.isSQLInjection(title) || Security.isSQLInjection(desc) || Security.isSQLInjection(author)) {
        App.toast("error", "Conteúdo inválido", "Detectamos caracteres não permitidos"); return;
      }
      if (!Security.checkRateLimit("create", 3, 300000)) {
        App.toast("warning", "Calma aí!", "Muitas criações. Aguarde 5 minutos."); return;
      }
    }

    var btn = document.getElementById("create-work-btn");
    if (btn) { btn.disabled = true; btn.innerHTML = '<div style="width:20px;height:20px;border:3px solid rgba(255,255,255,0.3);border-top-color:#fff;border-radius:50%;animation:spin 0.8s linear infinite;"></div> Publicando...'; }

    // Upload do trailer (se tiver)
    var trailerUrl = "";
    if (type === "anime" && this._trailerFile) {
      if (btn) btn.innerHTML = '<div style="width:20px;height:20px;border:3px solid rgba(255,255,255,0.3);border-top-color:#fff;border-radius:50%;animation:spin 0.8s linear infinite;"></div> Enviando trailer...';
      var ext = this._trailerFile.name.split(".").pop() || "mp4";
      var fileName = "trailers/" + user.id + "/" + Date.now() + "." + ext;
            try {
        console.log("[TRAILER] Tentando upload:", fileName, this._trailerFile.size, this._trailerFile.type);
        var uploadResult = await _sb.storage.from("videos").upload(fileName, this._trailerFile, {
          cacheControl: "3600", upsert: false, contentType: this._trailerFile.type
        });
        console.log("[TRAILER] Resultado:", uploadResult);
        if (uploadResult.error) {
          console.error("[TRAILER] Erro:", uploadResult.error.message);
          App.toast("warning", "Trailer não enviado", uploadResult.error.message);
        } else {
          var urlData = _sb.storage.from("videos").getPublicUrl(fileName);
          console.log("[TRAILER] URL:", urlData);
          if (urlData && urlData.data && urlData.data.publicUrl) trailerUrl = urlData.data.publicUrl;
          else if (urlData && urlData.publicUrl) trailerUrl = urlData.publicUrl;
        }
      } catch (e) {
        console.error("[TRAILER] Exceção:", e);
      }
    }

    if (btn) btn.innerHTML = '<div style="width:20px;height:20px;border:3px solid rgba(255,255,255,0.3);border-top-color:#fff;border-radius:50%;animation:spin 0.8s linear infinite;"></div> Salvando obra...';

    var tags = tagsRaw.split(",").map(function(tg) { return tg.trim(); }).filter(function(tg) { return tg; });
    var workId = this.uid();

    var work = {
      id: workId, content_type: type, title: title.trim(), alt_title: altTitle.trim(),
      description: desc.trim(), author: author.trim(), author_name: author.trim(), artist_name: artist.trim(),
      based_on: basedOn.trim(), publisher: publisher.trim(), isbn: isbn.trim(), status: status, format: format,
      demographic: demographic, age_rating: ageRating, language: "pt-br", year: year, cover: cover, banner: banner,
      trailer_url: trailerUrl, season: season.trim(), genre: this.selectedGenres.join(", "), tags: tags,
      views_count: 0, likes_count: 0, rating: 0, rating_count: 0, bookmarks_count: 0,
      is_featured: false, is_published: true, created_by: user.id, author_id: user.id, created_at: new Date().toISOString(),
    };

    if (type === "anime") { work.total_episodes = total; }
    else if (this._isBookType(type)) { work.total_pages = total; work.chapters_count = total; }
    else { work.chapters_count = total; }

    var result = await _sb.from("works").insert(work);

    if (result.error) {
      App.toast("error", "Erro ao publicar", result.error.message);
      if (btn) { btn.disabled = false; btn.innerHTML = '<i class="ph ph-rocket-launch" style="font-size: 22px;"></i> Publicar ' + t.label; }
      return;
    }

    // Salva gêneros
    if (self.selectedGenres.length > 0) {
      var genreInserts = self.selectedGenres.map(function(g) { return { id: self.uid(), work_id: workId, genre: g, created_at: new Date().toISOString() }; });
      _sb.from("work_genres").insert(genreInserts);
    }

    // Atualiza contador
    _sb.from("profiles").select("works_count").eq("id", user.id).maybeSingle().then(function(r) {
      if (r.data) _sb.from("profiles").update({ works_count: (r.data.works_count || 0) + 1 }).eq("id", user.id);
    });

    App.toast("success", "Publicado! 🎉", t.label + " criado com sucesso!");
    this._trailerFile = null;
    window.location.hash = "#/work/" + workId;
  },

  // ═══════════════════════════════════════
  //  INIT (chamado pelo router)
  // ═══════════════════════════════════════

  init: function() {}
};