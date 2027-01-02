// ═══════════════════════════════════════════
//  BR-GEEK — WORK DETAIL PAGE
//  Página da obra + Trailer + Capítulos/Episódios
// ═══════════════════════════════════════════

const WorkDetailPage = {
  work: null,
  chapters: [],
  episodes: [],
  seasons: [],

  render(workId) {
    return `
      <div style="max-width: 900px; margin: 0 auto;">

        <!-- BANNER -->
        <div id="work-banner" style="
          width: 100%; height: 220px; border-radius: 20px; overflow: hidden;
          background: linear-gradient(135deg, rgba(255,92,77,0.15), rgba(255,92,77,0.03));
          margin-bottom: -60px; position: relative;
        ">
          <img id="work-banner-img" src="" style="width: 100%; height: 100%; object-fit: cover; display: none;">
          <div style="position: absolute; inset: 0; background: linear-gradient(to top, rgba(10,10,20,0.95), transparent 60%);"></div>
        </div>

        <!-- INFO PRINCIPAL -->
        <div style="position: relative; padding: 0 20px; display: flex; gap: 20px; margin-bottom: 24px;">
          <div style="width: 130px; height: 185px; border-radius: 16px; overflow: hidden; border: 3px solid rgba(255,255,255,0.1); box-shadow: 0 15px 40px rgba(0,0,0,0.4); flex-shrink: 0;">
            <img id="work-cover" src="" alt="" style="width: 100%; height: 100%; object-fit: cover; background: var(--bg-surface);">
          </div>
          <div style="flex: 1; padding-top: 65px;">
            <div id="work-type-badge" style="display: inline-block; padding: 4px 12px; border-radius: 8px; background: rgba(255,92,77,0.15); color: #FF5C4D; font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 8px;">...</div>
            <div id="work-title" style="font-size: 24px; font-weight: 900; color: #fff; margin-bottom: 4px; line-height: 1.2;">Carregando...</div>
            <div id="work-author" style="font-size: 13px; color: rgba(255,255,255,0.4); margin-bottom: 10px;"></div>
            <div id="work-stats" style="display: flex; gap: 14px; flex-wrap: wrap;"></div>
          </div>
        </div>

        <!-- AÇÕES -->
        <div style="display: flex; gap: 10px; padding: 0 20px; margin-bottom: 24px; flex-wrap: wrap;">
          <button id="work-read-btn" onclick="WorkDetailPage.readFirst()" style="padding: 12px 24px; border-radius: 12px; border: none; background: linear-gradient(135deg, #FF5C4D, #E04030); color: #fff; font-size: 14px; font-weight: 800; cursor: pointer; display: flex; align-items: center; gap: 8px; box-shadow: 0 8px 25px rgba(255,92,77,0.3); transition: transform 0.2s;" onmouseover="this.style.transform='translateY(-2px)'" onmouseout="this.style.transform='translateY(0)'">
            <i class="ph ph-play" style="font-size: 18px;"></i> <span id="read-btn-text">Ler Agora</span>
          </button>
          <button id="work-manage-btn" onclick="WorkDetailPage.manageContent()" style="padding: 12px 20px; border-radius: 12px; border: 1.5px solid rgba(255,92,77,0.25); background: rgba(255,92,77,0.06); color: #FF5C4D; font-size: 13px; font-weight: 700; cursor: pointer; display: none; align-items: center; gap: 8px; transition: all 0.2s;" onmouseover="this.style.background='rgba(255,92,77,0.12)'" onmouseout="this.style.background='rgba(255,92,77,0.06)'">
            <i class="ph ph-plus-circle" style="font-size: 16px;"></i> <span id="manage-btn-text">Gerenciar Capítulos</span>
          </button>
          <button onclick="WorkDetailPage.toggleFavorite()" style="padding: 12px 18px; border-radius: 12px; border: 1.5px solid rgba(255,255,255,0.08); background: rgba(255,255,255,0.03); color: rgba(255,255,255,0.5); font-size: 13px; font-weight: 700; cursor: pointer; display: flex; align-items: center; gap: 8px;">
            <i class="ph ph-heart" style="font-size: 16px;"></i> Favoritar
          </button>
        </div>

        <!-- ═══ TRAILER (só aparece se tiver) ═══ -->
        <div id="work-trailer-section" style="padding: 0 20px; margin-bottom: 28px; display: none;">
          <div style="font-size: 18px; font-weight: 800; color: #fff; margin-bottom: 12px; display: flex; align-items: center; gap: 8px;">
            <i class="ph ph-film-strip" style="color: #E879F9; font-size: 20px;"></i> Trailer
          </div>
          <div id="work-trailer-player" style="border-radius: 16px; overflow: hidden; background: #000; border: 1px solid rgba(255,255,255,0.06);"></div>
        </div>

        <!-- SINOPSE -->
        <div style="padding: 0 20px; margin-bottom: 24px;">
          <div style="font-size: 18px; font-weight: 800; color: #fff; margin-bottom: 10px;">Sinopse</div>
          <div id="work-desc" style="font-size: 14px; color: rgba(255,255,255,0.55); line-height: 1.8; padding: 18px; background: rgba(255,255,255,0.02); border-radius: 14px; border: 1px solid rgba(255,255,255,0.05);">Carregando...</div>
        </div>

        <!-- GÊNEROS -->
        <div id="work-genres-wrap" style="padding: 0 20px; margin-bottom: 24px; display: none;">
          <div style="font-size: 18px; font-weight: 800; color: #fff; margin-bottom: 10px;">Gêneros</div>
          <div id="work-genres" style="display: flex; flex-wrap: wrap; gap: 8px;"></div>
        </div>

        <!-- ═══ CONTEÚDO (Capítulos OU Temporadas/Episódios) ═══ -->
        <div style="padding: 0 20px; margin-bottom: 40px;">
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px;">
            <div id="work-content-title" style="font-size: 18px; font-weight: 800; color: #fff;">Capítulos</div>
            <div id="work-content-count" style="font-size: 13px; color: rgba(255,255,255,0.3);"></div>
          </div>
          <div id="work-content-list"></div>
        </div>

        <div style="height: 40px;"></div>
      </div>
    `;
  },

   async init(workId) {
    if (!workId) return;
    await this.loadWork(workId);

    var isAnime = this.work && (this.work.content_type || "").toLowerCase() === "anime";

    if (isAnime) {
      await this.loadAnimeEpisodes(workId);
    } else {
      await this.loadChapters(workId);
    }
  },

  async loadAnimeEpisodes(workId) {
    try {
      // Carrega temporadas
      var sr = await _sb.from("work_seasons").select("*").eq("work_id", workId).order("season_number", { ascending: true });
      var seasons = sr.data || [];

      // Carrega episódios
      var er = await _sb.from("work_episodes").select("*").eq("work_id", workId).order("episode_number", { ascending: true });
      var episodes = er.data || [];

      // Renderiza na seção de capítulos
      var container = document.getElementById("work-chapters");
      if (!container) return;

      var countEl = document.getElementById("work-content-count") || document.getElementById("work-chapters-count");
      if (countEl) countEl.textContent = seasons.length + " temp · " + episodes.length + " eps";

      // Muda título pra "Episódios"
      var titleEls = document.querySelectorAll("h3");
      titleEls.forEach(function(el) {
        if (el.textContent.includes("Capítulo") || el.textContent.includes("Capitulo")) {
          el.textContent = "Temporadas e Episódios";
        }
      });

      if (seasons.length === 0 && episodes.length === 0) {
        container.innerHTML = '<div style="text-align: center; padding: 40px; background: rgba(255,255,255,0.02); border-radius: 16px;"><div style="font-size: 32px; margin-bottom: 8px;">🎬</div><div style="font-size: 15px; color: var(--text-muted);">Nenhum episódio ainda</div></div>';
        return;
      }

      // Agrupa episódios por season_id
      var epMap = {};
      episodes.forEach(function(ep) {
        if (!epMap[ep.season_id]) epMap[ep.season_id] = [];
        epMap[ep.season_id].push(ep);
      });

      container.innerHTML = seasons.map(function(season, sIdx) {
        var eps = epMap[season.id] || [];
        var isOpen = sIdx === 0;

        return '<div style="margin-bottom: 12px; border: 1px solid rgba(255,255,255,0.06); border-radius: 14px; overflow: hidden; background: rgba(255,255,255,0.01);">' +
          '<div onclick="var b=this.nextElementSibling;var a=this.querySelector(\'.s-arrow\');if(b.style.display===\'none\'){b.style.display=\'block\';a.style.transform=\'rotate(0deg)\'}else{b.style.display=\'none\';a.style.transform=\'rotate(-90deg)\'}" style="display:flex;align-items:center;gap:12px;padding:14px 16px;cursor:pointer;">' +
            '<i class="ph ph-caret-down s-arrow" style="font-size:16px;color:rgba(255,255,255,0.3);transition:transform 0.3s;transform:rotate(' + (isOpen ? '0' : '-90') + 'deg);"></i>' +
            '<div style="flex:1;"><div style="font-size:15px;font-weight:800;color:#E879F9;">' + season.name + '</div><div style="font-size:11px;color:rgba(255,255,255,0.25);margin-top:2px;">' + eps.length + ' episódio' + (eps.length !== 1 ? 's' : '') + '</div></div>' +
          '</div>' +
          '<div style="padding:4px 8px 8px;display:' + (isOpen ? 'block' : 'none') + ';">' +
            (eps.length === 0 ? '<div style="text-align:center;padding:16px;color:rgba(255,255,255,0.15);font-size:12px;">Sem episódios</div>' :
            eps.map(function(ep) {
              return '<div onclick="WorkDetailPage.playEpisode(\'' + ep.id + '\')" style="display:flex;align-items:center;gap:12px;padding:10px 14px;border-radius:10px;cursor:pointer;transition:all 0.2s;margin-bottom:4px;" onmouseover="this.style.background=\'rgba(232,121,249,0.05)\'" onmouseout="this.style.background=\'transparent\'">' +
                '<div style="width:36px;height:36px;border-radius:10px;background:rgba(232,121,249,0.1);display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:900;color:#E879F9;flex-shrink:0;">' + (ep.episode_number || "?") + '</div>' +
                (ep.thumbnail ? '<img src="' + ep.thumbnail + '" style="width:64px;height:40px;border-radius:8px;object-fit:cover;flex-shrink:0;">' : '') +
                '<div style="flex:1;min-width:0;"><div style="font-size:13px;font-weight:700;color:#fff;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + (ep.title || "Episódio " + ep.episode_number) + '</div>' + (ep.duration ? '<div style="font-size:10px;color:rgba(255,255,255,0.2);margin-top:2px;">' + ep.duration + '</div>' : '') + '</div>' +
                '<div style="width:32px;height:32px;border-radius:50%;background:rgba(232,121,249,0.15);display:flex;align-items:center;justify-content:center;flex-shrink:0;"><i class="ph ph-play" style="font-size:14px;color:#E879F9;"></i></div></div>';
            }).join("")) +
          '</div></div>';
      }).join("");

      // Guarda pra usar no playEpisode
      this._animeEpisodes = episodes;
    } catch (e) {
      console.error("[WORK] Erro episodes:", e);
    }
  },

  playEpisode(episodeId) {
    var episodes = this._animeEpisodes || [];
    var ep = episodes.find(function(e) { return e.id === episodeId; });
    if (!ep) return;

    var url = ep.content_url || "";
    if (!url) { App.toast("info", "Sem vídeo", "Este episódio ainda não tem vídeo"); return; }

    var isYouTube = url.includes("youtube.com") || url.includes("youtu.be");
    var playerHTML = "";

    if (isYouTube) {
      var ytId = "";
      if (url.includes("v=")) ytId = url.split("v=")[1]?.split("&")[0];
      else if (url.includes("youtu.be/")) ytId = url.split("youtu.be/")[1]?.split("?")[0];
      if (ytId) playerHTML = '<div style="position:relative;padding-bottom:56.25%;height:0;border-radius:12px;overflow:hidden;background:#000;"><iframe src="https://www.youtube.com/embed/' + ytId + '?autoplay=1" style="position:absolute;top:0;left:0;width:100%;height:100%;border:none;" allowfullscreen allow="autoplay"></iframe></div>';
    } else {
      playerHTML = '<video src="' + url + '" controls autoplay style="width:100%;max-height:400px;border-radius:12px;background:#000;"><source src="' + url + '" type="video/mp4"></video>';
    }

    App.openModal(ep.title || "Episódio", playerHTML + (ep.description ? '<div style="margin-top:12px;font-size:13px;color:rgba(255,255,255,0.4);line-height:1.6;">' + ep.description + '</div>' : ''));
  },

  isAnime() {
    return this.work && (this.work.content_type === "anime" || this.work.content_type === "Anime");
  },

  // ═══ LOAD WORK ═══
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

      // Tipo
      var typeBadge = document.getElementById("work-type-badge");
      var typeColors = { manga: "#FF5C4D", manhwa: "#FF6B9D", manhua: "#FFB84D", hq: "#3B82F6", webtoon: "#00D4FF", book: "#2ECC71", novel: "#F59E0B", light_novel: "#A78BFA", fanfic: "#EC4899", anime: "#E879F9" };
      var ct = w.content_type || "manga";
      if (typeBadge) {
        typeBadge.textContent = ct.toUpperCase();
        typeBadge.style.background = (typeColors[ct] || "#FF5C4D") + "20";
        typeBadge.style.color = typeColors[ct] || "#FF5C4D";
      }

      // Título
      var titleEl = document.getElementById("work-title");
      if (titleEl) titleEl.textContent = w.title || "Sem título";

      // Autor
      var authorEl = document.getElementById("work-author");
      if (authorEl) authorEl.textContent = (w.author_name || w.author || "") + (w.artist_name ? " · Arte: " + w.artist_name : "");

      // Stats
      var statsEl = document.getElementById("work-stats");
      if (statsEl) {
        statsEl.innerHTML = [
          { icon: "eye", value: w.views_count || 0, label: "views" },
          { icon: "heart", value: w.likes_count || 0, label: "likes" },
          { icon: "star", value: w.rating || 0, label: "nota" },
          { icon: "bookmark", value: w.bookmarks_count || 0, label: "salvos" },
          { icon: this.isAnime() ? "film-strip" : "file-text", value: this.isAnime() ? (w.total_episodes || 0) : (w.chapters_count || 0), label: this.isAnime() ? "eps" : "caps" },
        ].map(function(s) {
          return '<div style="display: flex; align-items: center; gap: 5px;"><i class="ph ph-' + s.icon + '" style="font-size: 14px; color: rgba(255,255,255,0.3);"></i><span style="font-size: 13px; font-weight: 800; color: #fff;">' + s.value + '</span><span style="font-size: 10px; color: rgba(255,255,255,0.25);">' + s.label + '</span></div>';
        }).join("");
      }

      // Descrição
      var descEl = document.getElementById("work-desc");
      if (descEl) descEl.textContent = w.description || "Sem descrição.";

      // Gêneros
      if (w.genre) {
        var genresWrap = document.getElementById("work-genres-wrap");
        var genresEl = document.getElementById("work-genres");
        if (genresWrap) genresWrap.style.display = "block";
        if (genresEl) {
          genresEl.innerHTML = w.genre.split(",").map(function(g) {
            g = g.trim();
            return '<span style="padding: 5px 14px; border-radius: 8px; background: rgba(255,92,77,0.08); border: 1px solid rgba(255,92,77,0.15); color: #FF5C4D; font-size: 12px; font-weight: 700;">' + g + '</span>';
          }).join("");
        }
      }

      // ═══ TRAILER ═══
      if (w.trailer_url && w.trailer_url.length > 5) {
        this.renderTrailer(w.trailer_url);
      }

      // ═══ Ajustes pra anime ═══
      if (this.isAnime()) {
        var readBtnText = document.getElementById("read-btn-text");
        if (readBtnText) readBtnText.textContent = "Assistir";
        var manageBtnText = document.getElementById("manage-btn-text");
        if (manageBtnText) manageBtnText.textContent = "Gerenciar Temporadas";
        var contentTitle = document.getElementById("work-content-title");
        if (contentTitle) contentTitle.textContent = "Temporadas e Episódios";
      }

      // Botão Gerenciar
      var userId = localStorage.getItem("brgeek_user_id") || "";
      var userData = JSON.parse(localStorage.getItem("brgeek_user") || "{}");
      var isOwner = (w.created_by === userId || w.author_id === userId);
      var isAdmin = userData.is_admin || userData.role === "admin";
      var manageBtn = document.getElementById("work-manage-btn");
      if (manageBtn && (isOwner || isAdmin)) manageBtn.style.display = "flex";

    } catch (e) {
      console.error("[WORK] Erro:", e);
    }
  },

  // ═══ RENDER TRAILER ═══
   renderTrailer(url) {
    // Cria a seção do trailer se não existir
    var existing = document.getElementById("work-trailer-section");
    if (!existing) {
      // Insere depois dos botões de ação
      var actionsDiv = document.getElementById("work-read-btn");
      if (actionsDiv && actionsDiv.parentElement) {
        var trailerDiv = document.createElement("div");
        trailerDiv.id = "work-trailer-section";
        trailerDiv.style.cssText = "padding: 0 20px; margin-bottom: 28px;";
        trailerDiv.innerHTML = '<div style="font-size: 18px; font-weight: 800; color: #fff; margin-bottom: 12px; display: flex; align-items: center; gap: 8px;"><i class="ph ph-film-strip" style="color: #E879F9; font-size: 20px;"></i> Trailer</div><div id="work-trailer-player" style="border-radius: 16px; overflow: hidden; background: #000; border: 1px solid rgba(255,255,255,0.06);"></div>';
        actionsDiv.parentElement.parentElement.insertBefore(trailerDiv, actionsDiv.parentElement.nextSibling);
      }
    }

    var player = document.getElementById("work-trailer-player");
    if (!player) return;

    // YouTube
    if (url.includes("youtube.com") || url.includes("youtu.be")) {
      var ytId = "";
      if (url.includes("v=")) ytId = url.split("v=")[1]?.split("&")[0];
      else if (url.includes("youtu.be/")) ytId = url.split("youtu.be/")[1]?.split("?")[0];
      if (ytId) {
        player.innerHTML = '<div style="position: relative; padding-bottom: 56.25%; height: 0;"><iframe src="https://www.youtube.com/embed/' + ytId + '" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: none;" allowfullscreen allow="autoplay"></iframe></div>';
      }
    }
    // Vídeo direto
    else {
      player.innerHTML = '<video src="' + url + '" controls preload="metadata" style="width: 100%; max-height: 400px; background: #000; display: block;"><source src="' + url + '" type="video/mp4"></video>';
    }
  },

  // ═══ LOAD CHAPTERS (mangá, livro, etc) ═══
  async loadChapters(workId) {
    try {
      var r = await _sb.from("chapters").select("*").eq("work_id", workId).order("number", { ascending: true });
      this.chapters = r.data || [];
      this.renderChaptersList();
    } catch (e) {
      this.chapters = [];
      this.renderChaptersList();
    }
  },

  renderChaptersList() {
    var container = document.getElementById("work-content-list");
    var countEl = document.getElementById("work-content-count");
    if (!container) return;
    if (countEl) countEl.textContent = this.chapters.length + " capítulo" + (this.chapters.length !== 1 ? "s" : "");

    if (this.chapters.length === 0) {
      container.innerHTML = '<div style="text-align: center; padding: 40px 20px;"><div style="width: 60px; height: 60px; border-radius: 18px; background: rgba(255,255,255,0.03); display: flex; align-items: center; justify-content: center; margin: 0 auto 14px;"><i class="ph ph-file-text" style="font-size: 30px; color: rgba(255,255,255,0.1);"></i></div><div style="font-size: 15px; font-weight: 700; color: rgba(255,255,255,0.2); margin-bottom: 4px;">Nenhum capítulo publicado</div><div style="font-size: 12px; color: rgba(255,255,255,0.12);">Os capítulos aparecerão aqui quando forem adicionados</div></div>';
      return;
    }

    container.innerHTML = this.chapters.map(function(ch) {
      var pagesCount = (ch.pages && ch.pages.length) || ch.page_count || 0;
      return '<a href="#/reader/' + ch.id + '" style="display: flex; align-items: center; gap: 14px; padding: 14px 16px; border-radius: 12px; background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.05); margin-bottom: 8px; text-decoration: none; transition: all 0.3s; cursor: pointer;" onmouseover="this.style.borderColor=\'rgba(255,92,77,0.2)\'; this.style.background=\'rgba(255,92,77,0.03)\'" onmouseout="this.style.borderColor=\'rgba(255,255,255,0.05)\'; this.style.background=\'rgba(255,255,255,0.02)\'">' +
        '<div style="width: 40px; height: 40px; border-radius: 10px; background: rgba(255,92,77,0.1); display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 900; color: #FF5C4D; flex-shrink: 0;">' + (ch.number || "?") + '</div>' +
        '<div style="flex: 1; min-width: 0;"><div style="font-size: 14px; font-weight: 700; color: #fff; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">' + (ch.title || "Capítulo " + (ch.number || "")) + (ch.is_vip ? ' <span style="padding: 2px 6px; border-radius: 4px; background: rgba(255,215,0,0.1); color: #FFD700; font-size: 9px; font-weight: 800;">👑 VIP</span>' : '') + '</div><div style="font-size: 11px; color: rgba(255,255,255,0.2); margin-top: 2px;">' + pagesCount + ' página' + (pagesCount !== 1 ? "s" : "") + '</div></div>' +
        '<div style="width: 32px; height: 32px; border-radius: 8px; background: rgba(255,255,255,0.03); display: flex; align-items: center; justify-content: center; flex-shrink: 0;"><i class="ph ph-caret-right" style="font-size: 14px; color: rgba(255,255,255,0.2);"></i></div></a>';
    }).join("");
  },

  // ═══ LOAD SEASONS AND EPISODES (anime) ═══
  async loadSeasonsAndEpisodes(workId) {
    try {
      var r = await _sb.from("work_episodes").select("*").eq("work_id", workId).order("season_number", { ascending: true }).order("episode_number", { ascending: true });
      this.episodes = r.data || [];

      // Agrupa por temporada
      var seasonMap = {};
      this.episodes.forEach(function(ep) {
        var sn = ep.season_number || 1;
        if (!seasonMap[sn]) seasonMap[sn] = { number: sn, title: ep.season_title || ("Temporada " + sn), episodes: [] };
        seasonMap[sn].episodes.push(ep);
      });
      this.seasons = Object.values(seasonMap).sort(function(a, b) { return a.number - b.number; });

      this.renderSeasonsList();
    } catch (e) {
      console.error("[WORK] Erro episodes:", e);
      this.seasons = [];
      this.renderSeasonsList();
    }
  },

  renderSeasonsList() {
    var container = document.getElementById("work-content-list");
    var countEl = document.getElementById("work-content-count");
    if (!container) return;

    var totalEps = this.episodes.length;
    if (countEl) countEl.textContent = this.seasons.length + " temp · " + totalEps + " ep" + (totalEps !== 1 ? "s" : "");

    if (this.seasons.length === 0) {
      container.innerHTML = '<div style="text-align: center; padding: 40px 20px;"><div style="width: 60px; height: 60px; border-radius: 18px; background: rgba(255,255,255,0.03); display: flex; align-items: center; justify-content: center; margin: 0 auto 14px;"><i class="ph ph-film-strip" style="font-size: 30px; color: rgba(255,255,255,0.1);"></i></div><div style="font-size: 15px; font-weight: 700; color: rgba(255,255,255,0.2); margin-bottom: 4px;">Nenhum episódio publicado</div><div style="font-size: 12px; color: rgba(255,255,255,0.12);">Adicione temporadas e episódios pelo botão "Gerenciar"</div></div>';
      return;
    }

    var html = this.seasons.map(function(season, sIdx) {
      var isOpen = sIdx === 0;
      var epCount = season.episodes.length;

      var episodesHTML = season.episodes.map(function(ep) {
        var isVideo = ep.content_type === "video" || ep.content_url;
        var epTitle = ep.title || ep.episode_title || ("Episódio " + (ep.episode_number || ""));
        var duration = ep.duration || "";

        return '<div onclick="WorkDetailPage.playEpisode(\'' + ep.id + '\')" style="display: flex; align-items: center; gap: 12px; padding: 12px 14px; border-radius: 10px; cursor: pointer; transition: all 0.2s; margin-bottom: 4px;" onmouseover="this.style.background=\'rgba(232,121,249,0.05)\'" onmouseout="this.style.background=\'transparent\'">' +
          '<div style="width: 36px; height: 36px; border-radius: 10px; background: rgba(232,121,249,0.1); display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 900; color: #E879F9; flex-shrink: 0;">' + (ep.episode_number || "?") + '</div>' +
          '<div style="flex: 1; min-width: 0;"><div style="font-size: 13px; font-weight: 700; color: #fff; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">' + epTitle + '</div>' + (duration ? '<div style="font-size: 10px; color: rgba(255,255,255,0.2); margin-top: 2px;">' + duration + '</div>' : '') + '</div>' +
          '<div style="width: 32px; height: 32px; border-radius: 50%; background: rgba(232,121,249,0.15); display: flex; align-items: center; justify-content: center; flex-shrink: 0;"><i class="ph ph-play" style="font-size: 14px; color: #E879F9;"></i></div></div>';
      }).join("");

      return '<div style="margin-bottom: 12px; border: 1px solid rgba(255,255,255,0.06); border-radius: 14px; overflow: hidden; background: rgba(255,255,255,0.01);">' +
        '<div onclick="var body=this.nextElementSibling; var arrow=this.querySelector(\'.season-arrow\'); if(body.style.display===\'none\'){body.style.display=\'block\';arrow.style.transform=\'rotate(0deg)\'}else{body.style.display=\'none\';arrow.style.transform=\'rotate(-90deg)\'}" style="display: flex; align-items: center; gap: 12px; padding: 14px 16px; cursor: pointer; transition: background 0.2s;" onmouseover="this.style.background=\'rgba(255,255,255,0.02)\'" onmouseout="this.style.background=\'transparent\'">' +
          '<i class="ph ph-caret-down season-arrow" style="font-size: 16px; color: rgba(255,255,255,0.3); transition: transform 0.3s; transform: rotate(' + (isOpen ? '0' : '-90') + 'deg);"></i>' +
          '<div style="flex: 1;"><div style="font-size: 15px; font-weight: 800; color: #E879F9;">' + season.title + '</div><div style="font-size: 11px; color: rgba(255,255,255,0.25); margin-top: 2px;">' + epCount + ' episódio' + (epCount !== 1 ? 's' : '') + '</div></div>' +
        '</div>' +
        '<div style="padding: 4px 8px 8px; display: ' + (isOpen ? 'block' : 'none') + ';">' + episodesHTML + '</div></div>';
    }).join("");

    container.innerHTML = html;
  },

  // ═══ PLAY EPISODE ═══
  playEpisode(episodeId) {
    var ep = this.episodes.find(function(e) { return e.id === episodeId; });
    if (!ep) return;

    var url = ep.content_url || ep.video_url || "";
    if (!url) {
      App.toast("info", "Sem vídeo", "Este episódio ainda não tem vídeo disponível");
      return;
    }

    // Abre player em modal
    App.openModal(ep.title || ("Episódio " + (ep.episode_number || "")), this.renderEpisodePlayer(ep));
  },

  renderEpisodePlayer(ep) {
    var url = ep.content_url || ep.video_url || "";
    var isYouTube = url.includes("youtube.com") || url.includes("youtu.be");
    var playerHTML = "";

    if (isYouTube) {
      var ytId = "";
      if (url.includes("v=")) ytId = url.split("v=")[1]?.split("&")[0];
      else if (url.includes("youtu.be/")) ytId = url.split("youtu.be/")[1]?.split("?")[0];
      if (ytId) {
        playerHTML = '<div style="position: relative; padding-bottom: 56.25%; height: 0; border-radius: 12px; overflow: hidden; background: #000;"><iframe src="https://www.youtube.com/embed/' + ytId + '?autoplay=1" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: none;" allowfullscreen allow="autoplay"></iframe></div>';
      }
    } else {
      playerHTML = '<video src="' + url + '" controls autoplay style="width: 100%; max-height: 400px; border-radius: 12px; background: #000;"><source src="' + url + '" type="video/mp4"></video>';
    }

    return playerHTML + (ep.description ? '<div style="margin-top: 12px; font-size: 13px; color: rgba(255,255,255,0.4); line-height: 1.6;">' + ep.description + '</div>' : '');
  },

  // ═══ AÇÕES ═══
  readFirst() {
    if (this.isAnime()) {
      if (this.episodes.length > 0) {
        this.playEpisode(this.episodes[0].id);
      } else {
        App.toast("info", "Sem episódios", "Este anime ainda não tem episódios");
      }
    } else {
      if (this.chapters.length > 0) {
        window.location.hash = "#/reader/" + this.chapters[0].id;
      } else {
        App.toast("info", "Sem capítulos", "Esta obra ainda não tem capítulos");
      }
    }
  },

  manageContent() {
    if (!this.work) return;
    var workId = this.work.id;
    if (this.isAnime()) {
      window.location.hash = "#/episodes/" + workId;
    } else {
      window.location.hash = "#/chapters/" + workId;
    }
  },

  toggleFavorite() {
    App.toast("success", "Salvo!", "Adicionado à sua biblioteca");
  },
};