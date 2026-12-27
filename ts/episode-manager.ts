// ═══════════════════════════════════════════
//  BR-GEEK — episode-manager (TypeScript)
//  Convertido automaticamente de episode-manager.js
// ═══════════════════════════════════════════
/// <reference path="./types/global.d.ts" />

// ═══════════════════════════════════════════════════════════
//  BR-GEEK — EPISODES MANAGER
//  Temporadas, Arcos e Episódios — gerenciamento completo
// ═══════════════════════════════════════════════════════════

// @ts-check
const EpisodesManager: Record<string, any> = {

  workId: null,
  workData: null,
  seasons: [],
  episodes: {},  // { seasonId: [episodes] }
  expandedSeason: null,
  editingEpisode: null,

  // ═══ HELPERS ═══

  uid: function() {
    return "id-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8);
  },

  getUser: function() {
    return {
      id: localStorage.getItem("brgeek_user_id") || "",
      name: localStorage.getItem("brgeek_user_name") || "",
      avatar: localStorage.getItem("brgeek_user_avatar") || "https://api.dicebear.com/9.x/adventurer/svg?seed=geek1"
    };
  },

  // ═══════════════════════════════════════
  //  RENDER — painel principal
  // ═══════════════════════════════════════

  render: function(workId) {
    var self = this;
    this.workId = workId;
    this.episodes = {};

    // Busca dados da obra
    _sb.from("works").select("*").eq("id", workId).maybeSingle().then(function(result) {
      if (!result.data) {
        App.renderInMain(`
          <div style="text-align: center; padding: 80px 20px;">
            <i class="ph ph-warning-circle" style="font-size: 64px; color: rgba(255,184,77,0.2);"></i>
            <div style="font-size: 22px; font-weight: 800; color: rgba(255,255,255,0.4); margin-top: 16px;">Obra não encontrada</div>
            <a href="#/create" style="display: inline-block; margin-top: 20px; padding: 12px 24px; border-radius: 12px; background: rgba(255,92,77,0.15); color: #FF5C4D; text-decoration: none; font-weight: 700;">← Voltar</a>
          </div>
        `);
        return;
      }

      self.workData = result.data;
      self.renderLayout();
    });
  },

  renderLayout: function() {
    var self = this;
    var w = this.workData;

    var html = `
    <div style="max-width: 900px; margin: 0 auto;">

      <!-- ═══ HEADER ═══ -->
      <div style="display: flex; align-items: center; gap: 16px; margin-bottom: 28px;">
        <button onclick="history.back()" style="
          width: 42px; height: 42px; border-radius: 12px; border: 1px solid rgba(255,255,255,0.08);
          background: rgba(255,255,255,0.05); color: rgba(255,255,255,0.5); cursor: pointer;
          display: flex; align-items: center; justify-content: center;
        "><i class="ph ph-arrow-left" style="font-size: 18px;"></i></button>

        <div style="flex: 1;">
          <div style="font-size: 24px; font-weight: 900; color: #fff;">${w.title || "Obra"}</div>
          <div style="font-size: 13px; color: rgba(255,255,255,0.3);">Gerenciar Temporadas e Episódios</div>
        </div>

        <button onclick="EpisodesManager.showAddSeason()" style="
          padding: 12px 24px; border: none; border-radius: 14px;
          background: linear-gradient(135deg, #FF5C4D, #E04030);
          color: #fff; font-weight: 800; font-size: 14px; cursor: pointer;
          display: flex; align-items: center; gap: 8px;
          box-shadow: 0 4px 20px rgba(255,92,77,0.3);
        ">
          <i class="ph ph-plus-circle" style="font-size: 18px;"></i>
          Nova Temporada / Arco
        </button>
      </div>

      <!-- ═══ QUICK STATS ═══ -->
      <div id="ep-stats" style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 28px;">
        ${[
          { label: "Temporadas", icon: "stack", color: "#FF5C4D", id: "eps-seasons" },
          { label: "Episódios", icon: "play-circle", color: "#3B82F6", id: "eps-episodes" },
          { label: "Total Views", icon: "eye", color: "#2ECC71", id: "eps-views" },
          { label: "Publicados", icon: "check-circle", color: "#FFB84D", id: "eps-published" },
        ].map(function(s) {
          return `
            <div style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06); border-radius: 16px; padding: 18px; text-align: center;">
              <div style="width: 40px; height: 40px; border-radius: 12px; background: ${s.color}12; display: flex; align-items: center; justify-content: center; margin: 0 auto 10px;">
                <i class="ph ph-${s.icon}" style="font-size: 20px; color: ${s.color};"></i>
              </div>
              <div id="${s.id}" style="font-size: 24px; font-weight: 900; color: #fff;">0</div>
              <div style="font-size: 11px; color: rgba(255,255,255,0.25); margin-top: 2px;">${s.label}</div>
            </div>
          `;
        }).join("")}
      </div>

      <!-- ═══ SEASONS LIST ═══ -->
      <div id="seasons-container">
        <div style="text-align: center; padding: 60px 20px; color: rgba(255,255,255,0.15);">
          <div class="spin" style="width: 28px; height: 28px; border: 3px solid rgba(255,255,255,0.08); border-top-color: #FF5C4D; border-radius: 50%; margin: 0 auto 12px;"></div>
          Carregando temporadas...
        </div>
      </div>

      <div style="height: 60px;"></div>
    </div>`;

    App.renderInMain(html);

    // Carrega dados
    setTimeout(function() {
      self.loadSeasons();
    }, 200);
  },

  // ═══════════════════════════════════════
  //  LOAD SEASONS
  // ═══════════════════════════════════════

  loadSeasons: function() {
    var self = this;

    _sb.from("work_seasons").select("*")
      .eq("work_id", this.workId)
      .order("season_number", { ascending: true })
      .then(function(result) {
        self.seasons = result.data || [];
        self.renderSeasons();
        self.loadAllEpisodes();
      }).catch(function() {
        var container = document.getElementById("seasons-container");
        if (container) {
          container.innerHTML = `
            <div style="text-align: center; padding: 40px;">
              <div style="font-size: 16px; color: rgba(255,255,255,0.3);">Rode o SQL primeiro para criar as tabelas</div>
            </div>
          `;
        }
      });
  },

  loadAllEpisodes: function() {
    var self = this;

    _sb.from("work_episodes").select("*")
      .eq("work_id", this.workId)
      .order("episode_number", { ascending: true })
      .then(function(result) {
        var episodes = result.data || [];
        self.episodes = {};

        episodes.forEach(function(ep) {
          if (!self.episodes[ep.season_id]) self.episodes[ep.season_id] = [];
          self.episodes[ep.season_id].push(ep);
        });

        self.renderSeasons();
        self.updateStats();
      });
  },

  updateStats: function() {
    var totalEpisodes = 0;
    var totalViews = 0;
    var totalPublished = 0;

    Object.keys(this.episodes).forEach(function(seasonId) {
      var eps = EpisodesManager.episodes[seasonId] || [];
      totalEpisodes += eps.length;
      eps.forEach(function(ep) {
        totalViews += ep.views_count || 0;
        if (ep.status === "published") totalPublished++;
      });
    });

    var el1 = document.getElementById("eps-seasons");
    var el2 = document.getElementById("eps-episodes");
    var el3 = document.getElementById("eps-views");
    var el4 = document.getElementById("eps-published");

    if (el1) el1.textContent = this.seasons.length;
    if (el2) el2.textContent = totalEpisodes;
    if (el3) el3.textContent = totalViews >= 1000 ? (totalViews / 1000).toFixed(1) + "K" : totalViews;
    if (el4) el4.textContent = totalPublished;
  },

  // ═══════════════════════════════════════
  //  RENDER SEASONS
  // ═══════════════════════════════════════

  renderSeasons: function() {
    var self = this;
    var container = document.getElementById("seasons-container");
    if (!container) return;

    if (this.seasons.length === 0) {
      container.innerHTML = `
        <div style="text-align: center; padding: 60px 20px;">
          <div style="width: 80px; height: 80px; border-radius: 24px; background: rgba(255,92,77,0.08); display: flex; align-items: center; justify-content: center; margin: 0 auto 16px;">
            <i class="ph ph-stack" style="font-size: 40px; color: rgba(255,92,77,0.25);"></i>
          </div>
          <div style="font-size: 20px; font-weight: 800; color: rgba(255,255,255,0.3); margin-bottom: 8px;">Nenhuma temporada ou arco</div>
          <div style="font-size: 14px; color: rgba(255,255,255,0.15); margin-bottom: 24px;">Organize seu conteúdo em temporadas, arcoss ou volumes</div>
          <button onclick="EpisodesManager.showAddSeason()" style="
            padding: 14px 28px; border: none; border-radius: 14px;
            background: linear-gradient(135deg, #FF5C4D, #E04030);
            color: #fff; font-weight: 800; font-size: 15px; cursor: pointer;
            display: inline-flex; align-items: center; gap: 8px;
          ">
            <i class="ph ph-plus-circle" style="font-size: 20px;"></i>
            Criar Primeira Temporada
          </button>
        </div>
      `;
      return;
    }

    container.innerHTML = this.seasons.map(function(season) {
      var eps = self.episodes[season.id] || [];
      var isExpanded = self.expandedSeason === season.id;

      var typeIcon = season.type === "arc" ? "swords" : "stack";
      var typeColor = season.type === "arc" ? "#A855F7" : "#FF5C4D";
      var statusColors = { ongoing: "#2ECC71", completed: "#3B82F6", hiatus: "#FFB84D" };
      var statusColor = statusColors[season.status] || "#2ECC71";
      var statusLabels = { ongoing: "Em andamento", completed: "Concluído", hiatus: "Hiato" };

      return `
        <div style="
          background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06);
          border-radius: 20px; margin-bottom: 16px; overflow: hidden;
        ">
          <!-- Season Header -->
          <div onclick="EpisodesManager.toggleSeason('${season.id}')" style="
            padding: 20px 24px; cursor: pointer;
            display: flex; align-items: center; gap: 16px;
            transition: background 0.2s;
          " onmouseover="(this as HTMLElement).style.background ='rgba(255,255,255,0.02)'"
             onmouseout="(this as HTMLElement).style.background ='transparent'">

            <!-- Ícone -->
            <div style="width: 52px; height: 52px; border-radius: 16px; background: ${typeColor}12; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
              <i class="ph ph-${typeIcon}" style="font-size: 24px; color: ${typeColor};"></i>
            </div>

            <!-- Info -->
            <div style="flex: 1; min-width: 0;">
              <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
                <div style="font-size: 17px; font-weight: 800; color: #fff;">${season.name}</div>
                <span style="padding: 3px 10px; border-radius: 8px; background: ${typeColor}12; color: ${typeColor}; font-size: 10px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px;">
                  ${season.type === "arc" ? "Arco" : "Temporada " + (season.season_number || 1)}
                </span>
                <span style="padding: 3px 10px; border-radius: 8px; background: ${statusColor}12; color: ${statusColor}; font-size: 10px; font-weight: 700;">
                  ${statusLabels[season.status] || "Em andamento"}
                </span>
              </div>
              ${season.description ? `
                <div style="font-size: 12px; color: rgba(255,255,255,0.25); margin-top: 4px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 400px;">
                  ${season.description}
                </div>
              ` : ""}
              <div style="display: flex; align-items: center; gap: 12px; margin-top: 6px;">
                <div style="display: flex; align-items: center; gap: 4px;">
                  <i class="ph ph-play-circle" style="font-size: 14px; color: rgba(255,255,255,0.2);"></i>
                  <span style="font-size: 11px; color: rgba(255,255,255,0.25);">${eps.length} ${eps.length === 1 ? "episódio" : "episódios"}</span>
                </div>
              </div>
            </div>

            <!-- Actions -->
            <div style="display: flex; align-items: center; gap: 8px; flex-shrink: 0;" onclick="event.stopPropagation()">
              <button onclick="EpisodesManager.showAddEpisode('${season.id}')" title="Adicionar episódio" style="
                width: 38px; height: 38px; border-radius: 12px;
                border: 1px solid rgba(46,204,113,0.2); background: rgba(46,204,113,0.08);
                color: #2ECC71; cursor: pointer;
                display: flex; align-items: center; justify-content: center;
              ">
                <i class="ph ph-plus" style="font-size: 18px;"></i>
              </button>
              <button onclick="EpisodesManager.editSeason('${season.id}')" title="Editar" style="
                width: 38px; height: 38px; border-radius: 12px;
                border: 1px solid rgba(59,130,246,0.2); background: rgba(59,130,246,0.08);
                color: #3B82F6; cursor: pointer;
                display: flex; align-items: center; justify-content: center;
              ">
                <i class="ph ph-pencil-simple" style="font-size: 16px;"></i>
              </button>
              <button onclick="EpisodesManager.deleteSeason('${season.id}')" title="Excluir" style="
                width: 38px; height: 38px; border-radius: 12px;
                border: 1px solid rgba(255,82,82,0.2); background: rgba(255,82,82,0.08);
                color: #FF5252; cursor: pointer;
                display: flex; align-items: center; justify-content: center;
              ">
                <i class="ph ph-trash" style="font-size: 16px;"></i>
              </button>

              <!-- Expand arrow -->
              <div style="
                width: 36px; height: 36px; border-radius: 10px;
                display: flex; align-items: center; justify-content: center;
                transition: transform 0.3s;
                transform: rotate(${isExpanded ? "180deg" : "0deg"});
              ">
                <i class="ph ph-caret-down" style="font-size: 18px; color: rgba(255,255,255,0.2);"></i>
              </div>
            </div>
          </div>

          <!-- Episodes List (expandable) -->
          <div id="episodes-${season.id}" style="
            max-height: ${isExpanded ? "2000px" : "0"};
            overflow: hidden;
            transition: max-height 0.4s ease;
          ">
            <div style="padding: 0 24px 20px;">
              ${eps.length === 0 ? `
                <div style="text-align: center; padding: 24px; background: rgba(255,255,255,0.02); border-radius: 14px;">
                  <i class="ph ph-film-strip" style="font-size: 32px; color: rgba(255,255,255,0.08);"></i>
                  <div style="font-size: 13px; color: rgba(255,255,255,0.2); margin-top: 8px;">Nenhum episódio ainda</div>
                  <button onclick="EpisodesManager.showAddEpisode('${season.id}')" style="
                    margin-top: 12px; padding: 10px 20px; border: 1px dashed rgba(46,204,113,0.3);
                    border-radius: 12px; background: transparent; color: #2ECC71;
                    font-size: 13px; font-weight: 700; cursor: pointer;
                  ">
                    <i class="ph ph-plus" style="margin-right: 4px;"></i> Adicionar Episódio
                  </button>
                </div>
              ` : eps.map(function(ep, i) {
                return self.renderEpisodeRow(ep, i, season.id);
              }).join("")}
            </div>
          </div>
        </div>
      `;
    }).join("");
  },

  // ═══════════════════════════════════════
  //  RENDER EPISODE ROW
  // ═══════════════════════════════════════

  renderEpisodeRow: function(ep, index, seasonId) {
    var statusColors = { published: "#2ECC71", draft: "#FFB84D", scheduled: "#3B82F6" };
    var sc = statusColors[ep.status] || "#2ECC71";
    var statusLabels = { published: "Publicado", draft: "Rascunho", scheduled: "Agendado" };

    return `
      <div style="
        display: flex; align-items: center; gap: 14px; padding: 14px 16px;
        background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.04);
        border-radius: 14px; margin-bottom: 8px;
        transition: all 0.2s;
      " onmouseover="(this as HTMLElement).style.background ='rgba(255,255,255,0.04)'"
         onmouseout="(this as HTMLElement).style.background ='rgba(255,255,255,0.02)'">

        <!-- Número do episódio -->
        <div style="
          width: 44px; height: 44px; border-radius: 12px;
          background: rgba(255,92,77,0.1); display: flex;
          align-items: center; justify-content: center;
          font-size: 16px; font-weight: 900; color: #FF5C4D; flex-shrink: 0;
        ">
          ${ep.episode_number || index + 1}
        </div>

        <!-- Thumbnail -->
        <div style="width: 64px; height: 44px; border-radius: 10px; overflow: hidden; flex-shrink: 0; background: rgba(255,255,255,0.04);">
          ${ep.thumbnail
            ? `<img src="${ep.thumbnail}" style="width:100%;height:100%;object-fit:cover;">`
            : `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;"><i class="ph ph-play" style="font-size: 16px; color: rgba(255,255,255,0.1);"></i></div>`
          }
        </div>

        <!-- Info -->
        <div style="flex: 1; min-width: 0;">
          <div style="font-size: 14px; font-weight: 700; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
            ${ep.title || "Sem título"}
          </div>
          <div style="display: flex; align-items: center; gap: 10px; margin-top: 3px;">
            <span style="padding: 2px 8px; border-radius: 6px; background: ${sc}12; color: ${sc}; font-size: 9px; font-weight: 700;">
              ${statusLabels[ep.status] || "Publicado"}
            </span>
            ${ep.duration ? `<span style="font-size: 10px; color: rgba(255,255,255,0.2);"><i class="ph ph-clock" style="margin-right: 2px;"></i>${ep.duration}</span>` : ""}
            <span style="font-size: 10px; color: rgba(255,255,255,0.2);"><i class="ph ph-eye" style="margin-right: 2px;"></i>${ep.views_count || 0}</span>
          </div>
        </div>

        <!-- Actions -->
        <div style="display: flex; gap: 6px; flex-shrink: 0;">
          <button onclick="EpisodesManager.editEpisode('${ep.id}')" title="Editar" style="
            width: 32px; height: 32px; border-radius: 10px;
            border: none; background: rgba(59,130,246,0.1);
            color: #3B82F6; cursor: pointer;
            display: flex; align-items: center; justify-content: center;
          ">
            <i class="ph ph-pencil-simple" style="font-size: 14px;"></i>
          </button>
          <button onclick="EpisodesManager.moveEpisode('${ep.id}', '${seasonId}', 'up')" title="Mover pra cima" style="
            width: 32px; height: 32px; border-radius: 10px;
            border: none; background: rgba(255,255,255,0.05);
            color: rgba(255,255,255,0.3); cursor: pointer;
            display: flex; align-items: center; justify-content: center;
          ">
            <i class="ph ph-caret-up" style="font-size: 14px;"></i>
          </button>
          <button onclick="EpisodesManager.moveEpisode('${ep.id}', '${seasonId}', 'down')" title="Mover pra baixo" style="
            width: 32px; height: 32px; border-radius: 10px;
            border: none; background: rgba(255,255,255,0.05);
            color: rgba(255,255,255,0.3); cursor: pointer;
            display: flex; align-items: center; justify-content: center;
          ">
            <i class="ph ph-caret-down" style="font-size: 14px;"></i>
          </button>
          <button onclick="EpisodesManager.deleteEpisode('${ep.id}')" title="Excluir" style="
            width: 32px; height: 32px; border-radius: 10px;
            border: none; background: rgba(255,82,82,0.1);
            color: #FF5252; cursor: pointer;
            display: flex; align-items: center; justify-content: center;
          ">
            <i class="ph ph-trash" style="font-size: 14px;"></i>
          </button>
        </div>
      </div>
    `;
  },

  // ═══════════════════════════════════════
  //  TOGGLE SEASON (expandir/recolher)
  // ═══════════════════════════════════════

  toggleSeason: function(seasonId) {
    if (this.expandedSeason === seasonId) {
      this.expandedSeason = null;
    } else {
      this.expandedSeason = seasonId;
    }
    this.renderSeasons();
  },

  // ═══════════════════════════════════════
  //  ADD / EDIT SEASON
  // ═══════════════════════════════════════

  showAddSeason: function() {
    this._editSeasonId = null;
    this.showSeasonForm({});
  },

  editSeason: function(seasonId) {
    var season = this.seasons.find(function(s) { return s.id === seasonId; });
    if (!season) return;
    this._editSeasonId = seasonId;
    this.showSeasonForm(season);
  },

  showSeasonForm: function(season) {
    var isEdit = !!this._editSeasonId;

    App.openModal(isEdit ? "Editar Temporada/Arco" : "Nova Temporada / Arco", `
      <div>
        <!-- Tipo -->
        <div style="margin-bottom: 16px;">
          <div style="font-size: 11px; font-weight: 700; color: rgba(255,255,255,0.4); margin-bottom: 8px;">TIPO</div>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
            <div onclick="EpisodesManager.setSeasonType('season')" id="st-season" style="
              padding: 16px; border-radius: 14px; cursor: pointer; text-align: center;
              border: 2px solid ${season.type !== "arc" ? "rgba(255,92,77,0.4)" : "rgba(255,255,255,0.08)"};
              background: ${season.type !== "arc" ? "rgba(255,92,77,0.06)" : "transparent"};
              transition: all 0.2s;
            ">
              <i class="ph ph-stack" style="font-size: 24px; color: ${season.type !== "arc" ? "#FF5C4D" : "rgba(255,255,255,0.3)"};"></i>
              <div style="font-size: 13px; font-weight: 700; color: ${season.type !== "arc" ? "#FF5C4D" : "rgba(255,255,255,0.4)"}; margin-top: 6px;">Temporada</div>
            </div>
            <div onclick="EpisodesManager.setSeasonType('arc')" id="st-arc" style="
              padding: 16px; border-radius: 14px; cursor: pointer; text-align: center;
              border: 2px solid ${season.type === "arc" ? "rgba(168,85,247,0.4)" : "rgba(255,255,255,0.08)"};
              background: ${season.type === "arc" ? "rgba(168,85,247,0.06)" : "transparent"};
              transition: all 0.2s;
            ">
              <i class="ph ph-swords" style="font-size: 24px; color: ${season.type === "arc" ? "#A855F7" : "rgba(255,255,255,0.3)"};"></i>
              <div style="font-size: 13px; font-weight: 700; color: ${season.type === "arc" ? "#A855F7" : "rgba(255,255,255,0.4)"}; margin-top: 6px;">Arco</div>
            </div>
          </div>
        </div>

        <!-- Nome -->
        <div style="margin-bottom: 14px;">
          <div style="font-size: 11px; font-weight: 700; color: rgba(255,255,255,0.4); margin-bottom: 6px;">NOME *</div>
          <input id="sf-name" value="${season.name || ""}" placeholder="Ex: Temporada 1, Arco dos Sábios..." style="
            width: 100%; padding: 13px; background: rgba(255,255,255,0.05);
            border: 1px solid rgba(255,255,255,0.08); border-radius: 12px;
            color: #fff; font-size: 15px; outline: none;
          ">
        </div>

        <!-- Número (só pra temporada) -->
        <div style="margin-bottom: 14px;" id="sf-number-group">
          <div style="font-size: 11px; font-weight: 700; color: rgba(255,255,255,0.4); margin-bottom: 6px;">NÚMERO</div>
          <input id="sf-number" type="number" value="${season.season_number || (this.seasons.length + 1)}" min="1" style="
            width: 100%; padding: 13px; background: rgba(255,255,255,0.05);
            border: 1px solid rgba(255,255,255,0.08); border-radius: 12px;
            color: #fff; font-size: 15px; outline: none;
          ">
        </div>

        <!-- Descrição -->
        <div style="margin-bottom: 14px;">
          <div style="font-size: 11px; font-weight: 700; color: rgba(255,255,255,0.4); margin-bottom: 6px;">DESCRIÇÃO</div>
          <textarea id="sf-desc" rows="2" placeholder="Sobre o que é essa temporada/arco?" style="
            width: 100%; padding: 13px; background: rgba(255,255,255,0.05);
            border: 1px solid rgba(255,255,255,0.08); border-radius: 12px;
            color: #fff; font-size: 14px; outline: none; resize: vertical;
          ">${season.description || ""}</textarea>
        </div>

        <!-- Status -->
        <div style="margin-bottom: 20px;">
          <div style="font-size: 11px; font-weight: 700; color: rgba(255,255,255,0.4); margin-bottom: 8px;">STATUS</div>
          <div style="display: flex; gap: 8px;">
            ${[
              { id: "ongoing", label: "Em andamento", color: "#2ECC71" },
              { id: "completed", label: "Concluído", color: "#3B82F6" },
              { id: "hiatus", label: "Hiato", color: "#FFB84D" },
            ].map(function(s) {
              var active = (season.status || "ongoing") === s.id;
              return `
                <button onclick="EpisodesManager.setSeasonStatus('${s.id}')" class="season-status-btn" data-status="${s.id}" style="
                  flex: 1; padding: 12px; border-radius: 12px;
                  border: 1px solid ${active ? s.color + "40" : "rgba(255,255,255,0.08)"};
                  background: ${active ? s.color + "12" : "transparent"};
                  color: ${active ? s.color : "rgba(255,255,255,0.35)"};
                  font-size: 12px; font-weight: 700; cursor: pointer;
                  transition: all 0.2s;
                ">${s.label}</button>
              `;
            }).join("")}
          </div>
        </div>

        <button onclick="EpisodesManager.saveSeason()" style="
          width: 100%; padding: 16px; border: none; border-radius: 14px;
          background: linear-gradient(135deg, #FF5C4D, #E04030);
          color: #fff; font-size: 16px; font-weight: 800; cursor: pointer;
        ">
          <i class="ph ph-check" style="margin-right: 8px;"></i>${isEdit ? "Salvar Alterações" : "Criar Temporada"}
        </button>
      </div>
    `);

    this._seasonType = season.type || "season";
    this._seasonStatus = season.status || "ongoing";
  },

  setSeasonType: function(type) {
    this._seasonType = type;

    var seasonBtn = document.getElementById("st-season");
    var arcBtn = document.getElementById("st-arc");
    var numberGroup = document.getElementById("sf-number-group");

    if (seasonBtn) {
      (seasonBtn as HTMLElement).style.borderColor = type === "season" ? "rgba(255,92,77,0.4)" : "rgba(255,255,255,0.08)";
      (seasonBtn as HTMLElement).style.background = type === "season" ? "rgba(255,92,77,0.06)" : "transparent";
    }
    if (arcBtn) {
      (arcBtn as HTMLElement).style.borderColor = type === "arc" ? "rgba(168,85,247,0.4)" : "rgba(255,255,255,0.08)";
      (arcBtn as HTMLElement).style.background = type === "arc" ? "rgba(168,85,247,0.06)" : "transparent";
    }
    if (numberGroup) {
      (numberGroup as HTMLElement).style.display = type === "arc" ? "none" : "block";
    }
  },

  setSeasonStatus: function(status) {
    this._seasonStatus = status;
    var colors = { ongoing: "#2ECC71", completed: "#3B82F6", hiatus: "#FFB84D" };

    document.querySelectorAll(".season-status-btn").forEach(function(btn) {
      var btnStatus = btn.getAttribute("data-status");
      var isActive = btnStatus === status;
      var color = colors[btnStatus];

      (btn as HTMLElement).style.borderColor = isActive ? color + "40" : "rgba(255,255,255,0.08)";
      (btn as HTMLElement).style.background = isActive ? color + "12" : "transparent";
      (btn as HTMLElement).style.color = isActive ? color : "rgba(255,255,255,0.35)";
    });
  },

  saveSeason: function() {
    var self = this;

    var name = (document.getElementById("sf-name") || {}).value || "";
    if (!name.trim()) {
      App.toast("error", "Nome obrigatório", "Dê um nome para a temporada/arco");
      return;
    }

    var number = parseInt((document.getElementById("sf-number") || {}).value) || this.seasons.length + 1;
    var desc = (document.getElementById("sf-desc") || {}).value || "";
    var type = this._seasonType || "season";
    var status = this._seasonStatus || "ongoing";

    if (this._editSeasonId) {
      // Editar
      _sb.from("work_seasons").update({
        name: name.trim(),
        description: desc.trim(),
        season_number: number,
        type: type,
        status: status
      }).eq("id", this._editSeasonId).then(function() {
        App.closeModal();
        App.toast("success", "Atualizado!", "Temporada/arco salvo");
        self.loadSeasons();
      });
    } else {
      // Criar
      _sb.from("work_seasons").insert({
        id: this.uid(),
        work_id: this.workId,
        name: name.trim(),
        description: desc.trim(),
        season_number: number,
        type: type,
        status: status,
        created_at: new Date().toISOString()
      }).then(function(result) {
        if (result.error) {
          App.toast("error", "Erro", result.error.message);
          return;
        }
        App.closeModal();
        App.toast("success", "Criado!", "Temporada/arco adicionado");
        self.loadSeasons();
      });
    }
  },

  deleteSeason: function(seasonId) {
    var self = this;
    var season = this.seasons.find(function(s) { return s.id === seasonId; });
    var eps = this.episodes[seasonId] || [];

    var msg = eps.length > 0
      ? 'Excluir "${season ? season.name : ""}" junto com seus ' + eps.length + ' episódios?'
      : 'Excluir "${season ? season.name : ""}"?';

    if (!confirm(msg)) return;

    // Deleta episódios primeiro
    _sb.from("work_episodes").delete().eq("season_id", seasonId).then(function() {
      _sb.from("work_seasons").delete().eq("id", seasonId).then(function() {
        App.toast("success", "Excluído", "Temporada/arco removido");
        self.loadSeasons();
      });
    });
  },

  // ═══════════════════════════════════════
  //  ADD / EDIT EPISODE
  // ═══════════════════════════════════════

  showAddEpisode: function(seasonId) {
    this._editEpisodeId = null;
    this._episodeSeasonId = seasonId;

    var eps = this.episodes[seasonId] || [];
    var nextNumber = eps.length > 0 ? Math.max.apply(null, eps.map(function(e) { return e.episode_number || 0; })) + 1 : 1;

    this.showEpisodeForm({ episode_number: nextNumber }, seasonId);
  },

  editEpisode: function(episodeId) {
    var self = this;
    var ep = null;
    var seasonId = null;

    Object.keys(this.episodes).forEach(function(sid) {
      var found = (self.episodes[sid] || []).find(function(e) { return e.id === episodeId; });
      if (found) { ep = found; seasonId = sid; }
    });

    if (!ep) return;
    this._editEpisodeId = episodeId;
    this._episodeSeasonId = seasonId;
    this.showEpisodeForm(ep, seasonId);
  },

  showEpisodeForm: function(ep, seasonId) {
    var self = this;
    var isEdit = !!this._editEpisodeId;
    var season = this.seasons.find(function(s) { return s.id === seasonId; });

    App.openModal((isEdit ? "Editar" : "Novo") + " Episódio" + (season ? " — " + season.name : ""), `
      <div>
        <!-- Número + Duração -->
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 14px;">
          <div>
            <div style="font-size: 11px; font-weight: 700; color: rgba(255,255,255,0.4); margin-bottom: 6px;">NÚMERO DO EPISÓDIO</div>
            <input id="ef-number" type="number" value="${ep.episode_number || 1}" min="1" style="
              width: 100%; padding: 13px; background: rgba(255,255,255,0.05);
              border: 1px solid rgba(255,255,255,0.08); border-radius: 12px;
              color: #fff; font-size: 15px; outline: none;
            ">
          </div>
          <div>
            <div style="font-size: 11px; font-weight: 700; color: rgba(255,255,255,0.4); margin-bottom: 6px;">DURAÇÃO</div>
            <input id="ef-duration" value="${ep.duration || ""}" placeholder="Ex: 24min, 45seg" style="
              width: 100%; padding: 13px; background: rgba(255,255,255,0.05);
              border: 1px solid rgba(255,255,255,0.08); border-radius: 12px;
              color: #fff; font-size: 15px; outline: none;
            ">
          </div>
        </div>

        <!-- Título -->
        <div style="margin-bottom: 14px;">
          <div style="font-size: 11px; font-weight: 700; color: rgba(255,255,255,0.4); margin-bottom: 6px;">TÍTULO *</div>
          <input id="ef-title" value="${ep.title || ""}" placeholder="Título do episódio" style="
            width: 100%; padding: 13px; background: rgba(255,255,255,0.05);
            border: 1px solid rgba(255,255,255,0.08); border-radius: 12px;
            color: #fff; font-size: 15px; outline: none;
          ">
        </div>

        <!-- Descrição -->
        <div style="margin-bottom: 14px;">
          <div style="font-size: 11px; font-weight: 700; color: rgba(255,255,255,0.4); margin-bottom: 6px;">DESCRIÇÃO</div>
          <textarea id="ef-desc" rows="2" placeholder="Sinopse do episódio..." style="
            width: 100%; padding: 13px; background: rgba(255,255,255,0.05);
            border: 1px solid rgba(255,255,255,0.08); border-radius: 12px;
            color: #fff; font-size: 14px; outline: none; resize: vertical;
          ">${ep.description || ""}</textarea>
        </div>

        <!-- Tipo de conteúdo -->
        <div style="margin-bottom: 14px;">
          <div style="font-size: 11px; font-weight: 700; color: rgba(255,255,255,0.4); margin-bottom: 8px;">TIPO DE CONTEÚDO</div>
          <div style="display: flex; gap: 8px;">
            ${[
              { id: "video", label: "Vídeo", icon: "video-camera" },
              { id: "image", label: "Imagem", icon: "image" },
              { id: "text", label: "Texto", icon: "file-text" },
            ].map(function(t) {
              var active = (ep.content_type || "video") === t.id;
              return `
                <button onclick="EpisodesManager.setEpContentType('${t.id}')" class="ep-type-btn" data-type="${t.id}" style="
                  flex: 1; padding: 12px; border-radius: 12px;
                  border: 1px solid ${active ? "rgba(59,130,246,0.3)" : "rgba(255,255,255,0.08)"};
                  background: ${active ? "rgba(59,130,246,0.08)" : "transparent"};
                  color: ${active ? "#3B82F6" : "rgba(255,255,255,0.35)"};
                  font-size: 12px; font-weight: 700; cursor: pointer;
                  display: flex; align-items: center; justify-content: center; gap: 6px;
                  transition: all 0.2s;
                ">
                  <i class="ph ph-${t.icon}" style="font-size: 16px;"></i>${t.label}
                </button>
              `;
            }).join("")}
          </div>
        </div>

        <!-- Thumbnail (upload) -->
        ${typeof Upload !== "undefined" ? `
          <div style="margin-bottom: 14px;">
            ${Upload.renderFileInput({
              id: "ef-thumbnail-upload",
              label: "THUMBNAIL DO EPISÓDIO",
              height: 120,
              currentImage: ep.thumbnail || "",
            })}
          </div>
        ` : `
          <div style="margin-bottom: 14px;">
            <div style="font-size: 11px; font-weight: 700; color: rgba(255,255,255,0.4); margin-bottom: 6px;">THUMBNAIL (URL)</div>
            <input id="ef-thumbnail" value="${ep.thumbnail || ""}" placeholder="https://..." style="
              width: 100%; padding: 13px; background: rgba(255,255,255,0.05);
              border: 1px solid rgba(255,255,255,0.08); border-radius: 12px;
              color: #fff; font-size: 14px; outline: none;
            ">
          </div>
        `}

        <!-- URL do conteúdo -->
        <div style="margin-bottom: 14px;">
          <div style="font-size: 11px; font-weight: 700; color: rgba(255,255,255,0.4); margin-bottom: 6px;">URL DO CONTEÚDO (vídeo/leitura)</div>
          <input id="ef-content-url" value="${ep.content_url || ""}" placeholder="https://..." style="
            width: 100%; padding: 13px; background: rgba(255,255,255,0.05);
            border: 1px solid rgba(255,255,255,0.08); border-radius: 12px;
            color: #fff; font-size: 14px; outline: none;
          ">
        </div>

        <!-- Data de lançamento -->
        <div style="margin-bottom: 14px;">
          <div style="font-size: 11px; font-weight: 700; color: rgba(255,255,255,0.4); margin-bottom: 6px;">DATA DE LANÇAMENTO</div>
          <input id="ef-release" type="datetime-local" value="${ep.release_date ? new Date(ep.release_date).toISOString().slice(0, 16) : ""}" style="
            width: 100%; padding: 13px; background: rgba(255,255,255,0.05);
            border: 1px solid rgba(255,255,255,0.08); border-radius: 12px;
            color: #fff; font-size: 14px; outline: none;
          ">
        </div>

        <!-- Status -->
        <div style="margin-bottom: 20px;">
          <div style="font-size: 11px; font-weight: 700; color: rgba(255,255,255,0.4); margin-bottom: 8px;">STATUS</div>
          <div style="display: flex; gap: 8px;">
            ${[
              { id: "published", label: "Publicar", color: "#2ECC71" },
              { id: "draft", label: "Rascunho", color: "#FFB84D" },
              { id: "scheduled", label: "Agendado", color: "#3B82F6" },
            ].map(function(s) {
              var active = (ep.status || "published") === s.id;
              return `
                <button onclick="EpisodesManager.setEpStatus('${s.id}')" class="ep-status-btn" data-status="${s.id}" style="
                  flex: 1; padding: 12px; border-radius: 12px;
                  border: 1px solid ${active ? s.color + "40" : "rgba(255,255,255,0.08)"};
                  background: ${active ? s.color + "12" : "transparent"};
                  color: ${active ? s.color : "rgba(255,255,255,0.35)"};
                  font-size: 12px; font-weight: 700; cursor: pointer;
                  transition: all 0.2s;
                ">${s.label}</button>
              `;
            }).join("")}
          </div>
        </div>

        <button onclick="EpisodesManager.saveEpisode()" style="
          width: 100%; padding: 16px; border: none; border-radius: 14px;
          background: linear-gradient(135deg, #2ECC71, #27AE60);
          color: #fff; font-size: 16px; font-weight: 800; cursor: pointer;
        ">
          <i class="ph ph-check" style="margin-right: 8px;"></i>${isEdit ? "Salvar Episódio" : "Adicionar Episódio"}
        </button>
      </div>
    `);

    this._epContentType = ep.content_type || "video";
    this._epStatus = ep.status || "published";

    // Init upload
    setTimeout(function() {
      if (typeof Upload !== "undefined") Upload.initAll();
    }, 200);
  },

  setEpContentType: function(type) {
    this._epContentType = type;
    document.querySelectorAll(".ep-type-btn").forEach(function(btn) {
      var isActive = btn.getAttribute("data-type") === type;
      (btn as HTMLElement).style.borderColor = isActive ? "rgba(59,130,246,0.3)" : "rgba(255,255,255,0.08)";
      (btn as HTMLElement).style.background = isActive ? "rgba(59,130,246,0.08)" : "transparent";
      (btn as HTMLElement).style.color = isActive ? "#3B82F6" : "rgba(255,255,255,0.35)";
    });
  },

  setEpStatus: function(status) {
    this._epStatus = status;
    var colors = { published: "#2ECC71", draft: "#FFB84D", scheduled: "#3B82F6" };

    document.querySelectorAll(".ep-status-btn").forEach(function(btn) {
      var btnStatus = btn.getAttribute("data-status");
      var isActive = btnStatus === status;
      var color = colors[btnStatus];

      (btn as HTMLElement).style.borderColor = isActive ? color + "40" : "rgba(255,255,255,0.08)";
      (btn as HTMLElement).style.background = isActive ? color + "12" : "transparent";
      (btn as HTMLElement).style.color = isActive ? color : "rgba(255,255,255,0.35)";
    });
  },

  saveEpisode: function() {
    var self = this;

    var title = (document.getElementById("ef-title") || {}).value || "";
    if (!title.trim()) {
      App.toast("error", "Título obrigatório", "Dê um título ao episódio");
      return;
    }

    var number = parseInt((document.getElementById("ef-number") || {}).value) || 1;
    var duration = (document.getElementById("ef-duration") || {}).value || "";
    var desc = (document.getElementById("ef-desc") || {}).value || "";
    var contentUrl = (document.getElementById("ef-content-url") || {}).value || "";
    var releaseDate = (document.getElementById("ef-release") || {}).value || "";

    // Thumbnail
    var thumbnail = "";
    if (typeof Upload !== "undefined") {
      thumbnail = Upload.getValue("ef-thumbnail-upload") || "";
    }
    if (!thumbnail) {
      thumbnail = (document.getElementById("ef-thumbnail") || {}).value || "";
    }

    var contentType = this._epContentType || "video";
    var status = this._epStatus || "published";

    if (this._editEpisodeId) {
      // Editar
      _sb.from("work_episodes").update({
        episode_number: number,
        title: title.trim(),
        description: desc.trim(),
        duration: duration.trim(),
        thumbnail: thumbnail.trim(),
        content_url: contentUrl.trim(),
        content_type: contentType,
        status: status,
        release_date: releaseDate ? new Date(releaseDate).toISOString() : new Date().toISOString()
      }).eq("id", this._editEpisodeId).then(function() {
        App.closeModal();
        App.toast("success", "Atualizado!", "Episódio salvo");
        self.expandedSeason = self._episodeSeasonId;
        self.loadAllEpisodes();
      });
    } else {
      // Criar
      _sb.from("work_episodes").insert({
        id: this.uid(),
        work_id: this.workId,
        season_id: this._episodeSeasonId,
        episode_number: number,
        title: title.trim(),
        description: desc.trim(),
        duration: duration.trim(),
        thumbnail: thumbnail.trim(),
        content_url: contentUrl.trim(),
        content_type: contentType,
        status: status,
        views_count: 0,
        release_date: releaseDate ? new Date(releaseDate).toISOString() : new Date().toISOString(),
        created_at: new Date().toISOString()
      }).then(function(result) {
        if (result.error) {
          App.toast("error", "Erro", result.error.message);
          return;
        }
        App.closeModal();
        App.toast("success", "Episódio adicionado!", title.trim());
        self.expandedSeason = self._episodeSeasonId;
        self.loadAllEpisodes();
      });
    }
  },

  deleteEpisode: function(episodeId) {
    var self = this;
    if (!confirm("Excluir este episódio?")) return;

    _sb.from("work_episodes").delete().eq("id", episodeId).then(function() {
      App.toast("success", "Excluído", "Episódio removido");
      self.loadAllEpisodes();
    });
  },

  moveEpisode: function(episodeId, seasonId, direction) {
    var self = this;
    var eps = this.episodes[seasonId] || [];
    var index = eps.findIndex(function(e) { return e.id === episodeId; });

    if (index < 0) return;

    if (direction === "up" && index > 0) {
      var current = eps[index];
      var prev = eps[index - 1];
      var tempNumber = current.episode_number;
      current.episode_number = prev.episode_number;
      prev.episode_number = tempNumber;

      _sb.from("work_episodes").update({ episode_number: current.episode_number }).eq("id", current.id).then(function() {
        _sb.from("work_episodes").update({ episode_number: prev.episode_number }).eq("id", prev.id).then(function() {
          self.loadAllEpisodes();
        });
      });
    } else if (direction === "down" && index < eps.length - 1) {
      var current = eps[index];
      var next = eps[index + 1];
      var tempNumber = current.episode_number;
      current.episode_number = next.episode_number;
      next.episode_number = tempNumber;

      _sb.from("work_episodes").update({ episode_number: current.episode_number }).eq("id", current.id).then(function() {
        _sb.from("work_episodes").update({ episode_number: next.episode_number }).eq("id", next.id).then(function() {
          self.loadAllEpisodes();
        });
      });
    }
  },
};

