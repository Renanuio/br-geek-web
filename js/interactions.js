// ═══════════════════════════════════════════
//  BR-GEEK — INTERACTIONS (favoritos, bookmarks, histórico)
// ═══════════════════════════════════════════

const Interactions = {

  uid: function() {
    return "id-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8);
  },

  // ═══════════════════════════════════════
  //  FAVORITAR OBRA
  // ═══════════════════════════════════════

  async toggleFavoriteWork(workId) {
    var userId = Api.getUserId();
    if (!userId) { App.toast("warning", "Faça login", ""); return false; }

    try {
      var existing = await _sb.from("work_favorites").select("id").eq("user_id", userId).eq("work_id", workId).maybeSingle();

      if (existing.data) {
        // Remove favorito
        await _sb.from("work_favorites").delete().eq("user_id", userId).eq("work_id", workId);
        console.log("[INT] Desfavoritou obra:", workId);
        return false;
      } else {
        // Adiciona favorito
        await _sb.from("work_favorites").insert({
          id: this.uid(),
          user_id: userId,
          work_id: workId,
          created_at: new Date().toISOString(),
        });
        XPSystem.giveXP(userId, "favorite_work", workId);
        console.log("[INT] Favoritou obra:", workId);
        return true;
      }
    } catch (e) {
      console.error("[INT] Erro favoritar:", e);
      return false;
    }
  },

  async isFavoriteWork(workId) {
    var userId = Api.getUserId();
    if (!userId) return false;
    try {
      var r = await _sb.from("work_favorites").select("id").eq("user_id", userId).eq("work_id", workId).maybeSingle();
      return !!r.data;
    } catch (e) { return false; }
  },

  // ═══════════════════════════════════════
  //  SALVAR OBRA (BIBLIOTECA)
  // ═══════════════════════════════════════

  async toggleBookmarkWork(workId) {
    var userId = Api.getUserId();
    if (!userId) { App.toast("warning", "Faça login", ""); return false; }

    try {
      var existing = await _sb.from("work_bookmarks").select("id").eq("user_id", userId).eq("work_id", workId).maybeSingle();

      if (existing.data) {
        await _sb.from("work_bookmarks").delete().eq("user_id", userId).eq("work_id", workId);
        return false;
      } else {
        await _sb.from("work_bookmarks").insert({
          id: this.uid(),
          user_id: userId,
          work_id: workId,
          created_at: new Date().toISOString(),
        });
        XPSystem.giveXP(userId, "bookmark_work", workId);
        return true;
      }
    } catch (e) {
      console.error("[INT] Erro bookmark:", e);
      return false;
    }
  },

  async isBookmarkedWork(workId) {
    var userId = Api.getUserId();
    if (!userId) return false;
    try {
      var r = await _sb.from("work_bookmarks").select("id").eq("user_id", userId).eq("work_id", workId).maybeSingle();
      return !!r.data;
    } catch (e) { return false; }
  },

  // ═══════════════════════════════════════
  //  FAVORITAR CAPÍTULO
  // ═══════════════════════════════════════

  async toggleFavoriteChapter(chapterId, workId) {
    var userId = Api.getUserId();
    if (!userId) { App.toast("warning", "Faça login", ""); return false; }

    try {
      var existing = await _sb.from("chapter_favorites").select("id").eq("user_id", userId).eq("chapter_id", chapterId).maybeSingle();

      if (existing.data) {
        await _sb.from("chapter_favorites").delete().eq("user_id", userId).eq("chapter_id", chapterId);
        return false;
      } else {
        await _sb.from("chapter_favorites").insert({
          id: this.uid(),
          user_id: userId,
          chapter_id: chapterId,
          work_id: workId || null,
          created_at: new Date().toISOString(),
        });
        return true;
      }
    } catch (e) {
      console.error("[INT] Erro favoritar capítulo:", e);
      return false;
    }
  },

  async isFavoriteChapter(chapterId) {
    var userId = Api.getUserId();
    if (!userId) return false;
    try {
      var r = await _sb.from("chapter_favorites").select("id").eq("user_id", userId).eq("chapter_id", chapterId).maybeSingle();
      return !!r.data;
    } catch (e) { return false; }
  },

  // ═══════════════════════════════════════
  //  FAVORITAR EPISÓDIO
  // ═══════════════════════════════════════

  async toggleFavoriteEpisode(episodeId, workId) {
    var userId = Api.getUserId();
    if (!userId) { App.toast("warning", "Faça login", ""); return false; }

    try {
      var existing = await _sb.from("episode_favorites").select("id").eq("user_id", userId).eq("episode_id", episodeId).maybeSingle();

      if (existing.data) {
        await _sb.from("episode_favorites").delete().eq("user_id", userId).eq("episode_id", episodeId);
        return false;
      } else {
        await _sb.from("episode_favorites").insert({
          id: this.uid(),
          user_id: userId,
          episode_id: episodeId,
          work_id: workId || null,
          created_at: new Date().toISOString(),
        });
        return true;
      }
    } catch (e) {
      console.error("[INT] Erro favoritar episódio:", e);
      return false;
    }
  },

  async isFavoriteEpisode(episodeId) {
    var userId = Api.getUserId();
    if (!userId) return false;
    try {
      var r = await _sb.from("episode_favorites").select("id").eq("user_id", userId).eq("episode_id", episodeId).maybeSingle();
      return !!r.data;
    } catch (e) { return false; }
  },

  // ═══════════════════════════════════════
  //  HISTÓRICO DE LEITURA/ASSISTIR
  // ═══════════════════════════════════════

  async markAsReading(workId, contentType) {
    var userId = Api.getUserId();
    if (!userId) return;

    try {
      var existing = await _sb.from("user_reading_history").select("id, status").eq("user_id", userId).eq("work_id", workId).maybeSingle();

      if (existing.data) {
        if (existing.data.status !== "reading") {
          await _sb.from("user_reading_history").update({ status: "reading", updated_at: new Date().toISOString() }).eq("id", existing.data.id);
        }
      } else {
        await _sb.from("user_reading_history").insert({
          id: this.uid(),
          user_id: userId,
          work_id: workId,
          content_type: contentType || "manga",
          status: "reading",
          progress: 0,
          completed: false,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        });
      }
    } catch (e) { console.error("[INT] Erro markAsReading:", e); }
  },

  async markChapterRead(workId, chapterId, contentType) {
    var userId = Api.getUserId();
    if (!userId) return;

    try {
      var existing = await _sb.from("user_reading_history").select("id, status").eq("user_id", userId).eq("work_id", workId).maybeSingle();

      if (existing.data) {
        await _sb.from("user_reading_history").update({
          chapter_id: chapterId,
          status: "reading",
          updated_at: new Date().toISOString(),
        }).eq("id", existing.data.id);
      } else {
        await _sb.from("user_reading_history").insert({
          id: this.uid(),
          user_id: userId,
          work_id: workId,
          chapter_id: chapterId,
          content_type: contentType || "manga",
          status: "reading",
          progress: 0,
          completed: false,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        });
      }

      XPSystem.giveXP(userId, "read_chapter", chapterId);
    } catch (e) { console.error("[INT] Erro markChapterRead:", e); }
  },

  async markEpisodeWatched(workId, episodeId, contentType) {
    var userId = Api.getUserId();
    if (!userId) return;

    try {
      var existing = await _sb.from("user_reading_history").select("id, status").eq("user_id", userId).eq("work_id", workId).maybeSingle();

      if (existing.data) {
        await _sb.from("user_reading_history").update({
          episode_id: episodeId,
          status: "watching",
          updated_at: new Date().toISOString(),
        }).eq("id", existing.data.id);
      } else {
        await _sb.from("user_reading_history").insert({
          id: this.uid(),
          user_id: userId,
          work_id: workId,
          episode_id: episodeId,
          content_type: contentType || "anime",
          status: "watching",
          progress: 0,
          completed: false,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        });
      }

      XPSystem.giveXP(userId, "watch_episode", episodeId);
    } catch (e) { console.error("[INT] Erro markEpisodeWatched:", e); }
  },

  async markAsCompleted(workId) {
    var userId = Api.getUserId();
    if (!userId) return;

    try {
      var existing = await _sb.from("user_reading_history").select("id, completed").eq("user_id", userId).eq("work_id", workId).maybeSingle();

      if (existing.data) {
        if (existing.data.completed) return; // já completou
        await _sb.from("user_reading_history").update({
          status: "completed",
          completed: true,
          progress: 100,
          updated_at: new Date().toISOString(),
        }).eq("id", existing.data.id);
      } else {
        await _sb.from("user_reading_history").insert({
          id: this.uid(),
          user_id: userId,
          work_id: workId,
          status: "completed",
          progress: 100,
          completed: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        });
      }

      XPSystem.giveXP(userId, "complete_work", workId);
      App.toast("success", "Obra completada! 🎉", "+20 XP");
    } catch (e) { console.error("[INT] Erro markAsCompleted:", e); }
  },

  // ═══ STATS DO USUÁRIO ═══

  async getUserReadingStats(userId) {
    if (!userId) return null;
    try {
      var r = await _sb.from("user_reading_history").select("status, completed, content_type").eq("user_id", userId);
      var data = r.data || [];

      var stats = {
        total: data.length,
        completed: data.filter(function(d) { return d.completed; }).length,
        reading: data.filter(function(d) { return d.status === "reading"; }).length,
        watching: data.filter(function(d) { return d.status === "watching"; }).length,
        manga: data.filter(function(d) { return d.content_type === "manga"; }).length,
        anime: data.filter(function(d) { return d.content_type === "anime"; }).length,
        manhwa: data.filter(function(d) { return d.content_type === "manhwa"; }).length,
        book: data.filter(function(d) { return d.content_type === "livro" || d.content_type === "novel" || d.content_type === "book"; }).length,
      };
      return stats;
    } catch (e) { return null; }
  },
};

console.log("[INT] Sistema de Interações carregado!");