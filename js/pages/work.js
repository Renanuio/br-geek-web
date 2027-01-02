// ═══════════════════════════════════════════
//  BR-GEEK — WORK DETAIL PAGE (v2 - debug)
// ═══════════════════════════════════════════

var WorkDetailPage = {
  work: null,
  chapters: [],
  animeEpisodes: [],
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
          <div style="width: 130px; height: 185px; border-radius: 16px; overflow: hidden; border: 3px solid rgba(255,255,255,0.1); box-shadow: 0 15px 40px rgba(0,0,0,0.4); flex-shrink: 0; background: var(--bg-surface);">
            <img id="work-cover" src="" alt="" style="width: 100%; height: 100%; object-fit: cover;">
          </div>
          <div style="flex: 1; padding-top: 65px;">
            <div style="display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 6px;">
              <div id="work-type-badge" style="display: inline-block; padding: 4px 12px; border-radius: 8px; background: rgba(255,92,77,0.15); color: #FF5C4D; font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px;">...</div>
            </div>
            <div id="work-title" style="font-size: 24px; font-weight: 900; color: #fff; margin-bottom: 4px; line-height: 1.2;">Carregando...</div>
            <div id="work-author" style="font-size: 13px; color: rgba(255,255,255,0.4); margin-bottom: 10px;"></div>
            <div id="work-stats" style="display: flex; gap: 14px; flex-wrap: wrap;"></div>
          </div>
        </div>

        <!-- AÇÕES -->
        <div id="work-actions" style="display: flex; gap: 10px; padding: 0 20px; margin-bottom: 24px; flex-wrap: wrap;">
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

        <!-- ═══ TRAILER ═══ -->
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

        <!-- ═══ CONTEÚDO ═══ -->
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

  // ═══════════════════════════════════════
  //  INIT
  // ═══════════════════════════════════════

  async init(workId) {
    if (!workId) return;
    console.log("[WORK v2] ═══ INICIANDO ═══ workId:", workId);
    await this.loadWork(workId);

    // Detecta anime DEPOIS de carregar
    var isAnime = this.detectIsAnime();
    console.log("[WORK v2] É anime?", isAnime);

    if (isAnime) {
      await this.loadAnimeContent(workId);
    } else {
      await this.loadChapters(workId);
    }
  },

  detectIsAnime() {
    if (!this.work) return false;
    var ct = (this.work.content_type || this.work.type || "").toLowerCase().trim();
    console.log("[WORK v2] content_type raw:", JSON.stringify(this.work.content_type), "| type raw:", JSON.stringify(this.work.type));
    return ct === "anime" || ct === "animes";
  },

  // ═══════════════════════════════════════
  //  LOAD WORK
  // ═══════════════════════════════════════

  async loadWork(workId) {
    try {
      var r = await _sb.from("works").select("*").eq("id", workId).maybeSingle();
      if (!r.data) { App.toast("error", "Obra não encontrada", ""); return; }

      var w = r.data;
      this.work = w;

      // DEBUG COMPLETO
      console.log("[WORK v2] ═══ DADOS DA OBRA ═══");
      console.log("[WORK v2] title:", w.title);
      console.log("[WORK v2] content_type:", w.content_type);
      console.log("[WORK v2] trailer_url:", w.trailer_url);
      console.log("[WORK v2] created_by:", w.created_by);
      console.log("[WORK v2] author_id:", w.author_id);
      console.log("[WORK v2] userId local:", localStorage.getItem("brgeek_user_id"));
      console.log("[WORK v2] user data:", localStorage.getItem("brgeek_user"));

      // Banner
      var bannerImg = document.getElementById("work-banner-img");
      if (bannerImg && w.banner) { bannerImg.src = w.banner; bannerImg.style.display = "block"; }

      // Capa
      var coverImg = document.getElementById("work-cover");
      if (coverImg) coverImg.src = w.cover || "https://api.dicebear.com/9.x/shapes/svg?seed=book";

      // Tipo badge
      var typeBadge = document.getElementById("work-type-badge");
      var typeColors = { manga: "#FF5C4D", manhwa: "#FF6B9D", manhua: "#FFB84D", hq: "#3B82F6", webtoon: "#00D4FF", livro: "#4ADE80", book: "#2ECC71", novel: "#F59E0B", lightnovel: "#A78BFA", light_novel: "#A78BFA", fanfic: "#EC4899", anime: "#E879F9" };
      var ct = (w.content_type || "manga").toLowerCase().trim();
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
        ].map(function(s) {
          return '<div style="display:flex;align-items:center;gap:5px;"><i class="ph ph-' + s.icon + '" style="font-size:14px;color:rgba(255,255,255,0.3);"></i><span style="font-size:13px;font-weight:800;color:#fff;">' + s.value + '</span><span style="font-size:10px;color:rgba(255,255,255,0.25);">' + s.label + '</span></div>';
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
            if (!g) return "";
            return '<span style="padding:5px 14px;border-radius:8px;background:rgba(255,92,77,0.08);border:1px solid rgba(255,92,77,0.15);color:#FF5C4D;font-size:12px;font-weight:700;">' + g + '</span>';
          }).join("");
        }
      }

      // ═══════════════════════════════════════
      //  TRAILER — renderiza se tiver
      // ═══════════════════════════════════════
      console.log("[WORK v2] Verificando trailer_url:", w.trailer_url ? "TEM (" + w.trailer_url.substring(0, 60) + "...)" : "VAZIO");

      if (w.trailer_url && w.trailer_url.trim().length > 3) {
        console.log("[WORK v2] ► RENDERIZANDO TRAILER");
        this.renderTrailer(w.trailer_url);
      }

      // ═══════════════════════════════════════
      //  AJUSTES PRA ANIME
      // ═══════════════════════════════════════
      var isAnime = this.detectIsAnime();
      console.log("[WORK v2] ► Ajustando UI. isAnime =", isAnime);

      if (isAnime) {
        var readBtnText = document.getElementById("read-btn-text");
        if (readBtnText) readBtnText.textContent = "Assistir";

        var manageBtnText = document.getElementById("manage-btn-text");
        if (manageBtnText) manageBtnText.textContent = "Gerenciar Episódios";

        var contentTitle = document.getElementById("work-content-title");
        if (contentTitle) contentTitle.textContent = "Temporadas e Episódios";

        var readBtn = document.getElementById("work-read-btn");
        if (readBtn) readBtn.style.background = "linear-gradient(135deg, #E879F9, #C026D3)";

        var manageBtn = document.getElementById("work-manage-btn");
        if (manageBtn) {
          manageBtn.style.borderColor = "rgba(232,121,249,0.25)";
          manageBtn.style.background = "rgba(232,121,249,0.06)";
          manageBtn.style.color = "#E879F9";
        }
      }

      // ═══════════════════════════════════════
      //  BOTÃO GERENCIAR (só dono/admin)
      // ═══════════════════════════════════════
      var userId = localStorage.getItem("brgeek_user_id") || "";
      var userData = {};
      try { userData = JSON.parse(localStorage.getItem("brgeek_user") || "{}"); } catch(e) {}

      var createdBy = w.created_by || w.author_id || "";
      var isOwner = (createdBy === userId && userId.length > 0);
      var isAdmin = userData.is_admin || userData.role === "admin";

      console.log("[WORK v2] ► Permissões: userId=", userId, "| createdBy=", createdBy, "| isOwner=", isOwner, "| isAdmin=", isAdmin);

      var manageBtn = document.getElementById("work-manage-btn");
      if (manageBtn && (isOwner || isAdmin)) {
        manageBtn.style.display = "flex";
        console.log("[WORK v2] ► Botão Gerenciar VISÍVEL");
      } else {
        console.log("[WORK v2] ► Botão Gerenciar ESCONDIDO (não é dono/admin)");
      }

    } catch (e) {
      console.error("[WORK v2] Erro loadWork:", e);
    }
  },

  // ═══════════════════════════════════════
  //  RENDER TRAILER
  // ═══════════════════════════════════════

  renderTrailer(url) {
    console.log("[WORK v2] renderTrailer chamado com:", url.substring(0, 80));
    var section = document.getElementById("work-trailer-section");
    var player = document.getElementById("work-trailer-player");
    if (!section || !player) {
      console.error("[WORK v2] Elementos do trailer não encontrados no DOM!");
      return;
    }

    section.style.display = "block";

    // YouTube
    if (url.includes("youtube.com") || url.includes("youtu.be")) {
      var ytId = "";
      if (url.includes("v=")) ytId = url.split("v=")[1]?.split("&")[0];
      else if (url.includes("youtu.be/")) ytId = url.split("youtu.be/")[1]?.split("?")[0];
      else if (url.includes("embed/")) ytId = url.split("embed/")[1]?.split("?")[0];
      if (ytId) {
        player.innerHTML = '<div style="position:relative;padding-bottom:56.25%;height:0;"><iframe src="https://www.youtube.com/embed/' + ytId + '" style="position:absolute;top:0;left:0;width:100%;height:100%;border:none;" allowfullscreen allow="autoplay; encrypted-media"></iframe></div>';
        console.log("[WORK v2] Trailer YouTube renderizado:", ytId);
        return;
      }
    }

    // URL do Supabase Storage ou vídeo direto
    console.log("[WORK v2] Trailer vídeo direto renderizado");
    player.innerHTML = '<video src="' + url + '" controls preload="metadata" playsinline style="width:100%;max-height:400px;background:#000;display:block;" onerror="this.style.display=\'none\';this.parentElement.innerHTML=\'<div style=padding:30px;text-align:center;color:rgba(255,255,255,0.2);font-size:13px;>Não foi possível carregar o trailer</div>\'"><source src="' + url + '" type="video/mp4"><source src="' + url + '" type="video/webm"></video>';
  },

  // ═══════════════════════════════════════
  //  LOAD CHAPTERS (mangá, livro, etc)
  // ═══════════════════════════════════════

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
      container.innerHTML = '<div style="text-align:center;padding:40px 20px;"><div style="width:60px;height:60px;border-radius:18px;background:rgba(255,255,255,0.03);display:flex;align-items:center;justify-content:center;margin:0 auto 14px;"><i class="ph ph-file-text" style="font-size:30px;color:rgba(255,255,255,0.1);"></i></div><div style="font-size:15px;font-weight:700;color:rgba(255,255,255,0.2);margin-bottom:4px;">Nenhum capítulo publicado</div><div style="font-size:12px;color:rgba(255,255,255,0.12);">Os capítulos aparecerão aqui quando forem adicionados</div></div>';
      return;
    }

    container.innerHTML = this.chapters.map(function(ch) {
      var pagesCount = (ch.pages && ch.pages.length) || ch.page_count || 0;
      return '<a href="#/reader/' + ch.id + '" style="display:flex;align-items:center;gap:14px;padding:14px 16px;border-radius:12px;background:rgba(255,255,255,0.02);border:1px solid rgba(255,255,255,0.05);margin-bottom:8px;text-decoration:none;transition:all 0.3s;cursor:pointer;" onmouseover="this.style.borderColor=\'rgba(255,92,77,0.2)\';this.style.background=\'rgba(255,92,77,0.03)\'" onmouseout="this.style.borderColor=\'rgba(255,255,255,0.05)\';this.style.background=\'rgba(255,255,255,0.02)\'">' +
        '<div style="width:40px;height:40px;border-radius:10px;background:rgba(255,92,77,0.1);display:flex;align-items:center;justify-content:center;font-size:14px;font-weight:900;color:#FF5C4D;flex-shrink:0;">' + (ch.number || "?") + '</div>' +
        '<div style="flex:1;min-width:0;"><div style="font-size:14px;font-weight:700;color:#fff;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + (ch.title || "Capítulo " + (ch.number || "")) + '</div><div style="font-size:11px;color:rgba(255,255,255,0.2);margin-top:2px;">' + pagesCount + ' página' + (pagesCount !== 1 ? "s" : "") + '</div></div>' +
        '<div style="width:32px;height:32px;border-radius:8px;background:rgba(255,255,255,0.03);display:flex;align-items:center;justify-content:center;flex-shrink:0;"><i class="ph ph-caret-right" style="font-size:14px;color:rgba(255,255,255,0.2);"></i></div></a>';
    }).join("");
  },

  // ═══════════════════════════════════════
  //  LOAD ANIME CONTENT
  // ═══════════════════════════════════════

  async loadAnimeContent(workId) {
    try {
      console.log("[WORK v2] Carregando conteúdo anime para:", workId);

      var sr = await _sb.from("work_seasons").select("*").eq("work_id", workId).order("season_number", { ascending: true });
      this.seasons = sr.data || [];

      var er = await _sb.from("work_episodes").select("*").eq("work_id", workId).order("episode_number", { ascending: true });
      this.animeEpisodes = er.data || [];

      console.log("[WORK v2] Seasons:", this.seasons.length, "| Episodes:", this.animeEpisodes.length);
      this.renderAnimeContent();

    } catch (e) {
      console.error("[WORK v2] Erro anime:", e);
      this.seasons = [];
      this.animeEpisodes = [];
      this.renderAnimeContent();
    }
  },

  renderAnimeContent() {
    var container = document.getElementById("work-content-list");
    var countEl = document.getElementById("work-content-count");
    if (!container) return;

    var totalEps = this.animeEpisodes.length;
    if (countEl) countEl.textContent = this.seasons.length + " temp · " + totalEps + " ep" + (totalEps !== 1 ? "s" : "");

    if (this.seasons.length === 0 && this.animeEpisodes.length === 0) {
      container.innerHTML = '<div style="text-align:center;padding:40px 20px;"><div style="width:60px;height:60px;border-radius:18px;background:rgba(232,121,249,0.06);display:flex;align-items:center;justify-content:center;margin:0 auto 14px;"><i class="ph ph-film-strip" style="font-size:30px;color:rgba(232,121,249,0.2);"></i></div><div style="font-size:15px;font-weight:700;color:rgba(255,255,255,0.2);margin-bottom:4px;">Nenhum episódio publicado</div><div style="font-size:12px;color:rgba(255,255,255,0.12);">Adicione temporadas e episódios pelo botão "Gerenciar Episódios"</div></div>';
      return;
    }

    var epMap = {};
    var noSeasonEps = [];
    this.animeEpisodes.forEach(function(ep) {
      if (ep.season_id) {
        if (!epMap[ep.season_id]) epMap[ep.season_id] = [];
        epMap[ep.season_id].push(ep);
      } else {
        noSeasonEps.push(ep);
      }
    });

    var html = "";

    this.seasons.forEach(function(season, sIdx) {
      var eps = epMap[season.id] || [];
      var isOpen = sIdx === 0;
      var typeIcon = season.type === "arc" ? "swords" : "stack";
      var typeColor = season.type === "arc" ? "#A855F7" : "#E879F9";

      html += '<div style="margin-bottom:12px;border:1px solid rgba(255,255,255,0.06);border-radius:14px;overflow:hidden;background:rgba(255,255,255,0.01);">' +
        '<div onclick="var b=this.nextElementSibling;var a=this.querySelector(\'.s-arrow\');if(b.style.display===\'none\'){b.style.display=\'block\';a.style.transform=\'rotate(0deg)\'}else{b.style.display=\'none\';a.style.transform=\'rotate(-90deg)\'}" style="display:flex;align-items:center;gap:12px;padding:14px 16px;cursor:pointer;transition:background 0.2s;" onmouseover="this.style.background=\'rgba(255,255,255,0.02)\'" onmouseout="this.style.background=\'transparent\'">' +
          '<i class="ph ph-caret-down s-arrow" style="font-size:16px;color:rgba(255,255,255,0.3);transition:transform 0.3s;transform:rotate(' + (isOpen ? '0' : '-90') + 'deg);"></i>' +
          '<div style="width:40px;height:40px;border-radius:12px;background:' + typeColor + '12;display:flex;align-items:center;justify-content:center;flex-shrink:0;"><i class="ph ph-' + typeIcon + '" style="font-size:20px;color:' + typeColor + ';"></i></div>' +
          '<div style="flex:1;"><div style="font-size:15px;font-weight:800;color:' + typeColor + ';">' + (season.name || "Temporada " + season.season_number) + '</div><div style="font-size:11px;color:rgba(255,255,255,0.25);margin-top:2px;">' + eps.length + ' episódio' + (eps.length !== 1 ? 's' : '') + (season.description ? ' · ' + season.description : '') + '</div></div>' +
        '</div>' +
        '<div style="padding:4px 8px 8px;display:' + (isOpen ? 'block' : 'none') + ';">' +
          (eps.length === 0 ? '<div style="text-align:center;padding:16px;color:rgba(255,255,255,0.15);font-size:12px;">Sem episódios nesta temporada</div>' :
          eps.map(function(ep) { return WorkDetailPage.renderAnimeEpisodeRow(ep); }).join("")) +
        '</div></div>';
    });

    if (noSeasonEps.length > 0 && this.seasons.length === 0) {
      html += '<div style="margin-bottom:12px;border:1px solid rgba(255,255,255,0.06);border-radius:14px;overflow:hidden;background:rgba(255,255,255,0.01);">' +
        '<div style="padding:14px 16px;"><div style="font-size:15px;font-weight:800;color:#E879F9;">Episódios</div></div>' +
        '<div style="padding:4px 8px 8px;">' + noSeasonEps.map(function(ep) { return WorkDetailPage.renderAnimeEpisodeRow(ep); }).join("") + '</div></div>';
    }

    container.innerHTML = html;
  },

  renderAnimeEpisodeRow(ep) {
    var epTitle = ep.title || ("Episódio " + (ep.episode_number || "?"));
    var thumb = ep.thumbnail || ep.cover || "";
    var duration = ep.duration || "";
    var hasVideo = ep.content_url && ep.content_url.length > 3;

    return '<div onclick="WorkDetailPage.playEpisode(\'' + ep.id + '\')" style="display:flex;align-items:center;gap:12px;padding:10px 14px;border-radius:10px;cursor:pointer;transition:all 0.2s;margin-bottom:4px;" onmouseover="this.style.background=\'rgba(232,121,249,0.05)\'" onmouseout="this.style.background=\'transparent\'">' +
      '<div style="width:36px;height:36px;border-radius:10px;background:rgba(232,121,249,0.1);display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:900;color:#E879F9;flex-shrink:0;">' + (ep.episode_number || "?") + '</div>' +
      (thumb ? '<img src="' + thumb + '" style="width:64px;height:40px;border-radius:8px;object-fit:cover;flex-shrink:0;">' : '') +
      '<div style="flex:1;min-width:0;"><div style="font-size:13px;font-weight:700;color:#fff;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + epTitle + '</div>' +
      '<div style="display:flex;align-items:center;gap:8px;margin-top:2px;">' +
        (duration ? '<span style="font-size:10px;color:rgba(255,255,255,0.2);"><i class="ph ph-clock" style="margin-right:2px;"></i>' + duration + '</span>' : '') +
        (hasVideo ? '<span style="font-size:10px;color:#2ECC71;">● Vídeo</span>' : '<span style="font-size:10px;color:rgba(255,255,255,0.15);">Sem vídeo</span>') +
      '</div></div>' +
      '<div style="width:36px;height:36px;border-radius:50%;background:' + (hasVideo ? 'rgba(232,121,249,0.15)' : 'rgba(255,255,255,0.03)') + ';display:flex;align-items:center;justify-content:center;flex-shrink:0;"><i class="ph ph-play" style="font-size:16px;color:' + (hasVideo ? '#E879F9' : 'rgba(255,255,255,0.15)') + ';"></i></div></div>';
  },

  // ═══════════════════════════════════════
  //  PLAY EPISODE
  // ═══════════════════════════════════════

  playEpisode(episodeId) {
    var episodes = this.animeEpisodes || [];
    var ep = episodes.find(function(e) { return e.id === episodeId; });
    if (!ep) { App.toast("error", "Episódio não encontrado", ""); return; }

    var url = ep.content_url || "";
    if (!url || url.length < 3) {
      App.toast("info", "Sem vídeo", "Este episódio ainda não tem vídeo disponível");
      return;
    }

    var isYouTube = url.includes("youtube.com") || url.includes("youtu.be");
    var playerHTML = "";

    if (isYouTube) {
      var ytId = "";
      if (url.includes("v=")) ytId = url.split("v=")[1]?.split("&")[0];
      else if (url.includes("youtu.be/")) ytId = url.split("youtu.be/")[1]?.split("?")[0];
      else if (url.includes("embed/")) ytId = url.split("embed/")[1]?.split("?")[0];
      if (ytId) {
        playerHTML = '<div style="position:relative;padding-bottom:56.25%;height:0;border-radius:12px;overflow:hidden;background:#000;"><iframe src="https://www.youtube.com/embed/' + ytId + '?autoplay=1" style="position:absolute;top:0;left:0;width:100%;height:100%;border:none;" allowfullscreen allow="autoplay; encrypted-media"></iframe></div>';
      }
    } else {
      playerHTML = '<video src="' + url + '" controls autoplay playsinline style="width:100%;max-height:400px;border-radius:12px;background:#000;"><source src="' + url + '" type="video/mp4"></video>';
    }

    var descHTML = ep.description ? '<div style="margin-top:12px;font-size:13px;color:rgba(255,255,255,0.4);line-height:1.6;">' + ep.description + '</div>' : '';

    App.openModal(ep.title || ("Episódio " + (ep.episode_number || "")), playerHTML + descHTML);
  },

  // ═══════════════════════════════════════
  //  AÇÕES
  // ═══════════════════════════════════════

  readFirst() {
    if (this.detectIsAnime()) {
      if (this.animeEpisodes.length > 0) {
        this.playEpisode(this.animeEpisodes[0].id);
      } else {
        App.toast("info", "Sem episódios", "Este anime ainda não tem episódios publicados");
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
    var isAnime = this.detectIsAnime();
    console.log("[WORK v2] manageContent() → isAnime:", isAnime, "| workId:", workId);
    if (isAnime) {
      console.log("[WORK v2] → Redirecionando para #/episodes/" + workId);
      window.location.hash = "#/episodes/" + workId;
    } else {
      console.log("[WORK v2] → Redirecionando para #/chapters/" + workId);
      window.location.hash = "#/chapters/" + workId;
    }
  },

  toggleFavorite() {
    App.toast("success", "Salvo!", "Adicionado à sua biblioteca");
  },
};

// Garante que sobrescreve qualquer versão anterior
window.WorkDetailPage = WorkDetailPage;

console.log("[WORK v2] Página de Detalhes da Obra carregada!");