// ═══════════════════════════════════════════
//  BR-GEEK — FAVORITES PAGE
// ═══════════════════════════════════════════

const FavoritesPage = {
  favorites: [],
  workDetails: [],
  filter: "all",

  render() {
    return `
      <div style="max-width: 800px; margin: 0 auto;">

        <!-- HEADER -->
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 24px;">
          <div style="display: flex; align-items: center; gap: 12px;">
            <div style="width: 4px; height: 28px; border-radius: 2px; background: #FF5C4D;"></div>
            <div style="font-size: 24px; font-weight: 900; color: #F4EDE0;">Meus Favoritos</div>
          </div>
          <div id="fav-count" style="font-size: 13px; color: rgba(244,237,224,0.25); font-weight: 700;"></div>
        </div>

        <!-- FILTROS -->
        <div style="display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 24px;">
          ${[
            { id: "all", label: "Tudo", icon: "heart" },
            { id: "manga", label: "Mangás", icon: "book-open" },
            { id: "anime", label: "Animes", icon: "television" },
            { id: "manhwa", label: "Manhwas", icon: "scroll" },
            { id: "livro", label: "Livros", icon: "book" },
            { id: "hq", label: "HQs", icon: "mask-happy" },
          ].map(function(f) {
            var isActive = f.id === "all";
            return '<button onclick="FavoritesPage.setFilter(\'' + f.id + '\')" class="fav-flt" data-filter="' + f.id + '" style="padding: 8px 16px; border-radius: 10px; border: 1px solid ' + (isActive ? 'rgba(255,92,77,0.3)' : 'rgba(244,237,224,0.06)') + '; background: ' + (isActive ? 'rgba(255,92,77,0.08)' : 'transparent') + '; color: ' + (isActive ? '#FF5C4D' : 'rgba(244,237,224,0.3)') + '; font-size: 12px; font-weight: 700; cursor: pointer; display: flex; align-items: center; gap: 6px; transition: all 0.2s;"><i class="ph ph-' + f.icon + '"></i> ' + f.label + '</button>';
          }).join("")}
        </div>

        <!-- GRID -->
        <div id="fav-grid" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(155px, 1fr)); gap: 14px;"></div>

        <div style="height: 40px;"></div>
      </div>
    `;
  },

  async init() {
    await this.loadFavorites();
  },

  async loadFavorites() {
    var userId = localStorage.getItem("brgeek_user_id");
    if (!userId) return;

    var grid = document.getElementById("fav-grid");
    if (!grid) return;
    grid.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:40px;"><div style="width:24px;height:24px;border:2.5px solid rgba(244,237,224,0.1);border-top-color:#FF5C4D;border-radius:50%;margin:0 auto 12px;animation:spin 0.8s linear infinite;"></div></div>';

    try {
      // Busca favoritos
      var favResult = await _sb.from("work_favorites").select("*").eq("user_id", userId).order("created_at", { ascending: false });
      this.favorites = favResult.data || [];

      if (this.favorites.length === 0) {
        this.renderEmpty();
        return;
      }

      // Busca detalhes das obras
      var workIds = this.favorites.map(function(f) { return f.work_id; });
      var worksResult = await _sb.from("works").select("*").in("id", workIds);
      var worksMap = {};
      (worksResult.data || []).forEach(function(w) { worksMap[w.id] = w; });

      this.workDetails = this.favorites.map(function(f) {
        return { fav: f, work: worksMap[f.work_id] || null };
      }).filter(function(item) { return item.work !== null; });

      this.renderGrid();
    } catch (e) {
      console.error("[FAV] Erro:", e);
      this.renderEmpty();
    }
  },

  renderGrid() {
    var grid = document.getElementById("fav-grid");
    var countEl = document.getElementById("fav-count");
    if (!grid) return;

    var filtered = this.workDetails;
    if (this.filter !== "all") {
      filtered = this.workDetails.filter(function(item) {
        var ct = (item.work.content_type || "").toLowerCase();
        if (this.filter === "livro") return ct === "livro" || ct === "novel" || ct === "book";
        return ct === this.filter;
      }.bind(this));
    }

    if (countEl) countEl.textContent = filtered.length + " obra" + (filtered.length !== 1 ? "s" : "");

    if (filtered.length === 0) {
      if (this.filter === "all") { this.renderEmpty(); return; }
      grid.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:40px;"><div style="font-size:14px;font-weight:700;color:rgba(244,237,224,0.2);">Nada nessa categoria</div></div>';
      return;
    }

    var typeColors = { manga: "#FF5C4D", manhwa: "#FF8FAB", manhua: "#FFB84D", hq: "#38BDF8", webtoon: "#A78BFA", livro: "#4ADE80", book: "#4ADE80", novel: "#FBBF24", lightnovel: "#F472B6", fanfic: "#69DB7C", anime: "#E879F9" };

    grid.innerHTML = filtered.map(function(item, i) {
      var w = item.work;
      var ct = (w.content_type || "manga").toLowerCase();
      var color = typeColors[ct] || "#FF5C4D";
      var favId = item.fav.id;

      return '<div style="border-radius:14px;overflow:hidden;background:rgba(244,237,224,0.02);border:1px solid rgba(244,237,224,0.05);transition:all 0.25s;cursor:pointer;animation:fadeUp 0.4s ease ' + (i * 0.04) + 's both;" onmouseover="this.style.borderColor=\'' + color + '30\';this.style.transform=\'translateY(-3px)\'" onmouseout="this.style.borderColor=\'rgba(244,237,224,0.05)\';this.style.transform=\'translateY(0)\'">' +
        '<a href="#/work/' + w.id + '" style="text-decoration:none;display:block;">' +
          '<div style="width:100%;height:200px;overflow:hidden;position:relative;">' +
            '<img src="' + (w.cover || 'https://api.dicebear.com/9.x/shapes/svg?seed=' + w.id) + '" style="width:100%;height:100%;object-fit:cover;transition:transform 0.3s;" loading="lazy" onmouseover="this.style.transform=\'scale(1.05)\'" onmouseout="this.style.transform=\'scale(1)\'">' +
            '<div style="position:absolute;bottom:0;left:0;right:0;height:60%;background:linear-gradient(to top, rgba(10,10,20,0.95), transparent);"></div>' +
            '<div style="position:absolute;bottom:8px;left:8px;padding:2px 8px;border-radius:5px;background:' + color + '20;color:' + color + ';font-size:9px;font-weight:800;text-transform:uppercase;letter-spacing:0.5px;">' + ct + '</div>' +
          '</div>' +
          '<div style="padding:10px 12px;">' +
            '<div style="font-size:13px;font-weight:800;color:#F4EDE0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + (w.title || "Sem título") + '</div>' +
            '<div style="font-size:10px;color:rgba(244,237,224,0.2);margin-top:2px;">' + (w.author_name || w.author || "") + '</div>' +
            '<div style="display:flex;align-items:center;gap:8px;margin-top:6px;">' +
              '<span style="font-size:10px;color:rgba(244,237,224,0.15);"><i class="ph ph-eye" style="margin-right:2px;"></i>' + (w.views_count || 0) + '</span>' +
              '<span style="font-size:10px;color:rgba(244,237,224,0.15);"><i class="ph ph-star" style="margin-right:2px;"></i>' + (w.rating || "—") + '</span>' +
            '</div>' +
          '</div>' +
        '</a>' +
        '<div style="padding:0 12px 10px;">' +
          '<button onclick="event.stopPropagation();FavoritesPage.removeFavorite(\'' + favId + '\',\'' + w.id + '\')" style="width:100%;padding:6px;border-radius:8px;border:1px solid rgba(255,82,82,0.15);background:transparent;color:rgba(255,82,82,0.5);font-size:10px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:4px;transition:all 0.2s;" onmouseover="this.style.background=\'rgba(255,82,82,0.08)\';this.style.color=\'#FF5252\'" onmouseout="this.style.background=\'transparent\';this.style.color=\'rgba(255,82,82,0.5)\'"><i class="ph ph-heart-break"></i> Remover</button>' +
        '</div>' +
      '</div>';
    }).join("");
  },

  renderEmpty() {
    var grid = document.getElementById("fav-grid");
    var countEl = document.getElementById("fav-count");
    if (!grid) return;
    if (countEl) countEl.textContent = "";
    grid.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:60px 20px;">' +
      '<div style="width:70px;height:70px;border-radius:20px;background:rgba(255,92,77,0.06);display:flex;align-items:center;justify-content:center;margin:0 auto 16px;"><i class="ph ph-heart" style="font-size:36px;color:rgba(255,92,77,0.15);"></i></div>' +
      '<div style="font-size:18px;font-weight:800;color:rgba(244,237,224,0.25);margin-bottom:6px;">Nenhum favorito</div>' +
      '<div style="font-size:13px;color:rgba(244,237,224,0.12);margin-bottom:20px;">Explore obras e toque no coração pra salvar aqui</div>' +
      '<a href="#/search" style="display:inline-flex;align-items:center;gap:8px;padding:12px 24px;border-radius:12px;background:#FF5C4D;color:#fff;font-size:14px;font-weight:800;text-decoration:none;box-shadow:0 4px 20px rgba(255,92,77,0.25);"><i class="ph ph-compass" style="font-size:18px;"></i> Explorar obras</a></div>';
  },

  setFilter(filter) {
    this.filter = filter;
    document.querySelectorAll(".fav-flt").forEach(function(btn) {
      var isActive = btn.dataset.filter === filter;
      btn.style.borderColor = isActive ? "rgba(255,92,77,0.3)" : "rgba(244,237,224,0.06)";
      btn.style.background = isActive ? "rgba(255,92,77,0.08)" : "transparent";
      btn.style.color = isActive ? "#FF5C4D" : "rgba(244,237,224,0.3)";
    });
    this.renderGrid();
  },

  async removeFavorite(favId, workId) {
    var userId = localStorage.getItem("brgeek_user_id");
    if (!userId) return;

    try {
      var result = await _sb.from("work_favorites").delete().eq("user_id", userId).eq("work_id", workId);
      if (result.error) { App.toast("error", "Erro", result.error.message); return; }

      this.favorites = this.favorites.filter(function(f) { return f.work_id !== workId; });
      this.workDetails = this.workDetails.filter(function(item) { return item.work.id !== workId; });

      App.toast("info", "Removido", "Tirado dos favoritos");
      this.renderGrid();
    } catch (e) {
      console.error("[FAV] Erro remover:", e);
    }
  },
};

console.log("[FAV] Página de Favoritos carregada!");