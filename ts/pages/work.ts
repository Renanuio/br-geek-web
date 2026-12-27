// ═══════════════════════════════════════════
//  BR-GEEK — work (TypeScript)
//  Convertido automaticamente de work.js
// ═══════════════════════════════════════════
/// <reference path="../types/global.d.ts" />

// ═══════════════════════════════════════════
//  BR-GEEK — WORK DETAIL PAGE
//  Página da obra + botão Gerenciar Capítulos
// ═══════════════════════════════════════════

// @ts-check
const WorkDetailPage2: Record<string, any> = {

  work: null,
  chapters: [],

  render: function(workId) {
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
        <div style="position: relative; padding: 0 20px; display: flex; gap: 20px; margin-bottom: 30px;">

          <!-- Capa -->
          <div style="
            width: 140px; height: 200px; border-radius: 16px; overflow: hidden;
            border: 3px solid rgba(255,255,255,0.1);
            box-shadow: 0 15px 40px rgba(0,0,0,0.4);
            flex-shrink: 0;
          ">
            <img id="work-cover" src="" alt="" style="width: 100%; height: 100%; object-fit: cover;">
          </div>

          <!-- Texto -->
          <div style="flex: 1; padding-top: 70px;">
            <div id="work-type-badge" style="
              display: inline-block; padding: 4px 12px; border-radius: 8px;
              background: rgba(255,92,77,0.15); color: #FF5C4D;
              font-size: 11px; font-weight: 800; text-transform: uppercase;
              letter-spacing: 1px; margin-bottom: 8px;
            ">...</div>

            <div id="work-title" style="font-size: 26px; font-weight: 900; color: #fff; margin-bottom: 6px;">
              Carregando...
            </div>

            <div id="work-author" style="font-size: 14px; color: rgba(255,255,255,0.4); margin-bottom: 12px;"></div>

            <!-- Stats -->
            <div id="work-stats" style="display: flex; gap: 16px; flex-wrap: wrap;"></div>
          </div>
        </div>

        <!-- AÇÕES -->
        <div style="display: flex; gap: 10px; padding: 0 20px; margin-bottom: 30px; flex-wrap: wrap;">
          <!-- Ler agora -->
          <button id="work-read-btn" onclick="WorkDetailPage2.readFirst()" style="
            padding: 14px 28px; border-radius: 14px; border: none;
            background: linear-gradient(135deg, #FF5C4D, #E04030);
            color: #fff; font-size: 15px; font-weight: 800;
            cursor: pointer; display: flex; align-items: center; gap: 8px;
            box-shadow: 0 8px 25px rgba(255,92,77,0.3);
            transition: transform 0.2s;
          " onmouseover="(this as HTMLElement).style.transform ='translateY(-2px)'"
             onmouseout="(this as HTMLElement).style.transform ='translateY(0)'">
            <i class="ph ph-play" style="font-size: 20px;"></i>
            Ler Agora
          </button>

          <!-- Gerenciar Capítulos (só dono/admin) -->
          <a href="#/chapters/${window.location.hash.split('/')[2] || ''}" id="work-manage-btn" style="
            padding: 14px 24px; border-radius: 14px;
            border: 1.5px solid rgba(255,92,77,0.25);
            background: rgba(255,92,77,0.06);
            color: #FF5C4D; font-size: 14px; font-weight: 700;
            cursor: pointer; display: flex; align-items: center; gap: 8px;
            text-decoration: none; transition: all 0.2s;
          " onmouseover="(this as HTMLElement).style.background ='rgba(255,92,77,0.12)'"
             onmouseout="(this as HTMLElement).style.background ='rgba(255,92,77,0.06)'">
            <i class="ph ph-plus-circle" style="font-size: 18px;"></i>
            Gerenciar Capítulos
          </a>

          <!-- Favoritar -->
          <button onclick="WorkDetailPage2.toggleFavorite()" style="
            padding: 14px 20px; border-radius: 14px;
            border: 1.5px solid rgba(255,255,255,0.08);
            background: rgba(255,255,255,0.03);
            color: rgba(255,255,255,0.5); font-size: 14px; font-weight: 700;
            cursor: pointer; display: flex; align-items: center; gap: 8px;
            transition: all 0.2s;
          " onmouseover="(this as HTMLElement).style.borderColor ='rgba(255,255,255,0.15)'">
            <i class="ph ph-heart" style="font-size: 18px;"></i>
            Favoritar
          </button>
        </div>

        <!-- DESCRIÇÃO -->
        <div style="padding: 0 20px; margin-bottom: 30px;">
          <div style="font-size: 18px; font-weight: 800; color: #fff; margin-bottom: 12px;">Sinopse</div>
          <div id="work-desc" style="
            font-size: 14px; color: rgba(255,255,255,0.55);
            line-height: 1.8; padding: 20px;
            background: rgba(255,255,255,0.02); border-radius: 14px;
            border: 1px solid rgba(255,255,255,0.05);
          ">
            Carregando...
          </div>
        </div>

        <!-- GÊNEROS -->
        <div id="work-genres-wrap" style="padding: 0 20px; margin-bottom: 30px; display: none;">
          <div style="font-size: 18px; font-weight: 800; color: #fff; margin-bottom: 12px;">Gêneros</div>
          <div id="work-genres" style="display: flex; flex-wrap: wrap; gap: 8px;"></div>
        </div>

        <!-- CAPÍTULOS -->
        <div style="padding: 0 20px; margin-bottom: 40px;">
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px;">
            <div style="font-size: 18px; font-weight: 800; color: #fff;">Capítulos</div>
            <div id="work-chapters-count" style="font-size: 13px; color: rgba(255,255,255,0.3);"></div>
          </div>

          <div id="work-chapters">
            <div style="text-align: center; padding: 30px; color: rgba(255,255,255,0.15);">
              <div class="spin" style="width: 20px; height: 20px; border: 2.5px solid rgba(255,255,255,0.1); border-top-color: #FF5C4D; border-radius: 50%; margin: 0 auto 10px;"></div>
              Carregando capítulos...
            </div>
          </div>
        </div>

        <div style="height: 40px;"></div>
      </div>
    `;
  },

  // ═══ INIT ═══
  init: function(workId) {
    if (!workId) return;
    this.loadWork(workId);
    this.loadChapters(workId);
  },

  // ═══ LOAD WORK ═══
  loadWork: function(workId) {
    var self = this;

    _sb.from("works").select("*").eq("id", workId).maybeSingle()
      .then(function(r) {
        if (!r.data) {
          App.toast("error", "Obra não encontrada", "");
          return;
        }

        var w = r.data;
        self.work = w;

        // Banner
        var bannerImg = document.getElementById("work-banner-img");
        if (bannerImg && w.banner) {
          bannerImg.src = w.banner;
          (bannerImg as HTMLElement).style.display = "block";
        }

        // Capa
        var coverImg = document.getElementById("work-cover");
        if (coverImg) {
          coverImg.src = w.cover || "https://api.dicebear.com/9.x/shapes/svg?seed=book";
        }

        // Tipo
        var typeBadge = document.getElementById("work-type-badge");
        if (typeBadge) {
          typeBadge.textContent = (w.content_type || "manga").toUpperCase();
        }

        // Título
        var titleEl = document.getElementById("work-title");
        if (titleEl) titleEl.textContent = w.title || "Sem título";

        // Autor
        var authorEl = document.getElementById("work-author");
        if (authorEl) {
          authorEl.textContent = (w.author_name || w.author || "") +
            (w.artist_name ? " · Arte: " + w.artist_name : "");
        }

        // Stats
        var statsEl = document.getElementById("work-stats");
        if (statsEl) {
          statsEl.innerHTML = [
            { icon: "eye", value: w.views_count || 0, label: "views" },
            { icon: "heart", value: w.likes_count || 0, label: "likes" },
            { icon: "star", value: w.rating || 0, label: "nota" },
            { icon: "bookmark", value: w.bookmarks_count || 0, label: "salvos" },
            { icon: "file-text", value: w.chapters_count || 0, label: "caps" },
          ].map(function(s) {
            return `
              <div style="display: flex; align-items: center; gap: 6px;">
                <i class="ph ph-${s.icon}" style="font-size: 16px; color: rgba(255,255,255,0.3);"></i>
                <span style="font-size: 14px; font-weight: 800; color: #fff;">${s.value}</span>
                <span style="font-size: 11px; color: rgba(255,255,255,0.25);">${s.label}</span>
              </div>
            `;
          }).join("");
        }

        // Descrição
        var descEl = document.getElementById("work-desc");
        if (descEl) descEl.textContent = w.description || "Sem descrição.";

        // Gêneros
        if (w.genre) {
          var genresWrap = document.getElementById("work-genres-wrap");
          var genresEl = document.getElementById("work-genres");
          if (genresWrap) (genresWrap as HTMLElement).style.display = "block";
          if (genresEl) {
            genresEl.innerHTML = w.genre.split(",").map(function(g) {
              g = g.trim();
              return `
                <span style="
                  padding: 6px 16px; border-radius: 10px;
                  background: rgba(255,92,77,0.08); border: 1px solid rgba(255,92,77,0.15);
                  color: #FF5C4D; font-size: 12px; font-weight: 700;
                ">${g}</span>
              `;
            }).join("");
          }
        }

        // Atualiza botão "Gerenciar Capítulos"
        var manageBtn = document.getElementById("work-manage-btn");
        if (manageBtn) {
          manageBtn.href = "#/chapters/" + workId;
        }

        // Só mostra "Gerenciar" se for o dono ou admin
        var userId = localStorage.getItem("brgeek_user_id") || "";
        var userData = JSON.parse(localStorage.getItem("brgeek_user") || "{}");
        var isOwner = (w.created_by === userId || w.author_id === userId);
        var isAdmin = userData.is_admin || userData.role === "admin";

        if (manageBtn && !isOwner && !isAdmin) {
          (manageBtn as HTMLElement).style.display = "none";
        }
      });
  },

  // ═══ LOAD CHAPTERS ═══
  loadChapters: function(workId) {
    var self = this;

    _sb.from("chapters")
      .select("*")
      .eq("work_id", workId)
      .order("number", { ascending: true })
      .then(function(r) {
        self.chapters = r.data || [];
        self.renderChapters();
      });
  },

  renderChapters: function() {
    var container = document.getElementById("work-chapters");
    var countEl = document.getElementById("work-chapters-count");

    if (!container) return;

    if (countEl) countEl.textContent = this.chapters.length + " capítulo" + (this.chapters.length !== 1 ? "s" : "");

    if (this.chapters.length === 0) {
      container.innerHTML = `
        <div style="text-align: center; padding: 40px 20px;">
          <div style="width: 60px; height: 60px; border-radius: 18px; background: rgba(255,255,255,0.03); display: flex; align-items: center; justify-content: center; margin: 0 auto 14px;">
            <i class="ph ph-file-text" style="font-size: 30px; color: rgba(255,255,255,0.1);"></i>
          </div>
          <div style="font-size: 15px; font-weight: 700; color: rgba(255,255,255,0.2); margin-bottom: 4px;">
            Nenhum capítulo publicado
          </div>
          <div style="font-size: 12px; color: rgba(255,255,255,0.12);">
            Os capítulos aparecerão aqui quando forem adicionados
          </div>
        </div>
      `;
      return;
    }

    container.innerHTML = this.chapters.map(function(ch) {
      var pagesCount = (ch.pages && ch.pages.length) || 0;
      var isVip = ch.is_vip;

      return `
        <a href="#/reader/${ch.id}" style="
          display: flex; align-items: center; gap: 14px;
          padding: 16px 18px; border-radius: 14px;
          background: rgba(255,255,255,0.02);
          border: 1px solid rgba(255,255,255,0.05);
          margin-bottom: 8px; text-decoration: none;
          transition: all 0.3s;
          cursor: pointer;
        " onmouseover="(this as HTMLElement).style.borderColor ='rgba(255,92,77,0.2)'; (this as HTMLElement).style.background ='rgba(255,92,77,0.03)'; (this as HTMLElement).style.transform ='translateX(4px)'"
           onmouseout="(this as HTMLElement).style.borderColor ='rgba(255,255,255,0.05)'; (this as HTMLElement).style.background ='rgba(255,255,255,0.02)'; (this as HTMLElement).style.transform ='translateX(0)'">

          <!-- Número -->
          <div style="
            width: 42px; height: 42px; border-radius: 12px;
            background: rgba(255,92,77,0.1); display: flex;
            align-items: center; justify-content: center;
            font-size: 15px; font-weight: 900; color: #FF5C4D;
            flex-shrink: 0;
          ">${ch.number || "?"}</div>

          <!-- Info -->
          <div style="flex: 1; min-width: 0;">
            <div style="font-size: 14px; font-weight: 700; color: #fff; display: flex; align-items: center; gap: 8px;">
              <span style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
                ${ch.title || "Capítulo " + (ch.number || "")}
              </span>
              ${isVip ? `
                <span style="
                  padding: 2px 8px; border-radius: 6px;
                  background: rgba(255,215,0,0.1); color: #FFD700;
                  font-size: 9px; font-weight: 800; text-transform: uppercase;
                ">👑 VIP</span>
              ` : ""}
            </div>
            <div style="font-size: 11px; color: rgba(255,255,255,0.2); margin-top: 3px;">
              ${pagesCount} página${pagesCount !== 1 ? "s" : ""}
            </div>
          </div>

          <!-- Seta -->
          <div style="
            width: 36px; height: 36px; border-radius: 10px;
            background: rgba(255,255,255,0.03);
            display: flex; align-items: center; justify-content: center;
            flex-shrink: 0;
          ">
            <i class="ph ph-caret-right" style="font-size: 16px; color: rgba(255,255,255,0.2);"></i>
          </div>
        </a>
      `;
    }).join("");
  },

  // ═══ LER PRIMEIRO CAPÍTULO ═══
  readFirst: function() {
    if (this.chapters.length > 0) {
      window.location.hash = "#/reader/" + this.chapters[0].id;
    } else {
      App.toast("info", "Sem capítulos", "Essa obra ainda não tem capítulos");
    }
  },

  // ═══ FAVORITAR ═══
  toggleFavorite: function() {
    App.toast("success", "Salvo!", "Adicionado à sua biblioteca");
  },
};