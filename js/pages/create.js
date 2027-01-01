// ═══════════════════════════════════════════════════════════
//  BR-GEEK — CREATE PAGE v2
//  Criar Obras (mangá, livro, anime...) + Criar Posts pro Feed
// ═══════════════════════════════════════════════════════════

const CreatePage = {
  selectedType: "manga",
  selectedGenres: [],
  chapters: [],
  _createMode: "work",
  _postImages: [],
  _postVideoFile: null,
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

  // ═══ TIPOS DE CONTEÚDO ═══

  contentTypes: {
    manga:       { label: "Mangá",        icon: "book-open",     color: "#FF5C4D", desc: "Quadrinhos japoneses" },
    manhwa:      { label: "Manhwa",       icon: "scroll",        color: "#FF8FAB", desc: "Quadrinhos coreanos" },
    manhua:      { label: "Manhua",       icon: "yin-yang",      color: "#FFB84D", desc: "Quadrinhos chineses" },
    hq:          { label: "HQ",           icon: "mask-happy",    color: "#38BDF8", desc: "Histórias em quadrinhos" },
    webtoon:     { label: "Webtoon",      icon: "device-mobile", color: "#A78BFA", desc: "Quadrinhos digitais verticais" },
    livro:       { label: "Livro",        icon: "book",          color: "#4ADE80", desc: "Livros e romances" },
    novel:       { label: "Novel",        icon: "book-bookmark", color: "#FBBF24", desc: "Romances literários" },
    lightnovel:  { label: "Light Novel",  icon: "lightbulb",     color: "#F472B6", desc: "Novels leves japonesas" },
    fanfic:      { label: "Fanfic",       icon: "pencil-simple", color: "#69DB7C", desc: "Histórias de fãs" },
    anime:       { label: "Anime",        icon: "television",    color: "#E879F9", desc: "Animes e séries animadas" },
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
    anime:       ["Ação", "Aventura", "Comédia", "Drama", "Fantasia", "Ficção Científica", "Horror", "Isekai", "Mecha", "Romance", "Slice of Life", "Sobrenatural", "Esporte", "Musical", "Psicológico", "Shounen", "Shoujo", "Seinen", "Josei", "Mecha", "Cyberpunk"],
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

  // ═══════════════════════════════════════
  //  RENDER PRINCIPAL — Tabs: Criar Obra | Criar Post
  // ═══════════════════════════════════════

  render: function() {
    var self = this;
    this.selectedGenres = [];
    this.chapters = [];
    this.selectedType = "manga";
    this._createMode = "work";

    var html = `
    <div style="max-width: 800px; margin: 0 auto;">

      <!-- HEADER -->
      <div style="margin-bottom: 28px;">
        <div style="font-size: 30px; font-weight: 900; color: #fff; margin-bottom: 6px;">Criar</div>
        <div style="font-size: 14px; color: rgba(255,255,255,0.4);">Publique obras ou compartilhe no feed</div>
      </div>

      <!-- ═══ TABS: Criar Obra | Criar Post ═══ -->
      <div style="display: flex; gap: 10px; margin-bottom: 24px;">
        <div id="tab-work" onclick="CreatePage.switchMode('work')" style="
          flex: 1; padding: 16px; border-radius: 16px; cursor: pointer; text-align: center;
          border: 2px solid #FF5C4D; background: rgba(255,92,77,0.08);
          transition: all 0.3s;
        ">
          <div style="display: flex; align-items: center; justify-content: center; gap: 10px;">
            <div style="width: 40px; height: 40px; border-radius: 12px; background: rgba(255,92,77,0.15); display: flex; align-items: center; justify-content: center;">
              <i class="ph ph-book-open" style="font-size: 20px; color: #FF5C4D;"></i>
            </div>
            <div style="text-align: left;">
              <div id="tab-work-title" style="font-size: 15px; font-weight: 800; color: #FF5C4D;">Criar Obra</div>
              <div style="font-size: 11px; color: rgba(255,255,255,0.3);">Mangá, Livro, Anime...</div>
            </div>
          </div>
        </div>
        <div id="tab-post" onclick="CreatePage.switchMode('post')" style="
          flex: 1; padding: 16px; border-radius: 16px; cursor: pointer; text-align: center;
          border: 2px solid rgba(255,255,255,0.08); background: rgba(255,255,255,0.02);
          transition: all 0.3s;
        ">
          <div style="display: flex; align-items: center; justify-content: center; gap: 10px;">
            <div style="width: 40px; height: 40px; border-radius: 12px; background: rgba(59,130,246,0.15); display: flex; align-items: center; justify-content: center;">
              <i class="ph ph-chat-circle-text" style="font-size: 20px; color: #3B82F6;"></i>
            </div>
            <div style="text-align: left;">
              <div id="tab-post-title" style="font-size: 15px; font-weight: 800; color: rgba(255,255,255,0.5);">Criar Post</div>
              <div style="font-size: 11px; color: rgba(255,255,255,0.3);">Feed da comunidade</div>
            </div>
          </div>
        </div>
      </div>

      <!-- ═══ CONTEÚDO: CRIAR OBRA ═══ -->
      <div id="create-work-area">
        ${this.renderWorkForm()}
      </div>

      <!-- ═══ CONTEÚDO: CRIAR POST ═══ -->
      <div id="create-post-area" style="display: none;">
        ${this.renderPostForm()}
      </div>

      <div style="height: 40px;"></div>
    </div>`;

    App.renderInMain(html);

    setTimeout(function() {
      if (typeof Upload !== "undefined") Upload.initAll();
    }, 200);
  },

  // ═══════════════════════════════════════
  //  SWITCH MODE (Obra | Post)
  // ═══════════════════════════════════════

  switchMode: function(mode) {
    this._createMode = mode;

    var workArea = document.getElementById("create-work-area");
    var postArea = document.getElementById("create-post-area");
    var tabWork = document.getElementById("tab-work");
    var tabPost = document.getElementById("tab-post");
    var tabWorkTitle = document.getElementById("tab-work-title");
    var tabPostTitle = document.getElementById("tab-post-title");

    if (mode === "work") {
      if (workArea) workArea.style.display = "block";
      if (postArea) postArea.style.display = "none";
      if (tabWork) { tabWork.style.borderColor = "#FF5C4D"; tabWork.style.background = "rgba(255,92,77,0.08)"; }
      if (tabPost) { tabPost.style.borderColor = "rgba(255,255,255,0.08)"; tabPost.style.background = "rgba(255,255,255,0.02)"; }
      if (tabWorkTitle) tabWorkTitle.style.color = "#FF5C4D";
      if (tabPostTitle) tabPostTitle.style.color = "rgba(255,255,255,0.5)";
    } else {
      if (workArea) workArea.style.display = "none";
      if (postArea) postArea.style.display = "block";
      if (tabWork) { tabWork.style.borderColor = "rgba(255,255,255,0.08)"; tabWork.style.background = "rgba(255,255,255,0.02)"; }
      if (tabPost) { tabPost.style.borderColor = "#3B82F6"; tabPost.style.background = "rgba(59,130,246,0.08)"; }
      if (tabWorkTitle) tabWorkTitle.style.color = "rgba(255,255,255,0.5)";
      if (tabPostTitle) tabPostTitle.style.color = "#3B82F6";
    }
  },

  // ═══════════════════════════════════════
  //  WORK FORM (criar obra)
  // ═══════════════════════════════════════

  renderWorkForm: function() {
    var self = this;
    var types = this.contentTypes;

    return `
      <!-- STEP 1: TIPO DE CONTEÚDO -->
      <div style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08); border-radius: 20px; padding: 24px; margin-bottom: 20px;">
        <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 20px;">
          <div style="width: 32px; height: 32px; border-radius: 10px; background: rgba(255,92,77,0.15); display: flex; align-items: center; justify-content: center; color: #FF5C4D; font-weight: 900; font-size: 14px;">1</div>
          <div style="font-size: 18px; font-weight: 800; color: #fff;">Tipo de Conteúdo</div>
        </div>
        <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 10px;">
          ${Object.keys(types).map(function(key) {
            var t = types[key];
            var active = key === self.selectedType;
            return `
              <div id="type-card-${key}" onclick="CreatePage.selectType('${key}')" style="
                padding: 18px 12px; border-radius: 16px; cursor: pointer; text-align: center;
                border: 2px solid ${active ? t.color : "rgba(255,255,255,0.06)"};
                background: ${active ? t.color + "15" : "rgba(255,255,255,0.02)"};
                transition: all 0.3s;
              ">
                <div style="width: 44px; height: 44px; border-radius: 14px; background: ${t.color}20; display: flex; align-items: center; justify-content: center; margin: 0 auto 10px;">
                  <i class="ph ph-${t.icon}" style="font-size: 22px; color: ${t.color};"></i>
                </div>
                <div style="font-size: 13px; font-weight: 800; color: ${active ? t.color : "rgba(255,255,255,0.6)"};">${t.label}</div>
                <div style="font-size: 10px; color: rgba(255,255,255,0.25); margin-top: 3px;">${t.desc}</div>
              </div>
            `;
          }).join("")}
        </div>
      </div>

      <!-- STEP 2: INFORMAÇÕES -->
      <div id="create-info-section" style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08); border-radius: 20px; padding: 24px; margin-bottom: 20px;">
        <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 20px;">
          <div style="width: 32px; height: 32px; border-radius: 10px; background: rgba(255,92,77,0.15); display: flex; align-items: center; justify-content: center; color: #FF5C4D; font-weight: 900; font-size: 14px;">2</div>
          <div style="font-size: 18px; font-weight: 800; color: #fff;">Informações</div>
        </div>
        <div id="create-dynamic-fields">
          ${this.renderDynamicFields("manga")}
        </div>
      </div>

      <!-- STEP 3: CAPA E BANNER -->
      <div style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08); border-radius: 20px; padding: 24px; margin-bottom: 20px;">
        <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 20px;">
          <div style="width: 32px; height: 32px; border-radius: 10px; background: rgba(255,92,77,0.15); display: flex; align-items: center; justify-content: center; color: #FF5C4D; font-weight: 900; font-size: 14px;">3</div>
          <div style="font-size: 18px; font-weight: 800; color: #fff;">Capa e Banner</div>
        </div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
          ${Upload.renderFileInput({ id: "upload-cover", label: "🖼️ CAPA", currentImage: "", height: 220 })}
          ${Upload.renderFileInput({ id: "upload-banner", label: "🖼️ BANNER", currentImage: "", height: 220 })}
        </div>
      </div>

      <!-- STEP 4: GÊNEROS -->
      <div style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08); border-radius: 20px; padding: 24px; margin-bottom: 20px;">
        <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 6px;">
          <div style="width: 32px; height: 32px; border-radius: 10px; background: rgba(255,92,77,0.15); display: flex; align-items: center; justify-content: center; color: #FF5C4D; font-weight: 900; font-size: 14px;">4</div>
          <div style="font-size: 18px; font-weight: 800; color: #fff;">Gêneros</div>
        </div>
        <div style="font-size: 13px; color: rgba(255,255,255,0.35); margin-bottom: 16px; padding-left: 42px;">Selecione até 5 gêneros</div>
        <div id="genres-container" style="display: flex; flex-wrap: wrap; gap: 8px;">${this.renderGenres("manga")}</div>
      </div>

      <!-- BOTÃO PUBLICAR OBRA -->
      <button onclick="CreatePage.handleCreate()" style="
        width: 100%; padding: 18px; border: none; border-radius: 16px;
        background: linear-gradient(135deg, #FF5C4D, #E04030);
        color: #fff; font-size: 17px; font-weight: 900; cursor: pointer;
        display: flex; align-items: center; justify-content: center; gap: 10px;
        box-shadow: 0 8px 30px rgba(255,92,77,0.3); transition: transform 0.2s;
      " onmouseover="this.style.transform='translateY(-2px)'" onmouseout="this.style.transform='translateY(0)'">
        <i class="ph ph-rocket-launch" style="font-size: 22px;"></i>
        Publicar Obra
      </button>
    `;
  },

  // ═══════════════════════════════════════
  //  POST FORM (criar post pro feed)
  // ═══════════════════════════════════════

   renderPostForm: function() {
    var user = this.getUser();
    this._postImages = [];
    this._postVideoFile = null;

    return `
      <div style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08); border-radius: 20px; padding: 24px; margin-bottom: 20px;">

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

        <!-- Texto do post -->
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

        <!-- ═══ IMAGENS ═══ -->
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

        <!-- ═══ VÍDEO DO COMPUTADOR ═══ -->
        <div style="margin-bottom: 18px;">
          <div style="font-size: 12px; font-weight: 700; color: rgba(255,255,255,0.5); margin-bottom: 10px;">VÍDEO (do seu dispositivo — opcional)</div>

          <!-- Área de upload do vídeo -->
          <div id="post-video-area" onclick="CreatePage.pickPostVideo()" style="
            width: 100%; min-height: 140px; border-radius: 14px; border: 2px dashed rgba(255,255,255,0.1);
            background: rgba(255,255,255,0.02); cursor: pointer; display: flex; align-items: center;
            justify-content: center; flex-direction: column; gap: 8px; transition: all 0.3s; position: relative;
          " ondragover="event.preventDefault();this.style.borderColor='#3B82F6';this.style.background='rgba(59,130,246,0.04)'"
             ondragleave="this.style.borderColor='rgba(255,255,255,0.1)';this.style.background='rgba(255,255,255,0.02)'"
             ondrop="event.preventDefault();this.style.borderColor='rgba(255,255,255,0.1)';this.style.background='rgba(255,255,255,0.02)';CreatePage.handleVideoDrop(event)">

            <!-- Preview do vídeo -->
            <div id="post-video-preview" style="display: none; width: 100%; position: relative;">
              <video id="post-video-player" controls style="width: 100%; max-height: 300px; border-radius: 12px; background: #000;"></video>
              <div style="display: flex; align-items: center; justify-content: space-between; margin-top: 8px; padding: 0 4px;">
                <div id="post-video-info" style="font-size: 11px; color: rgba(255,255,255,0.4); display: flex; align-items: center; gap: 6px;">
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

            <!-- Placeholder vazio -->
            <div id="post-video-empty" style="text-align: center; padding: 20px;">
              <div style="width: 56px; height: 56px; border-radius: 16px; background: rgba(59,130,246,0.1); display: flex; align-items: center; justify-content: center; margin: 0 auto 12px;">
                <i class="ph ph-video-camera" style="font-size: 28px; color: #3B82F6;"></i>
              </div>
              <div style="font-size: 14px; font-weight: 700; color: rgba(255,255,255,0.4);">Arraste um vídeo ou clique para escolher</div>
              <div style="font-size: 11px; color: rgba(255,255,255,0.15); margin-top: 4px;">MP4, MOV, WebM — Máximo 50MB</div>
            </div>
          </div>

          <input type="file" id="post-video-input" accept="video/mp4,video/mov,video/webm,video/avi,video/quicktime" style="display: none;" onchange="CreatePage.handleVideoSelect(event)">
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
        <div style="margin-bottom: 18px;">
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
          <div id="post-preview-content" style="
            padding: 16px; background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.06);
            border-radius: 14px; color: #F4EDE0; font-size: 14px; line-height: 1.6;
          "></div>
        </div>

        <!-- Botões -->
        <div style="display: flex; gap: 12px;">
          <button onclick="CreatePage.previewPost()" style="
            flex: 1; padding: 14px; border-radius: 14px; border: 1px solid rgba(255,255,255,0.1);
            background: rgba(255,255,255,0.03); color: rgba(255,255,255,0.5); font-size: 14px;
            font-weight: 700; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 6px;
          ">
            <i class="ph ph-eye" style="font-size: 18px;"></i> Preview
          </button>
          <button onclick="CreatePage.publishPost()" id="post-publish-btn" style="
            flex: 2; padding: 14px; border-radius: 14px; border: none;
            background: linear-gradient(135deg, #3B82F6, #2563EB);
            color: #fff; font-size: 15px; font-weight: 800; cursor: pointer;
            display: flex; align-items: center; justify-content: center; gap: 8px;
            box-shadow: 0 6px 25px rgba(59,130,246,0.3);
          ">
            <i class="ph ph-paper-plane-tilt" style="font-size: 20px;"></i> Publicar no Feed
          </button>
        </div>
      </div>

      <!-- Dicas -->
      <div style="background: rgba(59,130,246,0.04); border: 1px solid rgba(59,130,246,0.1); border-radius: 16px; padding: 18px;">
        <div style="font-size: 13px; font-weight: 800; color: #3B82F6; margin-bottom: 10px;">💡 Dicas para posts incríveis</div>
        <div style="font-size: 12px; color: rgba(255,255,255,0.35); line-height: 1.8;">
          • Use **texto** para <strong>negrito</strong> e *texto* para <em>itálico</em><br>
          • Adicione imagens para mais engajamento<br>
          • Envie vídeos direto do seu computador (MP4, MOV, WebM)<br>
          • Vincule a uma obra pra facilitar a descoberta<br>
          • Use tags pra categorizar seu post
        </div>
      </div>
    `;
  },

  // ═══════════════════════════════════════
  //  POST — IMAGENS
  // ═══════════════════════════════════════

  _postImages: [],

  pickPostImages: function() {
    if (this._postImages.length >= 4) {
      App.toast("warning", "Limite", "Máximo de 4 imagens por post");
      return;
    }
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
        '<button onclick="CreatePage.removePostImage(' + i + ')" style="position:absolute;top:4px;right:4px;width:24px;height:24px;border-radius:8px;background:rgba(255,92,77,0.85);border:none;color:#fff;cursor:pointer;font-size:11px;display:flex;align-items:center;justify-content:center;"><i class="ph ph-x"></i></button>' +
        '</div>';
    }).join("");
  },

  removePostImage: function(i) {
    this._postImages.splice(i, 1);
    this.renderPostImages();
  },

  // ═══════════════════════════════════════
  //  POST — PREVIEW
  // ═══════════════════════════════════════

  previewPost: function() {
    var content = (document.getElementById("post-content") || {}).value || "";
    var previewArea = document.getElementById("post-preview-area");
    var previewContent = document.getElementById("post-preview-content");
    if (!previewArea || !previewContent) return;

    if (!content.trim()) {
      App.toast("warning", "Vazio", "Escreva algo antes de pré-visualizar");
      return;
    }

    previewArea.style.display = "block";

    // Renderiza markdown simples
    var html = content
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>')
      .replace(/\n/g, '<br>');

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

    if (!content.trim()) {
      App.toast("error", "Post vazio", "Escreva algo para publicar");
      return;
    }

    var btn = document.getElementById("post-publish-btn");
    if (btn) {
      btn.disabled = true;
      btn.innerHTML = '<div style="width:18px;height:18px;border:2.5px solid rgba(255,255,255,0.3);border-top-color:#fff;border-radius:50%;animation:spin 0.8s linear infinite;"></div> Publicando...';
    }

    try {
      var profile = await Api.getProfile(userId);
      var postId = "post-" + Date.now() + "-" + Math.random().toString(36).substr(2, 6);

      // ═══ UPLOAD DO VÍDEO (se tiver) ═══
      var videoUrl = "";
      if (this._postVideoFile) {
        if (btn) btn.innerHTML = '<div style="width:18px;height:18px;border:2.5px solid rgba(255,255,255,0.3);border-top-color:#fff;border-radius:50%;animation:spin 0.8s linear infinite;"></div> Enviando vídeo...';

        var userIdStr = userId || "anon";
        var fileName = "videos/" + userIdStr + "/" + Date.now() + "-" + Math.random().toString(36).slice(2, 8) + ".mp4";

        if (_sb.storage && _sb.storage.from) {
          var uploadResult = await _sb.storage.from("brgeek-uploads").upload(fileName, this._postVideoFile, {
            cacheControl: "3600",
            upsert: false,
            contentType: this._postVideoFile.type || "video/mp4"
          });

          if (uploadResult.error) {
            console.error("[POST] Erro upload vídeo:", uploadResult.error);
            App.toast("warning", "Vídeo não enviado", "Erro no upload. Post será publicado sem vídeo.");
          } else {
            var urlData = _sb.storage.from("brgeek-uploads").getPublicUrl(fileName);
            if (urlData && urlData.data && urlData.data.publicUrl) videoUrl = urlData.data.publicUrl;
            else if (urlData && urlData.publicUrl) videoUrl = urlData.publicUrl;
            console.log("[POST] Vídeo URL:", videoUrl);
          }
        } else {
          // Fallback: base64 (só pra vídeos pequenos)
          if (this._postVideoFile.size > 10 * 1024 * 1024) {
            App.toast("warning", "Vídeo muito grande", "Sem storage configurado. Máx 10MB para base64.");
          } else {
            videoUrl = await new Promise(function(resolve) {
              var reader = new FileReader();
              reader.onload = function(e) { resolve(e.target.result); };
              reader.readAsDataURL(CreatePage._postVideoFile);
            });
          }
        }
      }

      if (btn) btn.innerHTML = '<div style="width:18px;height:18px;border:2.5px solid rgba(255,255,255,0.3);border-top-color:#fff;border-radius:50%;animation:spin 0.8s linear infinite;"></div> Salvando post...';

      // ═══ MONTA O POST ═══
      var postData = {
        id: postId,
        user_id: userId,
        user_name: profile ? profile.name : "Usuário",
        user_avatar: profile ? profile.avatar : "",
        content: content.trim(),
        images: this._postImages,
        video_url: videoUrl,
        likes: 0,
        comments: 0,
        created_at: new Date().toISOString(),
      };

      var result = await _sb.from("posts").insert(postData);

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
            Notifications.create({
              user_id: f.follower_id,
              from_user_id: userId,
              type: "system",
              title: "Novo post",
              message: "fez uma nova publicação no feed",
              link: "#/feed",
            });
          });
        } catch(ne) {}
      }

      // XP
      try {
        var pr = await _sb.from("profiles").select("xp, posts_count").eq("id", userId).maybeSingle();
        if (pr.data) {
          await _sb.from("profiles").update({
            xp: (pr.data.xp || 0) + 5,
            posts_count: (pr.data.posts_count || 0) + 1,
          }).eq("id", userId);
        }
      } catch(xe) {}

      App.toast("success", "Post publicado! 🎉", "Seu post está no feed!");
      this._postImages = [];
      this._postVideoFile = null;

      setTimeout(function() {
        window.location.hash = "#/feed";
      }, 1000);

    } catch (e) {
      console.error("[POST] Erro:", e);
      App.toast("error", "Erro", e.message);
      if (btn) { btn.disabled = false; btn.innerHTML = '<i class="ph ph-paper-plane-tilt" style="font-size:20px;"></i> Publicar no Feed'; }
    }
  },

  // ═══════════════════════════════════════
  //  SELECT TYPE (obra)
  // ═══════════════════════════════════════

  selectType: function(type) {
    this.selectedType = type;
    this.selectedGenres = [];

    var self = this;
    Object.keys(this.contentTypes).forEach(function(key) {
      var card = document.getElementById("type-card-" + key);
      if (!card) return;
      var t = self.contentTypes[key];
      var active = key === type;
      card.style.borderColor = active ? t.color : "rgba(255,255,255,0.06)";
      card.style.background = active ? t.color + "15" : "rgba(255,255,255,0.02)";
    });

    var fieldsContainer = document.getElementById("create-dynamic-fields");
    if (fieldsContainer) fieldsContainer.innerHTML = this.renderDynamicFields(type);

    var genresContainer = document.getElementById("genres-container");
    if (genresContainer) genresContainer.innerHTML = this.renderGenres(type);
  },

  // ═══════════════════════════════════════
  //  DYNAMIC FIELDS (obra)
  // ═══════════════════════════════════════

  renderDynamicFields: function(type) {
    var t = this.contentTypes[type] || this.contentTypes.manga;
    var statuses = this.statuses[type] || ["Em andamento", "Concluído"];
    var formats = this.formats[type] || ["Digital"];
    var isBookType = (type === "livro" || type === "novel" || type === "lightnovel");
    var isAnime = (type === "anime");
    var isFanfic = (type === "fanfic");
    var hasArtist = (type === "manga" || type === "manhwa" || type === "manhua" || type === "hq" || type === "webtoon" || type === "lightnovel");
    var hasDemographic = (type === "manga" || type === "manhwa" || type === "manhua" || type === "lightnovel" || type === "anime");

    return `
      <div style="margin-bottom: 18px;">
        <div style="font-size: 12px; font-weight: 700; color: rgba(255,255,255,0.5); margin-bottom: 8px; letter-spacing: 0.5px;">TÍTULO *</div>
        <input id="cf-title" placeholder="Digite o título da obra" style="width: 100%; padding: 14px; background: rgba(255,255,255,0.05); border: 1.5px solid rgba(255,255,255,0.08); border-radius: 12px; color: #fff; font-size: 15px; outline: none; box-sizing: border-box;">
      </div>
      <div style="margin-bottom: 18px;">
        <div style="font-size: 12px; font-weight: 700; color: rgba(255,255,255,0.5); margin-bottom: 8px; letter-spacing: 0.5px;">TÍTULO ALTERNATIVO (opcional)</div>
        <input id="cf-alt-title" placeholder="Título em outro idioma, sigla, etc" style="width: 100%; padding: 14px; background: rgba(255,255,255,0.05); border: 1.5px solid rgba(255,255,255,0.08); border-radius: 12px; color: #fff; font-size: 14px; outline: none; box-sizing: border-box;">
      </div>
      <div style="margin-bottom: 18px;">
        <div style="font-size: 12px; font-weight: 700; color: rgba(255,255,255,0.5); margin-bottom: 8px; letter-spacing: 0.5px;">SINOPSE / DESCRIÇÃO *</div>
        <textarea id="cf-desc" rows="4" placeholder="Sobre o que é essa obra?" style="width: 100%; padding: 14px; background: rgba(255,255,255,0.05); border: 1.5px solid rgba(255,255,255,0.08); border-radius: 12px; color: #fff; font-size: 14px; outline: none; resize: vertical; box-sizing: border-box;"></textarea>
      </div>
      <div style="display: grid; grid-template-columns: ${hasArtist ? "1fr 1fr" : "1fr"}; gap: 12px; margin-bottom: 18px;">
        <div>
          <div style="font-size: 12px; font-weight: 700; color: rgba(255,255,255,0.5); margin-bottom: 8px; letter-spacing: 0.5px;">${isAnime ? "ESTÚDIO / DIRETOR" : isFanfic ? "AUTOR(A) DA FANFIC" : "AUTOR(A)"} *</div>
          <input id="cf-author" placeholder="${isAnime ? "Ex: Studio Ghibli" : isFanfic ? "Seu nome ou pseudônimo" : "Nome do autor"}" style="width: 100%; padding: 14px; background: rgba(255,255,255,0.05); border: 1.5px solid rgba(255,255,255,0.08); border-radius: 12px; color: #fff; font-size: 14px; outline: none; box-sizing: border-box;">
        </div>
        ${hasArtist ? `
        <div>
          <div style="font-size: 12px; font-weight: 700; color: rgba(255,255,255,0.5); margin-bottom: 8px; letter-spacing: 0.5px;">${isAnime ? "ESTÚDIO DE ANIMAÇÃO" : "ARTISTA / DESENHISTA"} (opcional)</div>
          <input id="cf-artist" placeholder="${isAnime ? "Ex: MAPPA, Ufotable" : "Nome do artista"}" style="width: 100%; padding: 14px; background: rgba(255,255,255,0.05); border: 1.5px solid rgba(255,255,255,0.08); border-radius: 12px; color: #fff; font-size: 14px; outline: none; box-sizing: border-box;">
        </div>` : ""}
      </div>
      ${isFanfic ? `<div style="margin-bottom: 18px;"><div style="font-size: 12px; font-weight: 700; color: rgba(255,255,255,0.5); margin-bottom: 8px; letter-spacing: 0.5px;">BASEADO EM (obra original)</div><input id="cf-based-on" placeholder="Ex: Naruto, Harry Potter, Marvel..." style="width: 100%; padding: 14px; background: rgba(255,255,255,0.05); border: 1.5px solid rgba(255,255,255,0.08); border-radius: 12px; color: #fff; font-size: 14px; outline: none; box-sizing: border-box;"></div>` : ""}
      ${isBookType ? `<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 18px;"><div><div style="font-size: 12px; font-weight: 700; color: rgba(255,255,255,0.5); margin-bottom: 8px; letter-spacing: 0.5px;">EDITORA (opcional)</div><input id="cf-publisher" placeholder="Ex: Intrínseca, Rocco..." style="width: 100%; padding: 14px; background: rgba(255,255,255,0.05); border: 1.5px solid rgba(255,255,255,0.08); border-radius: 12px; color: #fff; font-size: 14px; outline: none; box-sizing: border-box;"></div><div><div style="font-size: 12px; font-weight: 700; color: rgba(255,255,255,0.5); margin-bottom: 8px; letter-spacing: 0.5px;">ISBN (opcional)</div><input id="cf-isbn" placeholder="978-85-XXXXX-XX-X" style="width: 100%; padding: 14px; background: rgba(255,255,255,0.05); border: 1.5px solid rgba(255,255,255,0.08); border-radius: 12px; color: #fff; font-size: 14px; outline: none; box-sizing: border-box;"></div></div>` : ""}
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 18px;">
        <div><div style="font-size: 12px; font-weight: 700; color: rgba(255,255,255,0.5); margin-bottom: 8px; letter-spacing: 0.5px;">STATUS</div>
          <select id="cf-status" style="width: 100%; padding: 14px; background: rgba(255,255,255,0.05); border: 1.5px solid rgba(255,255,255,0.08); border-radius: 12px; color: #fff; font-size: 14px; outline: none;">${statuses.map(function(s) { return `<option value="${s}">${s}</option>`; }).join("")}</select></div>
        <div><div style="font-size: 12px; font-weight: 700; color: rgba(255,255,255,0.5); margin-bottom: 8px; letter-spacing: 0.5px;">FORMATO</div>
          <select id="cf-format" style="width: 100%; padding: 14px; background: rgba(255,255,255,0.05); border: 1.5px solid rgba(255,255,255,0.08); border-radius: 12px; color: #fff; font-size: 14px; outline: none;">${formats.map(function(f) { return `<option value="${f}">${f}</option>`; }).join("")}</select></div>
      </div>
      ${hasDemographic ? `<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 18px;"><div><div style="font-size: 12px; font-weight: 700; color: rgba(255,255,255,0.5); margin-bottom: 8px; letter-spacing: 0.5px;">DEMOGRÁFICO</div><select id="cf-demographic" style="width: 100%; padding: 14px; background: rgba(255,255,255,0.05); border: 1.5px solid rgba(255,255,255,0.08); border-radius: 12px; color: #fff; font-size: 14px; outline: none;"><option value="">Selecione</option>${this.demographics.map(function(d) { return `<option value="${d}">${d}</option>`; }).join("")}</select></div><div><div style="font-size: 12px; font-weight: 700; color: rgba(255,255,255,0.5); margin-bottom: 8px; letter-spacing: 0.5px;">FAIXA ETÁRIA</div><select id="cf-age" style="width: 100%; padding: 14px; background: rgba(255,255,255,0.05); border: 1.5px solid rgba(255,255,255,0.08); border-radius: 12px; color: #fff; font-size: 14px; outline: none;">${this.ageRatings.map(function(a) { return `<option value="${a}">${a}</option>`; }).join("")}</select></div></div>` : ""}
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 18px;">
        <div><div style="font-size: 12px; font-weight: 700; color: rgba(255,255,255,0.5); margin-bottom: 8px; letter-spacing: 0.5px;">ANO DE PUBLICAÇÃO</div><input id="cf-year" type="number" placeholder="2025" min="1900" max="2099" style="width: 100%; padding: 14px; background: rgba(255,255,255,0.05); border: 1.5px solid rgba(255,255,255,0.08); border-radius: 12px; color: #fff; font-size: 14px; outline: none; box-sizing: border-box;"></div>
        <div><div style="font-size: 12px; font-weight: 700; color: rgba(255,255,255,0.5); margin-bottom: 8px; letter-spacing: 0.5px;">${isAnime ? "TOTAL DE EPISÓDIOS" : isBookType ? "TOTAL DE PÁGINAS" : "TOTAL DE CAPÍTULOS"}</div><input id="cf-total" type="number" placeholder="${isAnime ? "24" : isBookType ? "350" : "0"}" min="0" style="width: 100%; padding: 14px; background: rgba(255,255,255,0.05); border: 1.5px solid rgba(255,255,255,0.08); border-radius: 12px; color: #fff; font-size: 14px; outline: none; box-sizing: border-box;"></div>
      </div>
      ${isAnime ? `<div style="margin-bottom: 18px;"><div style="font-size: 12px; font-weight: 700; color: rgba(255,255,255,0.5); margin-bottom: 8px; letter-spacing: 0.5px;">TEMPORADA (opcional)</div><input id="cf-season" placeholder="Ex: Temporada 1, Arco de Chunin..." style="width: 100%; padding: 14px; background: rgba(255,255,255,0.05); border: 1.5px solid rgba(255,255,255,0.08); border-radius: 12px; color: #fff; font-size: 14px; outline: none; box-sizing: border-box;"></div><div style="margin-bottom: 18px;"><div style="font-size: 12px; font-weight: 700; color: rgba(255,255,255,0.5); margin-bottom: 8px; letter-spacing: 0.5px;">URL DO TRAILER (opcional)</div><input id="cf-trailer" placeholder="https://youtube.com/..." style="width: 100%; padding: 14px; background: rgba(255,255,255,0.05); border: 1.5px solid rgba(255,255,255,0.08); border-radius: 12px; color: #fff; font-size: 14px; outline: none; box-sizing: border-box;"></div>` : ""}
      <div>
        <div style="font-size: 12px; font-weight: 700; color: rgba(255,255,255,0.5); margin-bottom: 8px; letter-spacing: 0.5px;">TAGS EXTRA (separadas por vírgula)</div>
        <input id="cf-tags" placeholder="Ex: shounen, ação, ninja..." style="width: 100%; padding: 14px; background: rgba(255,255,255,0.05); border: 1.5px solid rgba(255,255,255,0.08); border-radius: 12px; color: #fff; font-size: 14px; outline: none; box-sizing: border-box;">
      </div>
    `;
  },

  // ═══════════════════════════════════════
  //  GENRES
  // ═══════════════════════════════════════

  renderGenres: function(type) {
    var genres = this.genres[type] || this.genres.manga;
    var self = this;
    return genres.map(function(g, i) {
      var active = self.selectedGenres.indexOf(g) >= 0;
      return `<button onclick="CreatePage.toggleGenre('${g}')" id="genre-${i}" style="padding: 8px 18px; border-radius: 10px; cursor: pointer; font-size: 13px; font-weight: 600; border: 1.5px solid ${active ? "#FF5C4D" : "rgba(255,255,255,0.08)"}; background: ${active ? "rgba(255,92,77,0.15)" : "rgba(255,255,255,0.03)"}; color: ${active ? "#FF5C4D" : "rgba(255,255,255,0.5)"}; transition: all 0.2s;">${g}</button>`;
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
    var self = this;
    genres.forEach(function(g, i) {
      var btn = document.getElementById("genre-" + i);
      if (!btn) return;
      var active = self.selectedGenres.indexOf(g) >= 0;
      btn.style.borderColor = active ? "#FF5C4D" : "rgba(255,255,255,0.08)";
      btn.style.background = active ? "rgba(255,92,77,0.15)" : "rgba(255,255,255,0.03)";
      btn.style.color = active ? "#FF5C4D" : "rgba(255,255,255,0.5)";
    });
  },

  // ═══════════════════════════════════════
  //  HANDLE CREATE (obra)
  // ═══════════════════════════════════════

  handleCreate: function() {
    var self = this;
    var user = this.getUser();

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
    var trailerUrl = (document.getElementById("cf-trailer") || {}).value || "";
    var tagsRaw = (document.getElementById("cf-tags") || {}).value || "";
    var cover = Upload.getValue("upload-cover") || "";
    var banner = Upload.getValue("upload-banner") || "";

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

    var tags = tagsRaw.split(",").map(function(t) { return t.trim(); }).filter(function(t) { return t; });
    App.toast("info", "Publicando...", "Aguarde");
    var workId = this.uid();

    var work = {
      id: workId, content_type: this.selectedType, title: title.trim(), alt_title: altTitle.trim(),
      description: desc.trim(), author: author.trim(), author_name: author.trim(), artist_name: artist.trim(),
      based_on: basedOn.trim(), publisher: publisher.trim(), isbn: isbn.trim(), status: status, format: format,
      demographic: demographic, age_rating: ageRating, language: "pt-br", year: year, cover: cover, banner: banner,
      trailer_url: trailerUrl.trim(), season: season.trim(), genre: this.selectedGenres.join(", "), tags: tags,
      views_count: 0, likes_count: 0, rating: 0, rating_count: 0, bookmarks_count: 0,
      is_featured: false, is_published: true, created_by: user.id, author_id: user.id, created_at: new Date().toISOString(),
    };

    if (this.selectedType === "anime") { work.total_episodes = total; }
    else if (this.selectedType === "livro" || this.selectedType === "novel" || this.selectedType === "lightnovel") { work.total_pages = total; work.chapters_count = total; }
    else { work.chapters_count = total; }

    _sb.from("works").insert(work).then(function(result) {
      if (result.error) { App.toast("error", "Erro ao publicar", result.error.message); return; }

      if (self.selectedGenres.length > 0) {
        var genreInserts = self.selectedGenres.map(function(g) { return { id: self.uid(), work_id: workId, genre: g, created_at: new Date().toISOString() }; });
        _sb.from("work_genres").insert(genreInserts);
      }

      _sb.from("profiles").select("works_count").eq("id", user.id).maybeSingle().then(function(r) {
        if (r.data) _sb.from("profiles").update({ works_count: (r.data.works_count || 0) + 1 }).eq("id", user.id);
      });

      var typeLabel = self.contentTypes[self.selectedType].label;
      App.toast("success", "Publicado!", typeLabel + " criado com sucesso!");
      window.location.hash = "#/work/" + workId;
    });
  },

  init: function() {
    if (typeof Upload !== "undefined") Upload.initAll();

    // Character count no post
    setTimeout(function() {
      var textarea = document.getElementById("post-content");
      var counter = document.getElementById("post-char-count");
      if (textarea && counter) {
        textarea.addEventListener("input", function() {
          counter.textContent = textarea.value.length + " caracteres";
        });
      }
    }, 300);
  },
};