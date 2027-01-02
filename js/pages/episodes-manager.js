// ═══════════════════════════════════════════════════════════
//  BR-GEEK — EPISODES MANAGER
//  Temporadas, Arcos e Episódios — gerenciamento completo
// ═══════════════════════════════════════════════════════════

const EpisodesManager = {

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
          " onmouseover="this.style.background='rgba(255,255,255,0.02)'"
             onmouseout="this.style.background='transparent'">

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
      " onmouseover="this.style.background='rgba(255,255,255,0.04)'"
         onmouseout="this.style.background='rgba(255,255,255,0.02)'">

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
      seasonBtn.style.borderColor = type === "season" ? "rgba(255,92,77,0.4)" : "rgba(255,255,255,0.08)";
      seasonBtn.style.background = type === "season" ? "rgba(255,92,77,0.06)" : "transparent";
    }
    if (arcBtn) {
      arcBtn.style.borderColor = type === "arc" ? "rgba(168,85,247,0.4)" : "rgba(255,255,255,0.08)";
      arcBtn.style.background = type === "arc" ? "rgba(168,85,247,0.06)" : "transparent";
    }
    if (numberGroup) {
      numberGroup.style.display = type === "arc" ? "none" : "block";
    }
  },

  setSeasonStatus: function(status) {
    this._seasonStatus = status;
    var colors = { ongoing: "#2ECC71", completed: "#3B82F6", hiatus: "#FFB84D" };

    document.querySelectorAll(".season-status-btn").forEach(function(btn) {
      var btnStatus = btn.getAttribute("data-status");
      var isActive = btnStatus === status;
      var color = colors[btnStatus];

      btn.style.borderColor = isActive ? color + "40" : "rgba(255,255,255,0.08)";
      btn.style.background = isActive ? color + "12" : "transparent";
      btn.style.color = isActive ? color : "rgba(255,255,255,0.35)";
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
    var workType = this.workData ? this.workData.content_type : "manga";
    var isComic = ["manga", "manhwa", "manhua", "hq"].indexOf(workType) >= 0;
    var isWebtoon = workType === "webtoon";
    var isBook = ["livro", "novel", "lightnovel", "fanfic"].indexOf(workType) >= 0;
    var isAnime = workType === "anime";
    var isLightNovel = workType === "lightnovel";

    this._episodePages = ep.pages || [];
    this._episodeCover = ep.cover || "";
    this._episodeBackCover = ep.back_cover || "";
    this._episodeThumbnail = ep.thumbnail || "";

    var typeIcon = isAnime ? "video-camera" : (isBook ? "text-aa" : "images");
    var typeLabel = isAnime ? "Episódio (Vídeo)" : (isBook ? "Capítulo (Texto)" : "Capítulo (Imagens)");
    var typeColor = isAnime ? "#E879F9" : (isBook ? "#4ADE80" : "#FF5C4D");

    // ═══ CONTENT AREA por tipo ═══
    var contentAreaHTML = "";

    // COMICS (manga, manhwa, manhua, hq)
    if (isComic || isWebtoon) {
      var hintText = isWebtoon ? "Imagens verticais longas (scroll contínuo)" :
                     workType === "manhwa" ? "Imagens verticais longas recomendadas" :
                     "Imagens de páginas em ordem de leitura";
      contentAreaHTML = `
        <div style="background:rgba(255,255,255,0.02);border:1px solid rgba(255,255,255,0.06);border-radius:16px;padding:20px;margin-bottom:14px;">
          <div style="font-size:13px;font-weight:800;color:#F4EDE0;margin-bottom:4px;display:flex;align-items:center;gap:8px;">
            <i class="ph ph-images" style="color:${typeColor};"></i> Páginas do Capítulo
          </div>
          <div style="font-size:11px;color:rgba(255,255,255,0.2);margin-bottom:14px;">💡 ${hintText}</div>

          <div id="ep-pages-dropzone" onclick="EpisodesManager.pickEpisodePages()" style="
            width:100%;min-height:120px;border-radius:14px;border:2px dashed rgba(255,255,255,0.1);
            background:rgba(255,255,255,0.02);cursor:pointer;display:flex;align-items:center;
            justify-content:center;flex-direction:column;gap:8px;transition:all 0.3s;margin-bottom:12px;
          " ondragover="event.preventDefault();this.style.borderColor='#FF5C4D'"
             ondragleave="this.style.borderColor='rgba(255,255,255,0.1)'"
             ondrop="event.preventDefault();this.style.borderColor='rgba(255,255,255,0.1)';EpisodesManager.handlePagesDrop(event)">
            <i class="ph ph-upload-simple" style="font-size:28px;color:#FF5C4D;"></i>
            <div style="font-size:13px;font-weight:700;color:#F4EDE0;">Arraste ou clique para adicionar páginas</div>
          </div>

          <div id="ep-pages-grid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(80px,1fr));gap:8px;"></div>
          <div id="ep-pages-count" style="font-size:11px;color:rgba(255,255,255,0.2);margin-top:8px;display:none;">
            <i class="ph ph-check-circle" style="color:#2ECC71;"></i> <span id="ep-pages-num">0</span> páginas
          </div>
        </div>
      `;
    }

    // BOOKS (livro, novel, lightnovel, fanfic)
    if (isBook) {
      var editorLabel = workType === "fanfic" ? "Capítulo da Fanfic" :
                        workType === "lightnovel" ? "Capítulo da Light Novel" :
                        workType === "novel" ? "Capítulo da Novel" : "Capítulo do Livro";
      contentAreaHTML = `
        <div style="background:rgba(255,255,255,0.02);border:1px solid rgba(255,255,255,0.06);border-radius:16px;padding:20px;margin-bottom:14px;">
          <div style="font-size:13px;font-weight:800;color:#F4EDE0;margin-bottom:12px;display:flex;align-items:center;gap:8px;">
            <i class="ph ph-text-aa" style="color:${typeColor};"></i> ${editorLabel}
          </div>

          <!-- Toolbar -->
          <div style="display:flex;gap:3px;padding:6px 10px;background:rgba(255,255,255,0.02);border:1px solid rgba(255,255,255,0.06);border-radius:10px 10px 0 0;flex-wrap:wrap;">
            ${[
              { cmd: "bold", icon: "text-b" },
              { cmd: "italic", icon: "text-italic" },
              { cmd: "underline", icon: "text-underline" },
              { cmd: "insertUnorderedList", icon: "list-bullets" },
              { cmd: "formatBlock:blockquote", icon: "quotes" },
            ].map(function(b) {
              return '<button onclick="EpisodesManager.formatText(\'' + b.cmd + '\')" style="width:32px;height:32px;border-radius:6px;background:transparent;border:none;color:rgba(255,255,255,0.4);cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:14px;" onmouseover="this.style.background=\'rgba(255,255,255,0.06)\';this.style.color=\'#F4EDE0\'" onmouseout="this.style.background=\'transparent\';this.style.color=\'rgba(255,255,255,0.4)\'"><i class="ph ph-' + b.icon + '"></i></button>';
            }).join("")}
            <div style="flex:1;"></div>
            <span id="ep-word-count" style="font-size:10px;color:rgba(255,255,255,0.2);display:flex;align-items:center;padding:0 6px;">0 palavras</span>
          </div>

          <!-- Editor -->
          <div id="ep-text-editor" contenteditable="true" style="
            min-height:300px;max-height:500px;overflow-y:auto;padding:16px;
            background:rgba(255,255,255,0.02);border:1px solid rgba(255,255,255,0.06);
            border-top:none;border-radius:0 0 10px 10px;color:#F4EDE0;font-size:14px;
            line-height:1.8;outline:none;
          " oninput="EpisodesManager.updateWordCount()">${ep.content || '<span style=\"color:rgba(255,255,255,0.12);pointer-events:none;\">Escreva seu capítulo aqui...</span>'}</div>
        </div>
        ${isLightNovel ? `
        <div style="background:rgba(255,255,255,0.02);border:1px solid rgba(255,255,255,0.06);border-radius:16px;padding:20px;margin-bottom:14px;">
          <div style="font-size:13px;font-weight:800;color:#F4EDE0;margin-bottom:12px;display:flex;align-items:center;gap:8px;">
            <i class="ph ph-paint-brush" style="color:#F472B6;"></i> Ilustrações
          </div>
          <div id="ep-ilustrations" style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px;"></div>
          <button onclick="EpisodesManager.pickIllustrations()" style="padding:10px 20px;border-radius:10px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.1);color:#F4EDE0;font-size:12px;font-weight:700;cursor:pointer;">
            <i class="ph ph-plus"></i> Adicionar Ilustração
          </button>
        </div>
        ` : ""}
      `;
    }

        // ANIME
    if (isAnime) {
      var hasExistingUrl = ep.content_url && ep.content_url.length > 3;
      contentAreaHTML = `
        <div style="background:rgba(255,255,255,0.02);border:1px solid rgba(255,255,255,0.06);border-radius:16px;padding:20px;margin-bottom:14px;">
          <div style="font-size:13px;font-weight:800;color:#F4EDE0;margin-bottom:14px;display:flex;align-items:center;gap:8px;">
            <i class="ph ph-video-camera" style="color:#E879F9;"></i> Vídeo do Episódio *
          </div>

          <!-- Toggle: Upload ou URL -->
          <div style="display:flex;gap:6px;margin-bottom:16px;">
            <button onclick="EpisodesManager.setVideoSource('upload')" id="ep-vs-upload" style="flex:1;padding:10px;border-radius:10px;border:2px solid rgba(232,121,249,0.4);background:rgba(232,121,249,0.08);color:#E879F9;font-size:12px;font-weight:800;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px;transition:all 0.2s;">
              <i class="ph ph-upload-simple" style="font-size:16px;"></i> Do Dispositivo
            </button>
            <button onclick="EpisodesManager.setVideoSource('url')" id="ep-vs-url" style="flex:1;padding:10px;border-radius:10px;border:2px solid rgba(255,255,255,0.08);background:rgba(255,255,255,0.02);color:rgba(255,255,255,0.35);font-size:12px;font-weight:800;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px;transition:all 0.2s;">
              <i class="ph ph-link" style="font-size:16px;"></i> Por URL
            </button>
          </div>

          <!-- ═══ UPLOAD DO DISPOSITIVO ═══ -->
          <div id="ep-video-upload-section">
            <div id="ep-video-area" onclick="if(!event.target.closest('video'))EpisodesManager.pickEpisodeVideoFile()" style="
              width:100%;min-height:160px;border-radius:14px;border:2px dashed rgba(255,255,255,0.1);
              background:rgba(255,255,255,0.02);cursor:pointer;display:flex;align-items:center;
              justify-content:center;flex-direction:column;gap:8px;transition:all 0.3s;overflow:hidden;
            " onmouseover="this.style.borderColor='rgba(232,121,249,0.3)'" onmouseout="this.style.borderColor='rgba(255,255,255,0.1)'">

              <!-- Preview do vídeo selecionado -->
              <div id="ep-video-preview" style="display:none;width:100%;padding:8px;">
                <video id="ep-video-player" controls style="width:100%;max-height:250px;border-radius:10px;background:#000;"></video>
                <div style="display:flex;align-items:center;justify-content:space-between;margin-top:8px;padding:0 4px;">
                  <div style="font-size:11px;color:rgba(255,255,255,0.4);display:flex;align-items:center;gap:6px;">
                    <i class="ph ph-check-circle" style="color:#2ECC71;font-size:14px;"></i>
                    <span id="ep-video-filename">video.mp4</span>
                    <span id="ep-video-filesize" style="color:rgba(255,255,255,0.2);"></span>
                  </div>
                  <button onclick="event.stopPropagation();EpisodesManager.removeEpisodeVideo()" style="
                    padding:4px 12px;border-radius:8px;border:1px solid rgba(255,82,82,0.2);
                    background:rgba(255,82,82,0.08);color:#FF5252;font-size:11px;font-weight:700;
                    cursor:pointer;display:flex;align-items:center;gap:4px;
                  "><i class="ph ph-trash" style="font-size:12px;"></i> Remover</button>
                </div>
              </div>

              <!-- Estado vazio -->
              <div id="ep-video-empty" style="text-align:center;padding:20px;">
                <div style="width:56px;height:56px;border-radius:16px;background:rgba(232,121,249,0.1);display:flex;align-items:center;justify-content:center;margin:0 auto 12px;">
                  <i class="ph ph-video-camera" style="font-size:28px;color:#E879F9;"></i>
                </div>
                <div style="font-size:14px;font-weight:700;color:rgba(255,255,255,0.4);">Clique para escolher o vídeo</div>
                <div style="font-size:11px;color:rgba(255,255,255,0.15);margin-top:4px;">MP4, MOV, WebM — Máximo 100MB</div>
              </div>
            </div>
          </div>

          <!-- ═══ URL ═══ -->
          <div id="ep-video-url-section" style="display:none;">
            <input id="ef-content-url" value="${ep.content_url || ""}" placeholder="https://youtube.com/watch?v=... ou link direto .mp4" style="
              width:100%;height:48px;padding:0 14px;background:rgba(255,255,255,0.04);
              border:1.5px solid rgba(255,255,255,0.08);border-radius:12px;color:#F4EDE0;font-size:14px;outline:none;box-sizing:border-box;
            ">
            <div style="font-size:10px;color:rgba(255,255,255,0.15);margin-top:4px;">YouTube, Google Drive, link direto .mp4</div>
          </div>

          <!-- Duração -->
          <div style="margin-top:14px;">
            <div style="font-size:11px;font-weight:700;color:rgba(255,255,255,0.3);letter-spacing:1px;margin-bottom:6px;">DURAÇÃO (opcional)</div>
            <input id="ef-duration" value="${ep.duration || ""}" placeholder="Ex: 24min" style="
              width:100%;height:48px;padding:0 14px;background:rgba(255,255,255,0.04);
              border:1.5px solid rgba(255,255,255,0.08);border-radius:12px;color:#F4EDE0;font-size:14px;outline:none;box-sizing:border-box;
            ">
          </div>

          <!-- Thumbnail -->
          <div style="margin-top:14px;">
            <div style="font-size:11px;font-weight:700;color:rgba(255,255,255,0.3);letter-spacing:1px;margin-bottom:6px;">THUMBNAIL / CAPA DO EPISÓDIO</div>
            <div id="ep-thumb-area" onclick="EpisodesManager.pickEpThumbnail()" style="
              width:100%;height:180px;border-radius:14px;border:2px dashed rgba(255,255,255,0.1);
              background:rgba(255,255,255,0.02);cursor:pointer;display:flex;align-items:center;
              justify-content:center;flex-direction:column;gap:8px;transition:all 0.3s;overflow:hidden;position:relative;
            " onmouseover="this.style.borderColor='rgba(232,121,249,0.3)'" onmouseout="this.style.borderColor='rgba(255,255,255,0.1)'">
              <img id="ep-thumb-preview" src="${ep.thumbnail || ""}" alt="" style="width:100%;height:100%;object-fit:cover;display:${ep.thumbnail ? "block" : "none"};">
              <div id="ep-thumb-ph" style="text-align:center;display:${ep.thumbnail ? "none" : "block"};">
                <div style="width:48px;height:48px;border-radius:50%;background:rgba(232,121,249,0.1);display:flex;align-items:center;justify-content:center;margin:0 auto 8px;">
                  <i class="ph ph-image" style="font-size:24px;color:#E879F9;"></i>
                </div>
                <div style="font-size:13px;color:rgba(255,255,255,0.25);">Capa do episódio</div>
                <div style="font-size:10px;color:rgba(255,255,255,0.12);">Recomendado: 1280 x 720px</div>
              </div>
              <div id="ep-thumb-play" style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:56px;height:56px;border-radius:50%;background:rgba(0,0,0,0.6);display:${ep.thumbnail ? "flex" : "none"};align-items:center;justify-content:center;">
                <i class="ph ph-play" style="font-size:24px;color:#fff;"></i>
              </div>
            </div>
          </div>
        </div>
      `;
    }

    // ═══ CAPA + CONTRACAPA (todos, exceto anime que já tem thumbnail) ═══
    var coverSection = "";
    if (!isAnime) {
      coverSection = `
        <div style="background:rgba(255,255,255,0.02);border:1px solid rgba(255,255,255,0.06);border-radius:16px;padding:20px;margin-bottom:14px;">
          <div style="font-size:13px;font-weight:800;color:#F4EDE0;margin-bottom:4px;display:flex;align-items:center;gap:8px;">
            <i class="ph ph-book-bookmark" style="color:#FFB84D;"></i> Capa do Capítulo
            <span style="font-size:10px;color:rgba(255,255,255,0.15);font-weight:600;">Usada no Livro 3D</span>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:14px;">
            <div>
              <div style="font-size:10px;font-weight:700;color:rgba(255,255,255,0.25);margin-bottom:6px;">CAPA FRONTAL</div>
              <div onclick="EpisodesManager.pickEpCover()" style="width:100%;height:120px;border-radius:12px;border:2px dashed rgba(255,255,255,0.1);background:rgba(255,255,255,0.02);cursor:pointer;display:flex;align-items:center;justify-content:center;overflow:hidden;transition:border-color 0.2s;" onmouseover="this.style.borderColor='rgba(255,184,77,0.3)'" onmouseout="this.style.borderColor='rgba(255,255,255,0.1)'">
                <img id="ep-cover-preview" src="${ep.cover || ""}" style="width:100%;height:100%;object-fit:cover;display:${ep.cover ? "block" : "none"};">
                <div id="ep-cover-ph" style="text-align:center;display:${ep.cover ? "none" : "block"};"><i class="ph ph-image" style="font-size:22px;color:rgba(255,255,255,0.1);"></i></div>
              </div>
            </div>
            <div>
              <div style="font-size:10px;font-weight:700;color:rgba(255,255,255,0.25);margin-bottom:6px;">CONTRACAPA</div>
              <div onclick="EpisodesManager.pickEpBackCover()" style="width:100%;height:120px;border-radius:12px;border:2px dashed rgba(255,255,255,0.1);background:rgba(255,255,255,0.02);cursor:pointer;display:flex;align-items:center;justify-content:center;overflow:hidden;transition:border-color 0.2s;" onmouseover="this.style.borderColor='rgba(255,184,77,0.3)'" onmouseout="this.style.borderColor='rgba(255,255,255,0.1)'">
                <img id="ep-back-preview" src="${ep.back_cover || ""}" style="width:100%;height:100%;object-fit:cover;display:${ep.back_cover ? "block" : "none"};">
                <div id="ep-back-ph" style="text-align:center;display:${ep.back_cover ? "none" : "block"};"><i class="ph ph-image" style="font-size:22px;color:rgba(255,255,255,0.1);"></i></div>
              </div>
            </div>
          </div>
        </div>
      `;
    }

    // ═══ DURAÇÃO (não-anime que não tem duração no content area) ═══
    var durationField = "";
    if (!isAnime) {
      durationField = `
        <div style="margin-bottom:14px;">
          <div style="font-size:11px;font-weight:700;color:rgba(255,255,255,0.4);margin-bottom:6px;">PÁGINAS / DURAÇÃO</div>
          <input id="ef-duration" value="${ep.duration || ""}" placeholder="${isBook ? "Ex: 3500 palavras" : "Ex: 24 páginas"}" style="width:100%;height:44px;padding:0 14px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);border-radius:12px;color:#F4EDE0;font-size:14px;outline:none;">
        </div>
      `;
    }

    App.openModal((isEdit ? "Editar" : "Novo") + " " + typeLabel + (season ? " — " + season.name : ""), `
      <div style="max-height:70vh;overflow-y:auto;padding-right:4px;">

        <!-- Info tipo -->
        <div style="padding:10px 14px;border-radius:10px;background:${typeColor}10;border:1px solid ${typeColor}20;display:flex;align-items:center;gap:8px;margin-bottom:16px;">
          <i class="ph ph-${typeIcon}" style="font-size:16px;color:${typeColor};"></i>
          <span style="font-size:12px;font-weight:700;color:${typeColor};">${typeLabel}</span>
          <span style="font-size:10px;color:rgba(255,255,255,0.2);margin-left:auto;">${this.workData ? this.workData.title : ""}</span>
        </div>

        <!-- Número + Título -->
        <div style="display:grid;grid-template-columns:100px 1fr;gap:12px;margin-bottom:14px;">
          <div>
            <div style="font-size:11px;font-weight:700;color:rgba(255,255,255,0.4);margin-bottom:6px;">NÚMERO *</div>
            <input id="ef-number" type="number" value="${ep.episode_number || 1}" min="1" style="width:100%;height:44px;padding:0 12px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);border-radius:12px;color:#F4EDE0;font-size:15px;font-weight:800;outline:none;text-align:center;">
          </div>
          <div>
            <div style="font-size:11px;font-weight:700;color:rgba(255,255,255,0.4);margin-bottom:6px;">TÍTULO *</div>
            <input id="ef-title" value="${ep.title || ""}" placeholder="Nome do ${isAnime ? 'episódio' : 'capítulo'}" style="width:100%;height:44px;padding:0 14px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);border-radius:12px;color:#F4EDE0;font-size:14px;outline:none;">
          </div>
        </div>

        <!-- Descrição -->
        <div style="margin-bottom:14px;">
          <div style="font-size:11px;font-weight:700;color:rgba(255,255,255,0.4);margin-bottom:6px;">DESCRIÇÃO / NOTA DO AUTOR</div>
          <textarea id="ef-desc" rows="2" placeholder="Nota para os leitores..." style="width:100%;padding:12px 14px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);border-radius:12px;color:#F4EDE0;font-size:13px;outline:none;resize:vertical;">${ep.description || ""}</textarea>
        </div>

        ${durationField}

        <!-- ═══ CONTEÚDO (adaptado por tipo) ═══ -->
        ${contentAreaHTML}

        <!-- ═══ CAPA DO CAPÍTULO (Livro 3D) ═══ -->
        ${coverSection}

        <!-- ═══ STATUS ═══ -->
        <div style="margin-bottom:14px;">
          <div style="font-size:11px;font-weight:700;color:rgba(255,255,255,0.4);margin-bottom:8px;">STATUS</div>
          <div style="display:flex;gap:8px;">
            ${[
              { id: "published", label: "Publicar", color: "#2ECC71" },
              { id: "draft", label: "Rascunho", color: "#FFB84D" },
              { id: "scheduled", label: "Agendado", color: "#3B82F6" },
            ].map(function(s) {
              var active = (ep.status || "published") === s.id;
              return '<button onclick="EpisodesManager.setEpStatus(\'' + s.id + '\')" class="ep-status-btn" data-status="' + s.id + '" style="flex:1;padding:10px;border-radius:10px;border:1px solid ' + (active ? s.color + "40" : "rgba(255,255,255,0.08)") + ';background:' + (active ? s.color + "12" : "transparent") + ';color:' + (active ? s.color : "rgba(255,255,255,0.35)") + ';font-size:12px;font-weight:700;cursor:pointer;transition:all 0.2s;">' + s.label + '</button>';
            }).join("")}
          </div>
        </div>

        <!-- ═══ SHARE TO FEED ═══ -->
        <div style="padding:14px;border-radius:14px;background:rgba(255,255,255,0.02);border:1px solid rgba(255,255,255,0.06);margin-bottom:16px;">
          <label style="display:flex;align-items:center;gap:12px;cursor:pointer;">
            <input type="checkbox" id="ep-share-feed" checked style="display:none;">
            <div id="ep-share-toggle" onclick="document.getElementById('ep-share-feed').checked=!document.getElementById('ep-share-feed').checked;EpisodesManager.updateShareToggle();" style="width:48px;height:26px;border-radius:13px;background:#FF5C4D;position:relative;cursor:pointer;transition:all 0.3s;flex-shrink:0;">
              <div id="ep-share-knob" style="width:22px;height:22px;border-radius:50%;background:#fff;position:absolute;top:2px;right:2px;transition:all 0.3s;box-shadow:0 2px 6px rgba(0,0,0,0.2);"></div>
            </div>
            <div>
              <div style="font-size:13px;font-weight:700;color:#F4EDE0;">📢 Compartilhar no Feed</div>
              <div style="font-size:10px;color:rgba(255,255,255,0.25);margin-top:1px;">Publica automaticamente no feed e notifica seguidores</div>
            </div>
          </label>
        </div>

        <!-- ═══ BOTÃO ═══ -->
        <button id="ep-save-btn" onclick="EpisodesManager.saveEpisode()" style="
          width:100%;padding:16px;border:none;border-radius:14px;
          background:linear-gradient(135deg,${isAnime ? "#E879F9,#C026D3" : (isBook ? "#4ADE80,#22C55E" : "#FF5C4D,#E04030")});
          color:#fff;font-size:16px;font-weight:800;cursor:pointer;
          display:flex;align-items:center;justify-content:center;gap:8px;
        ">
          <i class="ph ph-check" style="font-size:20px;"></i>${isEdit ? "Salvar" : "Publicar"} ${isAnime ? "Episódio" : "Capítulo"}
        </button>
      </div>
    `);

    this._epContentType = ep.content_type || (isAnime ? "video" : (isBook ? "text" : "image"));
    this._epStatus = ep.status || "published";

    // Renderiza páginas existentes se tiver
    if ((isComic || isWebtoon) && this._episodePages.length > 0) {
      setTimeout(function() { self.renderEpisodePagesGrid(); }, 100);
    }
  },

  setEpContentType: function(type) {
    this._epContentType = type;
    document.querySelectorAll(".ep-type-btn").forEach(function(btn) {
      var isActive = btn.getAttribute("data-type") === type;
      btn.style.borderColor = isActive ? "rgba(59,130,246,0.3)" : "rgba(255,255,255,0.08)";
      btn.style.background = isActive ? "rgba(59,130,246,0.08)" : "transparent";
      btn.style.color = isActive ? "#3B82F6" : "rgba(255,255,255,0.35)";
    });
  },

  setEpStatus: function(status) {
    this._epStatus = status;
    var colors = { published: "#2ECC71", draft: "#FFB84D", scheduled: "#3B82F6" };

    document.querySelectorAll(".ep-status-btn").forEach(function(btn) {
      var btnStatus = btn.getAttribute("data-status");
      var isActive = btnStatus === status;
      var color = colors[btnStatus];

      btn.style.borderColor = isActive ? color + "40" : "rgba(255,255,255,0.08)";
      btn.style.background = isActive ? color + "12" : "transparent";
      btn.style.color = isActive ? color : "rgba(255,255,255,0.35)";
    });
  },

   saveEpisode: async function() {
    var self = this;
    var userId = Api.getUserId();
    if (!userId) return;

    var title = (document.getElementById("ef-title") || {}).value || "";
    if (!title.trim()) {
      App.toast("error", "Título obrigatório", "Dê um nome ao capítulo/episódio");
      return;
    }

    var number = parseInt((document.getElementById("ef-number") || {}).value) || 1;
    var duration = (document.getElementById("ef-duration") || {}).value || "";
    var desc = (document.getElementById("ef-desc") || {}).value || "";
    var contentUrl = (document.getElementById("ef-content-url") || {}).value || "";
    var status = this._epStatus || "published";
    var shareToFeed = (document.getElementById("ep-share-feed") || {}).checked;

    var workType = this.workData ? this.workData.content_type : "manga";
    var isComic = ["manga", "manhwa", "manhua", "hq", "webtoon"].indexOf(workType) >= 0;
    var isBook = ["livro", "novel", "lightnovel", "fanfic"].indexOf(workType) >= 0;
    var isAnime = workType === "anime";

    // Validações por tipo
    if ((isComic) && this._episodePages.length === 0) {
      App.toast("error", "Sem páginas", "Adicione pelo menos 1 página");
      return;
    }
    if (isBook) {
      var editor = document.getElementById("ep-text-editor");
      var textContent = editor ? (editor.innerText || "").trim() : "";
      if (textContent.length < 10) {
        App.toast("error", "Texto vazio", "Escreva o conteúdo do capítulo");
        return;
      }
    }
       if (isAnime) {
      var videoSource = this._epVideoSource || "upload";
      if (videoSource === "upload" && !this._epVideoFile && !this._editEpisodeId) {
        App.toast("error", "Sem vídeo", "Escolha um vídeo do dispositivo ou use uma URL");
        return;
      }
      if (videoSource === "url" && !contentUrl.trim()) {
        App.toast("error", "Sem vídeo", "Adicione a URL do vídeo");
        return;
      }
    }

    // Loading
    var btn = document.getElementById("ep-save-btn");
    if (btn) {
      btn.disabled = true;
      btn.innerHTML = '<i class="ph ph-spinner" style="font-size:20px;animation:spin 1s linear infinite;"></i> Publicando...';
    }

    try {
      var epId = this._editEpisodeId || this.uid();

      var episode = {
        id: epId,
        work_id: this.workId,
        season_id: this._episodeSeasonId,
        episode_number: number,
        title: title.trim(),
        description: desc.trim(),
        duration: duration.trim(),
        content_type: isAnime ? "video" : (isBook ? "text" : "image"),
        content_url: contentUrl.trim(),
        cover: this._episodeCover || "",
        back_cover: this._episodeBackCover || "",
        thumbnail: this._episodeThumbnail || "",
        status: status,
        views_count: 0,
        release_date: new Date().toISOString(),
        created_at: new Date().toISOString(),
      };

      // Dados específicos por tipo
      if (isComic) {
        episode.pages = this._episodePages;
        episode.page_count = this._episodePages.length;
      } else if (isBook) {
        var editor = document.getElementById("ep-text-editor");
        episode.content = editor ? editor.innerHTML : "";
        episode.pages = [];
        episode.page_count = 0;
      } else {
        episode.pages = [];
        episode.page_count = 0;
      }
      // ═══ UPLOAD DO VÍDEO (se for do dispositivo) ═══
      if (isAnime && this._epVideoSource === "upload" && this._epVideoFile) {
        if (btn) btn.innerHTML = '<i class="ph ph-spinner" style="font-size:20px;animation:spin 1s linear infinite;"></i> Enviando vídeo...';

        var ext = this._epVideoFile.name.split(".").pop() || "mp4";
        var fileName = "episodes/" + this.workId + "/" + epId + "-" + Date.now() + "." + ext;

        console.log("[EP] Upload vídeo:", fileName, this._epVideoFile.size, this._epVideoFile.type);

        var uploadResult = await _sb.storage.from("videos").upload(fileName, this._epVideoFile, {
          cacheControl: "3600",
          upsert: false,
          contentType: this._epVideoFile.type || "video/mp4"
        });

        if (uploadResult.error) {
          console.error("[EP] Erro upload vídeo:", uploadResult.error);
          App.toast("error", "Erro no upload", uploadResult.error.message);
          if (btn) { btn.disabled = false; btn.innerHTML = '<i class="ph ph-check" style="font-size:20px;"></i> Publicar Episódio'; }
          return;
        }

        var urlData = _sb.storage.from("videos").getPublicUrl(fileName);
        if (urlData && urlData.data && urlData.data.publicUrl) {
          contentUrl = urlData.data.publicUrl;
        } else if (urlData && urlData.publicUrl) {
          contentUrl = urlData.publicUrl;
        }

        console.log("[EP] Vídeo URL:", contentUrl);
        episode.content_url = contentUrl;

        // Reseta o arquivo
        this._epVideoFile = null;
      }

      // ═══ SALVA ═══
      var result;
      if (this._editEpisodeId) {
        result = await _sb.from("work_episodes").update(episode).eq("id", this._editEpisodeId);
      } else {
        result = await _sb.from("work_episodes").insert(episode);
      }

      if (result.error) {
        App.toast("error", "Erro", result.error.message);
        if (btn) { btn.disabled = false; btn.innerHTML = '<i class="ph ph-check" style="font-size:20px;"></i> Publicar'; }
        return;
      }

      // ═══ COMPARTILHA NO FEED ═══
      if (shareToFeed && status === "published") {
        try {
          var profile = await Api.getProfile(userId);
          var workTitle = this.workData ? this.workData.title : "Obra";
          var typeEmoji = isAnime ? "📺" : (isBook ? "📚" : "📖");
          var typeLabel = isAnime ? "episódio" : "capítulo";
          var postImage = this._episodeCover || this._episodeThumbnail || (this.workData ? this.workData.cover : "") || "";

          var postId = "post-" + Date.now() + "-" + Math.random().toString(36).substr(2, 6);
          await _sb.from("posts").insert({
            id: postId,
            user_id: userId,
            user_name: profile ? profile.name : "Usuário",
            user_avatar: profile ? profile.avatar : "",
            content: typeEmoji + " **Novo " + typeLabel + " disponível!**\n\n**" + workTitle + "** — " + (isAnime ? "Episódio " : "Capítulo ") + number + (title.trim() !== (isAnime ? "Episódio " : "Capítulo ") + number ? ": " + title.trim() : "") + "\n\n" + (this._episodePages.length > 0 ? this._episodePages.length + " páginas" : duration || "Novo conteúdo"),
            images: postImage ? [postImage] : [],
            video_url: isAnime ? contentUrl : "",
            likes: 0,
            comments: 0,
            created_at: new Date().toISOString(),
          });
        } catch(fe) { console.error("[EP] Erro feed:", fe); }
      }

      // ═══ NOTIFICA SEGUIDORES ═══
      if (typeof Notifications !== "undefined" && this.workData) {
        try {
          var followers = await _sb.from("user_follows").select("follower_id").eq("following_id", userId);
          var self2 = this;
          (followers.data || []).forEach(function(f) {
            if (f.follower_id === userId) return;
            Notifications.create({
              user_id: f.follower_id,
              from_user_id: userId,
              type: "chapter",
              title: "Novo " + (isAnime ? "episódio" : "capítulo"),
              message: "publicou " + (isAnime ? "o episódio " : "o capítulo ") + number + " de <strong>" + (self2.workData.title || "") + "</strong>",
              link: "#/work/" + self2.workId,
            });
          });
        } catch(ne) {}
      }

      App.closeModal();
      App.toast("success", (isAnime ? "Episódio" : "Capítulo") + " publicado! 🎉", title.trim());
      this.expandedSeason = this._episodeSeasonId;
      this.loadAllEpisodes();

      // Reset
      this._episodePages = [];
      this._episodeCover = "";
      this._episodeBackCover = "";
      this._episodeThumbnail = "";

    } catch (e) {
      console.error("[EP] Erro:", e);
      App.toast("error", "Erro", e.message);
      if (btn) { btn.disabled = false; btn.innerHTML = '<i class="ph ph-check" style="font-size:20px;"></i> Publicar'; }
    }
  },

    // ═══════════════════════════════════════
  //  PAGES UPLOAD (comics/webtoon)
  // ═══════════════════════════════════════

  _episodePages: [],
  _episodeCover: "",
  _episodeBackCover: "",
  _episodeThumbnail: "",

  pickEpisodePages: function() {
    var input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.multiple = true;
    input.onchange = function(e) {
      var files = Array.from(e.target.files);
      var loaded = 0;
      files.forEach(function(file) {
        var reader = new FileReader();
        reader.onload = function(ev) {
          EpisodesManager._episodePages.push(ev.target.result);
          loaded++;
          if (loaded === files.length) EpisodesManager.renderEpisodePagesGrid();
        };
        reader.readAsDataURL(file);
      });
    };
    input.click();
  },

  handlePagesDrop: function(e) {
    var files = Array.from(e.dataTransfer.files).filter(function(f) { return f.type.startsWith("image/"); });
    var loaded = 0;
    files.forEach(function(file) {
      var reader = new FileReader();
      reader.onload = function(ev) {
        EpisodesManager._episodePages.push(ev.target.result);
        loaded++;
        if (loaded === files.length) EpisodesManager.renderEpisodePagesGrid();
      };
      reader.readAsDataURL(file);
    });
  },

  renderEpisodePagesGrid: function() {
    var grid = document.getElementById("ep-pages-grid");
    var countEl = document.getElementById("ep-pages-count");
    var countNum = document.getElementById("ep-pages-num");
    if (!grid) return;

    if (this._episodePages.length === 0) {
      grid.innerHTML = "";
      if (countEl) countEl.style.display = "none";
      return;
    }

    if (countEl) countEl.style.display = "block";
    if (countNum) countNum.textContent = this._episodePages.length;

    grid.innerHTML = this._episodePages.map(function(url, i) {
      return `
        <div style="position:relative;border-radius:8px;overflow:hidden;border:1px solid rgba(255,255,255,0.08);aspect-ratio:2/3;background:rgba(255,255,255,0.02);">
          <img src="${url}" style="width:100%;height:100%;object-fit:cover;">
          <div style="position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:6px;background:rgba(0,0,0,0.7);display:flex;align-items:center;justify-content:center;font-size:9px;font-weight:800;color:#fff;">${i + 1}</div>
          <button onclick="EpisodesManager.removeEpisodePage(${i})" style="position:absolute;top:3px;right:3px;width:20px;height:20px;border-radius:6px;background:rgba(255,92,77,0.8);border:none;color:#fff;cursor:pointer;font-size:10px;display:flex;align-items:center;justify-content:center;"><i class="ph ph-x"></i></button>
          ${i > 0 ? '<button onclick="EpisodesManager.moveEpisodePage(' + i + ',' + (i - 1) + ')" style="position:absolute;bottom:3px;left:3px;width:20px;height:20px;border-radius:6px;background:rgba(0,0,0,0.6);border:none;color:#fff;cursor:pointer;font-size:9px;display:flex;align-items:center;justify-content:center;"><i class="ph ph-arrow-left"></i></button>' : ""}
          ${i < EpisodesManager._episodePages.length - 1 ? '<button onclick="EpisodesManager.moveEpisodePage(' + i + ',' + (i + 1) + ')" style="position:absolute;bottom:3px;right:3px;width:20px;height:20px;border-radius:6px;background:rgba(0,0,0,0.6);border:none;color:#fff;cursor:pointer;font-size:9px;display:flex;align-items:center;justify-content:center;"><i class="ph ph-arrow-right"></i></button>' : ""}
        </div>
      `;
    }).join("");
  },

  removeEpisodePage: function(i) {
    this._episodePages.splice(i, 1);
    this.renderEpisodePagesGrid();
  },

  moveEpisodePage: function(from, to) {
    if (to < 0 || to >= this._episodePages.length) return;
    var temp = this._episodePages[from];
    this._episodePages[from] = this._episodePages[to];
    this._episodePages[to] = temp;
    this.renderEpisodePagesGrid();
  },

  // ═══════════════════════════════════════
  //  TEXT EDITOR (books/novels)
  // ═══════════════════════════════════════

  formatText: function(cmd) {
    if (cmd.startsWith("formatBlock:")) {
      document.execCommand("formatBlock", false, cmd.split(":")[1]);
    } else {
      document.execCommand(cmd, false, null);
    }
  },

  updateWordCount: function() {
    var editor = document.getElementById("ep-text-editor");
    var el = document.getElementById("ep-word-count");
    if (!editor || !el) return;
    var words = (editor.innerText || "").trim().split(/\s+/).filter(function(w) { return w.length > 0; });
    el.textContent = words.length + " palavras";
  },

  pickIllustrations: function() {
    var input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.multiple = true;
    input.onchange = function(e) {
      var container = document.getElementById("ep-ilustrations");
      if (!container) return;
      Array.from(e.target.files).forEach(function(file) {
        var reader = new FileReader();
        reader.onload = function(ev) {
          var div = document.createElement("div");
          div.style.cssText = "width:80px;height:110px;border-radius:8px;overflow:hidden;border:1px solid rgba(255,255,255,0.1);position:relative;";
          div.innerHTML = '<img src="' + ev.target.result + '" style="width:100%;height:100%;object-fit:cover;"><button onclick="this.parentElement.remove()" style="position:absolute;top:3px;right:3px;width:20px;height:20px;border-radius:6px;background:rgba(255,92,77,0.8);border:none;color:#fff;cursor:pointer;font-size:9px;display:flex;align-items:center;justify-content:center;"><i class="ph ph-x"></i></button>';
          container.appendChild(div);
        };
        reader.readAsDataURL(file);
      });
    };
    input.click();
  },

  // ═══════════════════════════════════════
  //  COVER / THUMBNAIL PICKERS
  // ═══════════════════════════════════════

  pickEpCover: function() {
    var input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.onchange = function(e) {
      var reader = new FileReader();
      reader.onload = function(ev) {
        EpisodesManager._episodeCover = ev.target.result;
        var preview = document.getElementById("ep-cover-preview");
        var ph = document.getElementById("ep-cover-ph");
        if (preview) { preview.src = ev.target.result; preview.style.display = "block"; }
        if (ph) ph.style.display = "none";
      };
      reader.readAsDataURL(e.target.files[0]);
    };
    input.click();
  },

  pickEpBackCover: function() {
    var input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.onchange = function(e) {
      var reader = new FileReader();
      reader.onload = function(ev) {
        EpisodesManager._episodeBackCover = ev.target.result;
        var preview = document.getElementById("ep-back-preview");
        var ph = document.getElementById("ep-back-ph");
        if (preview) { preview.src = ev.target.result; preview.style.display = "block"; }
        if (ph) ph.style.display = "none";
      };
      reader.readAsDataURL(e.target.files[0]);
    };
    input.click();
  },

  pickEpThumbnail: function() {
    var input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.onchange = function(e) {
      var reader = new FileReader();
      reader.onload = function(ev) {
        EpisodesManager._episodeThumbnail = ev.target.result;
        var preview = document.getElementById("ep-thumb-preview");
        var ph = document.getElementById("ep-thumb-ph");
        var play = document.getElementById("ep-thumb-play");
        if (preview) { preview.src = ev.target.result; preview.style.display = "block"; }
        if (ph) ph.style.display = "none";
        if (play) play.style.display = "flex";
      };
      reader.readAsDataURL(e.target.files[0]);
    };
    input.click();
  },

  // ═══════════════════════════════════════
  //  SHARE TO FEED TOGGLE
  // ═══════════════════════════════════════

  updateShareToggle: function() {
    var checkbox = document.getElementById("ep-share-feed");
    var toggle = document.getElementById("ep-share-toggle");
    var knob = document.getElementById("ep-share-knob");
    if (!checkbox || !toggle || !knob) return;
    if (checkbox.checked) {
      toggle.style.background = "#FF5C4D";
      knob.style.right = "2px";
      knob.style.left = "auto";
    } else {
      toggle.style.background = "rgba(255,255,255,0.1)";
      knob.style.left = "2px";
      knob.style.right = "auto";
    }
  },

    // ═══════════════════════════════════════
  //  VIDEO SOURCE TOGGLE (upload vs URL)
  // ═══════════════════════════════════════

  _epVideoFile: null,
  _epVideoSource: "upload",

  setVideoSource: function(source) {
    this._epVideoSource = source;
    var uploadSection = document.getElementById("ep-video-upload-section");
    var urlSection = document.getElementById("ep-video-url-section");
    var uploadBtn = document.getElementById("ep-vs-upload");
    var urlBtn = document.getElementById("ep-vs-url");

    if (source === "upload") {
      if (uploadSection) uploadSection.style.display = "block";
      if (urlSection) urlSection.style.display = "none";
      if (uploadBtn) {
        uploadBtn.style.borderColor = "rgba(232,121,249,0.4)";
        uploadBtn.style.background = "rgba(232,121,249,0.08)";
        uploadBtn.style.color = "#E879F9";
      }
      if (urlBtn) {
        urlBtn.style.borderColor = "rgba(255,255,255,0.08)";
        urlBtn.style.background = "rgba(255,255,255,0.02)";
        urlBtn.style.color = "rgba(255,255,255,0.35)";
      }
    } else {
      if (uploadSection) uploadSection.style.display = "none";
      if (urlSection) urlSection.style.display = "block";
      if (urlBtn) {
        urlBtn.style.borderColor = "rgba(232,121,249,0.4)";
        urlBtn.style.background = "rgba(232,121,249,0.08)";
        urlBtn.style.color = "#E879F9";
      }
      if (uploadBtn) {
        uploadBtn.style.borderColor = "rgba(255,255,255,0.08)";
        uploadBtn.style.background = "rgba(255,255,255,0.02)";
        uploadBtn.style.color = "rgba(255,255,255,0.35)";
      }
    }
  },

  pickEpisodeVideoFile: function() {
    var input = document.createElement("input");
    input.type = "file";
    input.accept = "video/mp4,video/mov,video/webm,video/avi,video/*";
    input.style.display = "none";
    document.body.appendChild(input);

    input.onchange = function(e) {
      var file = e.target.files && e.target.files[0];
      if (!file) return;
      if (!file.type.startsWith("video/")) { App.toast("warning", "Formato inválido", "Escolha um arquivo de vídeo"); return; }
      if (file.size > 500 * 1024 * 1024) { App.toast("error", "Muito grande", "Máximo 500MB"); return; }

      EpisodesManager._epVideoFile = file;
      var url = URL.createObjectURL(file);
      var player = document.getElementById("ep-video-player");
      var preview = document.getElementById("ep-video-preview");
      var empty = document.getElementById("ep-video-empty");
      var nameEl = document.getElementById("ep-video-filename");
      var sizeEl = document.getElementById("ep-video-filesize");
      var area = document.getElementById("ep-video-area");

      if (player) player.src = url;
      if (preview) preview.style.display = "block";
      if (empty) empty.style.display = "none";
      if (nameEl) nameEl.textContent = file.name;
      if (sizeEl) sizeEl.textContent = "(" + (file.size / (1024 * 1024)).toFixed(1) + " MB)";
      if (area) { area.style.borderColor = "rgba(46,204,113,0.3)"; area.style.borderStyle = "solid"; }

      document.body.removeChild(input);
    };
    input.click();
  },

  removeEpisodeVideo: function() {
    this._epVideoFile = null;
    var player = document.getElementById("ep-video-player");
    var preview = document.getElementById("ep-video-preview");
    var empty = document.getElementById("ep-video-empty");
    var area = document.getElementById("ep-video-area");
    if (player) { player.pause(); player.src = ""; }
    if (preview) preview.style.display = "none";
    if (empty) empty.style.display = "block";
    if (area) { area.style.borderColor = "rgba(255,255,255,0.1)"; area.style.borderStyle = "dashed"; }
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

