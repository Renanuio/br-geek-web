// ═══════════════════════════════════════════
//  BR-GEEK — WORK DETAIL (visual indie BR)
// ═══════════════════════════════════════════

var WorkDetailPage = {
  work: null,
  chapters: [],
  animeEpisodes: [],
  seasons: [],

  render(workId) {
    return `
      <div style="max-width: 920px; margin: 0 auto;">

        <!-- HERO — banner com granulado + sobreposição -->
        <div style="position: relative; margin-bottom: -70px;">
          <div id="work-banner" style="
            width: 100%; height: 240px; border-radius: 20px 20px 16px 16px; overflow: hidden;
            background: linear-gradient(135deg, #1a1040 0%, #0f1a30 60%, #14213D 100%);
            position: relative;
          ">
            <img id="work-banner-img" src="" style="width: 100%; height: 100%; object-fit: cover; display: none;">
            <div style="position: absolute; inset: 0; background: linear-gradient(to bottom, transparent 20%, #14213D 95%);"></div>
            <!-- Grain sutil -->
            <div style="position: absolute; inset: 0; opacity: 0.04; pointer-events: none; background-image: url('data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 200 200%22><filter id=%22n%22><feTurbulence type=%22fractalNoise%22 baseFrequency=%220.9%22 numOctaves=%224%22 stitchTiles=%22stitch%22/></filter><rect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23n)%22/></svg>');"></div>
          </div>
        </div>

        <!-- INFO PRINCIPAL — capa sobrepondo o banner -->
        <div style="position: relative; padding: 0 24px; display: flex; gap: 22px; margin-bottom: 28px;">
          <!-- Capa com borda glow -->
          <div style="
            width: 140px; height: 200px; border-radius: 14px; overflow: hidden;
            flex-shrink: 0; position: relative;
            box-shadow: 0 0 0 3px #14213D, 0 20px 50px rgba(0,0,0,0.5);
          ">
            <img id="work-cover" src="" alt="" style="width: 100%; height: 100%; object-fit: cover; background: #0f1a30;">
            <div style="position: absolute; inset: 0; border-radius: 14px; border: 1px solid rgba(255,255,255,0.08); pointer-events: none;"></div>
          </div>

          <!-- Texto -->
          <div style="flex: 1; padding-top: 75px; min-width: 0;">
            <div id="work-type-badge" style="
              display: inline-block; padding: 3px 10px; border-radius: 6px;
              background: rgba(255,92,77,0.12); color: #FF5C4D;
              font-size: 10px; font-weight: 800; text-transform: uppercase;
              letter-spacing: 1.5px; margin-bottom: 8px;
            ">...</div>

            <h1 id="work-title" style="
              font-size: 26px; font-weight: 900; color: #F4EDE0;
              margin: 0 0 4px; line-height: 1.15; letter-spacing: -0.5px;
            ">Carregando...</h1>

            <div id="work-author" style="font-size: 13px; color: rgba(244,237,224,0.35); margin-bottom: 12px;"></div>

            <!-- Stats compactos -->
            <div id="work-stats" style="display: flex; gap: 16px; flex-wrap: wrap;"></div>
          </div>
        </div>

               <!-- AÇÕES -->
        <div style="display: flex; gap: 10px; padding: 0 24px; margin-bottom: 32px; flex-wrap: wrap; align-items: center;">
          <button id="work-read-btn" onclick="WorkDetailPage.readFirst()" style="
            padding: 13px 28px; border-radius: 12px; border: none;
            background: #FF5C4D; color: #fff; font-size: 14px; font-weight: 800;
            cursor: pointer; display: flex; align-items: center; gap: 8px;
            box-shadow: 0 4px 20px rgba(255,92,77,0.25);
            transition: all 0.2s; letter-spacing: 0.3px;
          " onmouseover="this.style.transform='translateY(-2px)';this.style.boxShadow='0 6px 28px rgba(255,92,77,0.35)'" onmouseout="this.style.transform='translateY(0)';this.style.boxShadow='0 4px 20px rgba(255,92,77,0.25)'">
            <i class="ph ph-play" style="font-size: 18px;"></i> <span id="read-btn-text">Ler Agora</span>
          </button>

          <button id="work-manage-btn" onclick="WorkDetailPage.manageContent()" style="
            padding: 13px 20px; border-radius: 12px;
            border: 1.5px solid rgba(255,92,77,0.2);
            background: transparent; color: #FF5C4D; font-size: 13px; font-weight: 700;
            cursor: pointer; display: none; align-items: center; gap: 8px;
            transition: all 0.2s;
          " onmouseover="this.style.background='rgba(255,92,77,0.06)'" onmouseout="this.style.background='transparent'">
            <i class="ph ph-plus-circle" style="font-size: 16px;"></i> <span id="manage-btn-text">Gerenciar</span>
          </button>

          <button id="work-fav-btn" onclick="WorkDetailPage.toggleFavorite()" style="
            padding: 13px 18px; border-radius: 12px;
            border: 1.5px solid rgba(244,237,224,0.08);
            background: transparent; color: rgba(244,237,224,0.3);
            cursor: pointer; display: flex; align-items: center; gap: 8px;
            transition: all 0.2s; font-size: 13px; font-weight: 700;
          ">
            <i class="ph ph-heart" id="work-fav-icon" style="font-size: 18px;"></i>
            <span id="work-fav-text">Favoritar</span>
          </button>
        </div>

        <!-- ═══ TRAILER ═══ -->
        <div id="work-trailer-section" style="padding: 0 24px; margin-bottom: 32px; display: none;">
          <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 14px;">
            <div style="width: 4px; height: 22px; border-radius: 2px; background: #E879F9;"></div>
            <div style="font-size: 17px; font-weight: 800; color: #F4EDE0;">Trailer</div>
          </div>
          <div id="work-trailer-player" style="
            border-radius: 14px; overflow: hidden; background: #000;
            border: 1px solid rgba(255,255,255,0.04);
          "></div>
        </div>

        <!-- SINOPSE -->
        <div style="padding: 0 24px; margin-bottom: 28px;">
          <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 12px;">
            <div style="width: 4px; height: 22px; border-radius: 2px; background: #FF5C4D;"></div>
            <div style="font-size: 17px; font-weight: 800; color: #F4EDE0;">Sinopse</div>
          </div>
          <div id="work-desc" style="
            font-size: 14px; color: rgba(244,237,224,0.5);
            line-height: 1.85; padding-left: 14px;
            border-left: 2px solid rgba(244,237,224,0.06);
          ">Carregando...</div>
        </div>

        <!-- GÊNEROS — pills compactos -->
        <div id="work-genres-wrap" style="padding: 0 24px; margin-bottom: 28px; display: none;">
          <div style="display: flex; align-items: center; gap: 10px; margin-bottom: 12px;">
            <div style="width: 4px; height: 22px; border-radius: 2px; background: #FFB84D;"></div>
            <div style="font-size: 17px; font-weight: 800; color: #F4EDE0;">Gêneros</div>
          </div>
          <div id="work-genres" style="display: flex; flex-wrap: wrap; gap: 6px; padding-left: 14px;"></div>
        </div>

        <!-- ═══ CONTEÚDO ═══ -->
        <div style="padding: 0 24px; margin-bottom: 48px;">
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px;">
            <div style="display: flex; align-items: center; gap: 10px;">
              <div style="width: 4px; height: 22px; border-radius: 2px; background: #3B82F6;"></div>
              <div id="work-content-title" style="font-size: 17px; font-weight: 800; color: #F4EDE0;">Capítulos</div>
            </div>
            <div id="work-content-count" style="font-size: 12px; color: rgba(244,237,224,0.2); font-weight: 700;"></div>
          </div>
          <div id="work-content-list"></div>
        </div>

        <div style="height: 40px;"></div>
      </div>
    `;
  },

  async init(workId) {
    if (!workId) return;
    console.log("[WORK] Carregando:", workId);
    await this.loadWork(workId);

    if (this.detectIsAnime()) {
      await this.loadAnimeContent(workId);
    } else {
      await this.loadChapters(workId);
    }
  },

  detectIsAnime() {
    if (!this.work) return false;
    var ct = (this.work.content_type || this.work.type || "").toLowerCase().trim();
    return ct === "anime" || ct === "animes";
  },

  async loadWork(workId) {
    try {
      var r = await _sb.from("works").select("*").eq("id", workId).maybeSingle();
      if (!r.data) { App.toast("error", "Obra não encontrada", ""); return; }

      var w = r.data;
      this.work = w;

      // Banner
      var bannerImg = document.getElementById("work-banner-img");
      if (bannerImg && w.banner) { bannerImg.src = w.banner; bannerImg.style.display = "block"; }

      // Capa
      var coverImg = document.getElementById("work-cover");
      if (coverImg) coverImg.src = w.cover || "https://api.dicebear.com/9.x/shapes/svg?seed=book";

      // Tipo badge — cores por tipo
      var typeBadge = document.getElementById("work-type-badge");
      var typeMap = {
        manga: { color: "#FF5C4D", label: "MANGÁ" },
        manhwa: { color: "#FF8FAB", label: "MANHWA" },
        manhua: { color: "#FFB84D", label: "MANHUA" },
        hq: { color: "#38BDF8", label: "HQ" },
        webtoon: { color: "#A78BFA", label: "WEBTOON" },
        livro: { color: "#4ADE80", label: "LIVRO" },
        book: { color: "#4ADE80", label: "LIVRO" },
        novel: { color: "#FBBF24", label: "NOVEL" },
        lightnovel: { color: "#F472B6", label: "LIGHT NOVEL" },
        light_novel: { color: "#F472B6", label: "LIGHT NOVEL" },
        fanfic: { color: "#69DB7C", label: "FANFIC" },
        anime: { color: "#E879F9", label: "ANIME" },
      };
      var ct = (w.content_type || "manga").toLowerCase().trim();
      var tm = typeMap[ct] || typeMap.manga;
      if (typeBadge) {
        typeBadge.textContent = tm.label;
        typeBadge.style.background = tm.color + "15";
        typeBadge.style.color = tm.color;
      }

      // Título
      var titleEl = document.getElementById("work-title");
      if (titleEl) titleEl.textContent = w.title || "Sem título";

      // Autor
      var authorEl = document.getElementById("work-author");
      if (authorEl) {
        var authorText = w.author_name || w.author || "";
        if (w.artist_name) authorText += " · Arte por " + w.artist_name;
        authorEl.textContent = authorText;
      }

      // Stats — formato compacto e legível
      var statsEl = document.getElementById("work-stats");
      if (statsEl) {
        var stats = [
          { icon: "eye", value: this.formatNum(w.views_count || 0) },
          { icon: "heart", value: this.formatNum(w.likes_count || 0) },
          { icon: "star", value: w.rating ? w.rating.toFixed(1) : "—" },
          { icon: "bookmark-simple", value: this.formatNum(w.bookmarks_count || 0) },
        ];
        statsEl.innerHTML = stats.map(function(s) {
          return '<div style="display:flex;align-items:center;gap:5px;"><i class="ph ph-' + s.icon + '" style="font-size:14px;color:rgba(244,237,224,0.2);"></i><span style="font-size:13px;font-weight:800;color:#F4EDE0;">' + s.value + '</span></div>';
        }).join("");
      }

      // Descrição
      var descEl = document.getElementById("work-desc");
      if (descEl) descEl.textContent = w.description || "Sem sinopse.";

      // Gêneros — pills minimalistas
      if (w.genre) {
        var genresWrap = document.getElementById("work-genres-wrap");
        var genresEl = document.getElementById("work-genres");
        if (genresWrap) genresWrap.style.display = "block";
        if (genresEl) {
          genresEl.innerHTML = w.genre.split(",").map(function(g) {
            g = g.trim();
            if (!g) return "";
            return '<span style="padding:4px 12px;border-radius:6px;background:rgba(244,237,224,0.04);border:1px solid rgba(244,237,224,0.06);color:rgba(244,237,224,0.5);font-size:11px;font-weight:600;letter-spacing:0.3px;">' + g + '</span>';
          }).join("");
        }
      }

      // Trailer
      if (w.trailer_url && w.trailer_url.trim().length > 3) {
        this.renderTrailer(w.trailer_url);
      }

      // Ajustes pra anime
      if (this.detectIsAnime()) {
        var readBtnText = document.getElementById("read-btn-text");
        if (readBtnText) readBtnText.textContent = "Assistir";
        var manageBtnText = document.getElementById("manage-btn-text");
        if (manageBtnText) manageBtnText.textContent = "Episódios";
        var contentTitle = document.getElementById("work-content-title");
        if (contentTitle) contentTitle.textContent = "Temporadas e Episódios";
        var readBtn = document.getElementById("work-read-btn");
        if (readBtn) { readBtn.style.background = "#E879F9"; readBtn.style.boxShadow = "0 4px 20px rgba(232,121,249,0.25)"; }
        var manageBtn = document.getElementById("work-manage-btn");
        if (manageBtn) { manageBtn.style.color = "#E879F9"; manageBtn.style.borderColor = "rgba(232,121,249,0.2)"; }
      }

      // Botão gerenciar — só dono/admin
      var userId = localStorage.getItem("brgeek_user_id") || "";
      var userData = {};
      try { userData = JSON.parse(localStorage.getItem("brgeek_user") || "{}"); } catch(e) {}
      var createdBy = w.created_by || w.author_id || "";
      var isOwner = (createdBy === userId && userId.length > 0);
      var isAdmin = userData.is_admin || userData.role === "admin";
      var manageBtn = document.getElementById("work-manage-btn");
      if (manageBtn && (isOwner || isAdmin)) manageBtn.style.display = "flex";

    } catch (e) {
      console.error("[WORK] Erro:", e);
    }
          // Verifica favoritos/bookmarks
      this.checkInteractions(workId);
            // Verifica se é favorito
      this.checkFavorite(workId);
  },

  formatNum(n) {
    if (n >= 1000000) return (n / 1000000).toFixed(1) + "M";
    if (n >= 1000) return (n / 1000).toFixed(1) + "K";
    return n;
  },

  renderTrailer(url) {
    var section = document.getElementById("work-trailer-section");
    var player = document.getElementById("work-trailer-player");
    if (!section || !player) return;
    section.style.display = "block";

    if (url.includes("youtube.com") || url.includes("youtu.be")) {
      var ytId = "";
      if (url.includes("v=")) ytId = url.split("v=")[1]?.split("&")[0];
      else if (url.includes("youtu.be/")) ytId = url.split("youtu.be/")[1]?.split("?")[0];
      else if (url.includes("embed/")) ytId = url.split("embed/")[1]?.split("?")[0];
      if (ytId) {
        player.innerHTML = '<div style="position:relative;padding-bottom:56.25%;height:0;"><iframe src="https://www.youtube.com/embed/' + ytId + '" style="position:absolute;top:0;left:0;width:100%;height:100%;border:none;" allowfullscreen allow="autoplay; encrypted-media"></iframe></div>';
        return;
      }
    }
    player.innerHTML = '<video src="' + url + '" controls preload="metadata" playsinline style="width:100%;max-height:400px;background:#000;display:block;"></video>';
  },

  // ═══ CAPÍTULOS ═══
  async loadChapters(workId) {
    try {
      var r = await _sb.from("chapters").select("*").eq("work_id", workId).order("number", { ascending: true });
      this.chapters = r.data || [];
      this.renderChaptersList();
    } catch (e) { this.chapters = []; this.renderChaptersList(); }
  },

  renderChaptersList() {
    var container = document.getElementById("work-content-list");
    var countEl = document.getElementById("work-content-count");
    if (!container) return;
    if (countEl) countEl.textContent = this.chapters.length + " cap" + (this.chapters.length !== 1 ? "s" : "");

    if (this.chapters.length === 0) {
      container.innerHTML = this.emptyState("file-text", "Nenhum capítulo", "Os capítulos aparecem aqui quando forem publicados");
      return;
    }

    container.innerHTML = this.chapters.map(function(ch, i) {
      var pagesCount = (ch.pages && ch.pages.length) || ch.page_count || 0;
      var isVip = ch.is_vip;
      return '<a href="#/reader/' + ch.id + '" style="display:flex;align-items:center;gap:14px;padding:14px 16px;border-radius:12px;text-decoration:none;transition:all 0.2s;cursor:pointer;border:1px solid transparent;" onmouseover="this.style.background=\'rgba(255,92,77,0.03)\';this.style.borderColor=\'rgba(255,92,77,0.1)\'" onmouseout="this.style.background=\'transparent\';this.style.borderColor=\'transparent\'">' +
        '<div style="width:40px;height:40px;border-radius:10px;background:rgba(255,92,77,0.08);display:flex;align-items:center;justify-content:center;font-size:14px;font-weight:900;color:#FF5C4D;flex-shrink:0;font-variant-numeric:tabular-nums;">' + (ch.number || "?") + '</div>' +
        '<div style="flex:1;min-width:0;"><div style="font-size:14px;font-weight:700;color:#F4EDE0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + (ch.title || "Capítulo " + (ch.number || "")) + (isVip ? ' <span style="padding:1px 6px;border-radius:4px;background:rgba(255,215,0,0.1);color:#FFD700;font-size:9px;font-weight:800;letter-spacing:0.5px;">VIP</span>' : '') + '</div>' +
        '<div style="font-size:11px;color:rgba(244,237,224,0.18);margin-top:2px;">' + pagesCount + ' pág' + (pagesCount !== 1 ? "s" : "") + '</div></div>' +
        '<i class="ph ph-caret-right" style="font-size:16px;color:rgba(244,237,224,0.1);"></i></a>';
    }).join("");
  },

  // ═══ ANIME ═══
  async loadAnimeContent(workId) {
    try {
      var sr = await _sb.from("work_seasons").select("*").eq("work_id", workId).order("season_number", { ascending: true });
      this.seasons = sr.data || [];
      var er = await _sb.from("work_episodes").select("*").eq("work_id", workId).order("episode_number", { ascending: true });
      this.animeEpisodes = er.data || [];
      this.renderAnimeContent();
    } catch (e) { this.seasons = []; this.animeEpisodes = []; this.renderAnimeContent(); }
  },

  renderAnimeContent() {
    var container = document.getElementById("work-content-list");
    var countEl = document.getElementById("work-content-count");
    if (!container) return;

    if (countEl) countEl.textContent = this.seasons.length + " temp · " + this.animeEpisodes.length + " ep" + (this.animeEpisodes.length !== 1 ? "s" : "");

    if (this.seasons.length === 0 && this.animeEpisodes.length === 0) {
      container.innerHTML = this.emptyState("film-strip", "Sem episódios", "Adicione temporadas pelo botão Gerenciar");
      return;
    }

    var epMap = {};
    this.animeEpisodes.forEach(function(ep) {
      if (!epMap[ep.season_id]) epMap[ep.season_id] = [];
      epMap[ep.season_id].push(ep);
    });

    var html = "";
    this.seasons.forEach(function(season, sIdx) {
      var eps = epMap[season.id] || [];
      var isOpen = sIdx === 0;
      var typeColor = season.type === "arc" ? "#A855F7" : "#E879F9";
      var typeIcon = season.type === "arc" ? "sword" : "stack-simple";

      html += '<div style="margin-bottom:8px;border-radius:14px;overflow:hidden;border:1px solid rgba(244,237,224,0.04);">' +
        '<div onclick="var b=this.nextElementSibling;var a=this.querySelector(\'.sa\');if(b.style.display===\'none\'){b.style.display=\'block\';a.style.transform=\'rotate(0deg)\'}else{b.style.display=\'none\';a.style.transform=\'rotate(-90deg)\'}" style="display:flex;align-items:center;gap:12px;padding:14px 16px;cursor:pointer;transition:background 0.2s;" onmouseover="this.style.background=\'rgba(244,237,224,0.02)\'" onmouseout="this.style.background=\'transparent\'">' +
          '<i class="ph ph-caret-down sa" style="font-size:14px;color:rgba(244,237,224,0.2);transition:transform 0.25s;transform:rotate(' + (isOpen ? '0' : '-90') + 'deg);"></i>' +
          '<div style="width:36px;height:36px;border-radius:10px;background:' + typeColor + '10;display:flex;align-items:center;justify-content:center;flex-shrink:0;"><i class="ph ph-' + typeIcon + '" style="font-size:18px;color:' + typeColor + ';"></i></div>' +
          '<div style="flex:1;"><div style="font-size:14px;font-weight:800;color:' + typeColor + ';">' + (season.name || "Temporada " + season.season_number) + '</div><div style="font-size:10px;color:rgba(244,237,224,0.2);margin-top:1px;">' + eps.length + ' ep' + (eps.length !== 1 ? 's' : '') + '</div></div>' +
        '</div>' +
        '<div style="padding:2px 8px 8px;display:' + (isOpen ? 'block' : 'none') + ';">' +
          (eps.length === 0 ? '<div style="text-align:center;padding:14px;color:rgba(244,237,224,0.1);font-size:11px;">Vazia</div>' :
          eps.map(function(ep) { return WorkDetailPage.renderAnimeEpisodeRow(ep); }).join("")) +
        '</div></div>';
    });

    container.innerHTML = html;
  },

  renderAnimeEpisodeRow(ep) {
    var epTitle = ep.title || ("Ep " + (ep.episode_number || "?"));
    var thumb = ep.thumbnail || "";
    var duration = ep.duration || "";
    var hasVideo = ep.content_url && ep.content_url.length > 3;

    return '<div onclick="WorkDetailPage.playEpisode(\'' + ep.id + '\')" style="display:flex;align-items:center;gap:12px;padding:10px 14px;border-radius:10px;cursor:pointer;transition:all 0.15s;margin-bottom:2px;" onmouseover="this.style.background=\'rgba(232,121,249,0.04)\'" onmouseout="this.style.background=\'transparent\'">' +
      '<div style="width:32px;height:32px;border-radius:8px;background:rgba(232,121,249,0.08);display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:900;color:#E879F9;flex-shrink:0;font-variant-numeric:tabular-nums;">' + (ep.episode_number || "?") + '</div>' +
      (thumb ? '<img src="' + thumb + '" style="width:56px;height:36px;border-radius:6px;object-fit:cover;flex-shrink:0;">' : '') +
      '<div style="flex:1;min-width:0;"><div style="font-size:13px;font-weight:700;color:#F4EDE0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + epTitle + '</div>' +
      '<div style="display:flex;align-items:center;gap:6px;margin-top:1px;">' +
        (duration ? '<span style="font-size:10px;color:rgba(244,237,224,0.15);">' + duration + '</span>' : '') +
        (hasVideo ? '<span style="font-size:9px;color:#2ECC71;font-weight:700;">● vídeo</span>' : '') +
      '</div></div>' +
      '<div style="width:32px;height:32px;border-radius:50%;background:' + (hasVideo ? 'rgba(232,121,249,0.1)' : 'transparent') + ';display:flex;align-items:center;justify-content:center;flex-shrink:0;"><i class="ph ph-play" style="font-size:14px;color:' + (hasVideo ? '#E879F9' : 'rgba(244,237,224,0.1)') + ';"></i></div></div>';
  },

  playEpisode(episodeId) {
    var episodes = this.animeEpisodes || [];
    var ep = episodes.find(function(e) { return e.id === episodeId; });
    if (!ep) return;
    var url = ep.content_url || "";
    if (!url || url.length < 3) { App.toast("info", "Sem vídeo", "Esse episódio ainda não tem vídeo"); return; }

    var isYouTube = url.includes("youtube.com") || url.includes("youtu.be");
    var playerHTML = "";
    if (isYouTube) {
      var ytId = "";
      if (url.includes("v=")) ytId = url.split("v=")[1]?.split("&")[0];
      else if (url.includes("youtu.be/")) ytId = url.split("youtu.be/")[1]?.split("?")[0];
      if (ytId) playerHTML = '<div style="position:relative;padding-bottom:56.25%;height:0;border-radius:10px;overflow:hidden;background:#000;"><iframe src="https://www.youtube.com/embed/' + ytId + '?autoplay=1" style="position:absolute;top:0;left:0;width:100%;height:100%;border:none;" allowfullscreen allow="autoplay; encrypted-media"></iframe></div>';
    } else {
      playerHTML = '<video src="' + url + '" controls autoplay playsinline style="width:100%;max-height:400px;border-radius:10px;background:#000;"></video>';
    }
    if (typeof DailyChallenges !== "undefined") DailyChallenges.onWatchEpisode();
    App.openModal(ep.title || ("Ep " + (ep.episode_number || "")), playerHTML + (ep.description ? '<div style="margin-top:12px;font-size:13px;color:rgba(244,237,224,0.35);line-height:1.6;">' + ep.description + '</div>' : ''));
  },

  readFirst() {
    if (this.detectIsAnime()) {
      if (this.animeEpisodes.length > 0) this.playEpisode(this.animeEpisodes[0].id);
      else App.toast("info", "Sem episódios", "Ainda não tem nenhum publicado");
    } else {
      if (this.chapters.length > 0) window.location.hash = "#/reader/" + this.chapters[0].id;
      else App.toast("info", "Sem capítulos", "Ainda não tem nenhum publicado");
    }
  },

  manageContent() {
    if (!this.work) return;
    var workId = this.work.id;
    if (this.detectIsAnime()) window.location.hash = "#/episodes/" + workId;
    else window.location.hash = "#/chapters/" + workId;
  },

   _isFavorited: false,
  _isBookmarked: false,

  async checkInteractions(workId) {
    if (typeof Interactions === "undefined") return;
    this._isFavorited = await Interactions.isFavoriteWork(workId);
    this._isBookmarked = await Interactions.isBookmarkedWork(workId);
    this.updateInteractionButtons();
  },

  updateInteractionButtons() {
    var favBtn = document.getElementById("work-fav-btn");
    var favIcon = document.getElementById("work-fav-icon");
    var bmBtn = document.getElementById("work-bm-btn");
    var bmIcon = document.getElementById("work-bm-icon");

    if (favBtn && favIcon) {
      if (this._isFavorited) {
        favIcon.className = "ph ph-heart-fill";
        favBtn.style.color = "#FF5C4D";
        favBtn.style.borderColor = "rgba(255,92,77,0.3)";
        favBtn.style.background = "rgba(255,92,77,0.06)";
      } else {
        favIcon.className = "ph ph-heart";
        favBtn.style.color = "rgba(244,237,224,0.3)";
        favBtn.style.borderColor = "rgba(244,237,224,0.08)";
        favBtn.style.background = "transparent";
      }
    }

    if (bmBtn && bmIcon) {
      if (this._isBookmarked) {
        bmIcon.className = "ph ph-bookmark-simple-fill";
        bmBtn.style.color = "#3B82F6";
        bmBtn.style.borderColor = "rgba(59,130,246,0.3)";
        bmBtn.style.background = "rgba(59,130,246,0.06)";
      } else {
        bmIcon.className = "ph ph-bookmark-simple";
        bmBtn.style.color = "rgba(244,237,224,0.3)";
        bmBtn.style.borderColor = "rgba(244,237,224,0.08)";
        bmBtn.style.background = "transparent";
      }
    }
  },

  async checkFavorite(workId) {
    var userId = localStorage.getItem("brgeek_user_id");
    if (!userId || !workId) return;
    try {
      var r = await _sb.from("work_favorites").select("id").eq("user_id", userId).eq("work_id", workId).maybeSingle();
      this._isFavorited = !!r.data;
      this.updateFavBtn();
    } catch (e) {
      console.error("[WORK] Erro checkFavorite:", e);
      this._isFavorited = false;
    }
  },

  updateFavBtn() {
    var btn = document.getElementById("work-fav-btn");
    var icon = document.getElementById("work-fav-icon");
    var text = document.getElementById("work-fav-text");
    if (!btn || !icon || !text) return;

    if (this._isFavorited) {
      icon.className = "ph ph-heart-fill";
      text.textContent = "Favoritado";
      btn.style.color = "#FF5C4D";
      btn.style.borderColor = "rgba(255,92,77,0.3)";
      btn.style.background = "rgba(255,92,77,0.06)";
      btn.onmouseover = function() { this.style.background = 'rgba(255,92,77,0.12)'; };
      btn.onmouseout = function() { this.style.background = 'rgba(255,92,77,0.06)'; };
    } else {
      icon.className = "ph ph-heart";
      text.textContent = "Favoritar";
      btn.style.color = "rgba(244,237,224,0.3)";
      btn.style.borderColor = "rgba(244,237,224,0.08)";
      btn.style.background = "transparent";
      btn.onmouseover = function() { this.style.color = '#FF5C4D'; this.style.borderColor = 'rgba(255,92,77,0.2)'; };
      btn.onmouseout = function() { this.style.color = 'rgba(244,237,224,0.3)'; this.style.borderColor = 'rgba(244,237,224,0.08)'; };
    }
  },

  async toggleFavorite() {
    if (!this.work || !this.work.id) { App.toast("error", "Erro", "Obra não carregou"); return; }
    var userId = localStorage.getItem("brgeek_user_id");
    if (!userId) { App.toast("warning", "Faça login", ""); return; }

    var workId = this.work.id;
    var workTitle = this.work.title || "";

    console.log("[WORK] Toggle favorito. Atual:", this._isFavorited, "| workId:", workId);

    try {
      if (this._isFavorited) {
        // REMOVE
        var delResult = await _sb.from("work_favorites").delete().eq("user_id", userId).eq("work_id", workId);
        console.log("[WORK] Delete result:", delResult);
        if (delResult.error) { console.error("[WORK] Erro delete:", delResult.error); App.toast("error", "Erro", delResult.error.message); return; }
        this._isFavorited = false;
        App.toast("info", "Removido", "Tirado dos favoritos");
      } else {
        // ADICIONA
        var favId = "fav-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6);
        var insResult = await _sb.from("work_favorites").insert({
          id: favId,
          user_id: userId,
          work_id: workId,
          created_at: new Date().toISOString(),
        });

        if (typeof DailyChallenges !== "undefined") DailyChallenges.onFavoriteWork();
        console.log("[WORK] Insert result:", insResult);
        if (insResult.error) { console.error("[WORK] Erro insert:", insResult.error); App.toast("error", "Erro", insResult.error.message); return; }
        this._isFavorited = true;
        App.toast("success", "Favoritado! ❤️", workTitle + " tá nos seus favoritos");

        // XP
        if (typeof XPSystem !== "undefined") {
          XPSystem.giveXP(userId, "favorite_work", workId);
        }
      }
      this.updateFavBtn();
    } catch (e) {
      console.error("[WORK] Erro toggleFavorite:", e);
      App.toast("error", "Deu ruim", "Tenta de novo");
    }
  },
  async toggleBookmark() {
    if (!this.work) return;
    var result = await Interactions.toggleBookmarkWork(this.work.id);
    this._isBookmarked = result;
    this.updateInteractionButtons();
    if (result) App.toast("success", "Salvo! 📚", "Tá na sua biblioteca");
    else App.toast("info", "Removido", "Tirado da biblioteca");
  },

  emptyState(icon, title, subtitle) {
    return '<div style="text-align:center;padding:48px 20px;">' +
      '<div style="width:56px;height:56px;border-radius:16px;background:rgba(244,237,224,0.03);display:flex;align-items:center;justify-content:center;margin:0 auto 12px;"><i class="ph ph-' + icon + '" style="font-size:28px;color:rgba(244,237,224,0.08);"></i></div>' +
      '<div style="font-size:15px;font-weight:700;color:rgba(244,237,224,0.2);margin-bottom:4px;">' + title + '</div>' +
      '<div style="font-size:12px;color:rgba(244,237,224,0.1);">' + subtitle + '</div></div>';
  },
};

window.WorkDetailPage = WorkDetailPage;