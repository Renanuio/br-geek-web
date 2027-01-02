// ═══════════════════════════════════════════
//  BR-GEEK — XP SYSTEM (centralizado)
// ═══════════════════════════════════════════

const XPSystem = {

  // ═══ CONFIGURAÇÃO DE XP POR AÇÃO ═══
  rewards: {
    // Posts
    create_post:        { xp: 5,   reason: "Criou um post" },
    receive_like:       { xp: 2,   reason: "Recebeu uma curtida" },
    receive_comment:    { xp: 3,   reason: "Recebeu um comentário" },
    give_like:          { xp: 1,   reason: "Curtiu um post" },
    give_comment:       { xp: 1,   reason: "Comentou em um post" },

    // Obras
    create_work:        { xp: 15,  reason: "Criou uma obra" },
    create_chapter:     { xp: 10,  reason: "Publicou um capítulo" },
    create_episode:     { xp: 10,  reason: "Publicou um episódio" },

    // Engajamento
    favorite_work:      { xp: 1,   reason: "Favoritou uma obra" },
    bookmark_work:      { xp: 1,   reason: "Salvou uma obra" },
    read_chapter:       { xp: 2,   reason: "Leu um capítulo" },
    watch_episode:      { xp: 2,   reason: "Assistiu um episódio" },
    complete_work:      { xp: 20,  reason: "Completou uma obra" },
    follow_user:        { xp: 1,   reason: "Seguiu alguém" },
    get_follower:       { xp: 3,   reason: "Ganhou um seguidor" },

    // Diário
    daily_login:        { xp: 5,   reason: "Login diário" },
    daily_challenge:    { xp: 15,  reason: "Completou desafio diário" },

    // Social
    join_community:     { xp: 5,   reason: "Entrou em uma comunidade" },
    community_post:     { xp: 3,   reason: "Postou em uma comunidade" },
  },

  // ═══ CURVA DE NÍVEL ═══
  // XP necessário pra cada nível (crescente)
  xpForLevel: function(level) {
    // Nível 1 = 0, Nível 2 = 50, Nível 3 = 150, etc
    return Math.floor(50 * Math.pow(level - 1, 1.5));
  },

  // Calcula nível baseado no XP total
   levelFromXP: function(xp) {
    // Admin sempre nível 1000
    var userId = localStorage.getItem("brgeek_user_id");
    var user = JSON.parse(localStorage.getItem("brgeek_user") || "{}");
    if (user.is_admin || localStorage.getItem("brgeek_is_admin") === "true") return 1000;

    var level = 1;
    var thresholds = [
      0, 50, 120, 210, 320, 450, 600, 780, 980, 1200,
      1500, 1850, 2250, 2700, 3200, 3750, 4350, 5000, 5700, 6500,
      7500, 8600, 9900, 11300, 12900, 14700, 16700, 18900, 21300, 24000,
      27000, 30500, 34500, 39000, 44000, 50000, 57000, 65000, 74000, 85000,
    ];
    for (var i = 0; i < thresholds.length; i++) {
      if (xp >= thresholds[i]) level = i + 1;
      else break;
    }
    // Nunca passa de 999
    if (level > 999) level = 999;
    return level;
  },

  xpToNextLevel: function(xp) {
    var user = JSON.parse(localStorage.getItem("brgeek_user") || "{}");
    if (user.is_admin || localStorage.getItem("brgeek_is_admin") === "true") {
      return { current: 1000000, needed: 1000000, level: 1000, nextLevel: 1000, percent: 100 };
    }

    var level = this.levelFromXP(xp);
    var thresholds = [
      0, 50, 120, 210, 320, 450, 600, 780, 980, 1200,
      1500, 1850, 2250, 2700, 3200, 3750, 4350, 5000, 5700, 6500,
      7500, 8600, 9900, 11300, 12900, 14700, 16700, 18900, 21300, 24000,
      27000, 30500, 34500, 39000, 44000, 50000, 57000, 65000, 74000, 85000,
    ];

    var currentThreshold = thresholds[level - 1] || 0;
    var nextThreshold = thresholds[level] || thresholds[thresholds.length - 1] + 10000;

    var current = xp - currentThreshold;
    var needed = nextThreshold - currentThreshold;
    var percent = Math.min(100, Math.round((current / needed) * 100));

    return { current: current, needed: needed, level: level, nextLevel: level + 1, percent: 100 >= level * 100 ? 100 : percent };
  },
  // XP que falta pro próximo nível
  xpToNextLevel: function(totalXP) {
    var currentLevel = this.levelFromXP(totalXP);
    var nextLevelXP = this.xpForLevel(currentLevel + 1);
    var currentLevelXP = this.xpForLevel(currentLevel);
    var progress = totalXP - currentLevelXP;
    var needed = nextLevelXP - currentLevelXP;
    return { current: progress, needed: needed, level: currentLevel, nextLevel: currentLevel + 1, percent: Math.min(100, Math.round((progress / needed) * 100)) };
  },

  // ═══════════════════════════════════════
  //  DÁ XP PRO USUÁRIO
  // ═══════════════════════════════════════

  giveXP: async function(userId, action, referenceId) {

     var user = JSON.parse(localStorage.getItem("brgeek_user") || "{}");
    if (user.is_admin || localStorage.getItem("brgeek_is_admin") === "true") {
      console.log("[XP] Admin — XP ignorado (sempre nível 1000)");
      return { xp: 0, total: 1000000, level: 1000, leveledUp: false };
    }
    if (!userId || typeof _sb === "undefined") return;

    var reward = this.rewards[action];
    if (!reward) {
      console.warn("[XP] Ação desconhecida:", action);
      return;
    }

    try {
      // Busca XP atual
      var profile = await _sb.from("profiles").select("xp, total_xp, level").eq("id", userId).maybeSingle();
      if (!profile.data) return;

      var currentXP = profile.data.xp || 0;
      var currentTotalXP = profile.data.total_xp || 0;
      var currentLevel = profile.data.level || 1;

      var newXP = currentXP + reward.xp;
      var newTotalXP = currentTotalXP + reward.xp;
      var newLevel = this.levelFromXP(newTotalXP);
      var leveledUp = newLevel > currentLevel;

      // Atualiza no banco
      await _sb.from("profiles").update({
        xp: newXP,
        total_xp: newTotalXP,
        level: newLevel,
      }).eq("id", userId);

      // Registra no log
      await _sb.from("xp_log").insert({
        id: "xp-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6),
        user_id: userId,
        amount: reward.xp,
        reason: reward.reason,
        reference_id: referenceId || null,
        created_at: new Date().toISOString(),
      });

      // Notifica level up
      if (leveledUp) {
        console.log("[XP] 🎉 LEVEL UP! " + currentLevel + " → " + newLevel);
        if (typeof Notifications !== "undefined") {
          Notifications.notifyLevelUp(userId, newLevel);
        }
        // Toast se for o usuário atual
        var currentUserId = localStorage.getItem("brgeek_user_id");
        if (userId === currentUserId && typeof App !== "undefined") {
          App.toast("success", "Subiu de nível! 🎉", "Nível " + newLevel + " — " + this.getLevelTitle(newLevel));
        }
      }

      // Atualiza perfil local
      if (userId === localStorage.getItem("brgeek_user_id")) {
        localStorage.setItem("brgeek_user_xp", newXP);
        localStorage.setItem("brgeek_user_level", newLevel);
      }
      // Atualiza perfil local
      if (userId === localStorage.getItem("brgeek_user_id")) {
        localStorage.setItem("brgeek_user_xp", newXP);
        localStorage.setItem("brgeek_user_level", newLevel);
      }

      // ═══ ATUALIZA UI ═══
      this.refreshXPBar(newTotalXP, newLevel);

      console.log("[XP] +" + reward.xp + " XP → " + userId + " (" + reward.reason + ") | Total: " + newTotalXP + " | Nível: " + newLevel);
      return { xp: reward.xp, total: newTotalXP, level: newLevel, leveledUp: leveledUp };

    } catch (e) {
      console.error("[XP] Erro:", e);
    }
  },

    // ═══ ATUALIZA BARRA DE XP NA TELA ═══
  refreshXPBar: function(totalXP, level) {
    // Atualiza qualquer elemento com barra de XP
    var xpBars = document.querySelectorAll("[data-xp-bar]");
    xpBars.forEach(function(el) {
      el.innerHTML = XPSystem.renderXPBar(totalXP, true);
    });

    // Atualiza contadores
    var xpCounters = document.querySelectorAll("[data-xp-total]");
    xpCounters.forEach(function(el) {
      el.textContent = totalXP + " XP";
    });

    var levelBadges = document.querySelectorAll("[data-level-badge]");
    levelBadges.forEach(function(el) {
      el.innerHTML = XPSystem.renderLevelBadge(level, "md");
    });

    // Atualiza no perfil se tiver aberto
    if (typeof ProfilePage !== "undefined" && ProfilePage.profile) {
      ProfilePage.profile.xp = totalXP;
      ProfilePage.profile.total_xp = totalXP;
      ProfilePage.profile.level = level;
    }

    console.log("[XP] UI atualizada — XP:", totalXP, "Nível:", level);
  },

  // ═══ TÍTULO DO NÍVEL ═══
  getLevelTitle: function(level) {
    if (level >= 50) return "Lenda";
    if (level >= 40) return "Mestre Supremo";
    if (level >= 30) return "Mestre";
    if (level >= 25) return "Especialista";
    if (level >= 20) return "Veterano";
    if (level >= 15) return "Experiente";
    if (level >= 10) return "Dedicado";
    if (level >= 7)  return "Ativo";
    if (level >= 5)  return "Frequente";
    if (level >= 3)  return "Iniciante+";
    if (level >= 2)  return "Novato";
    return "Recém-chegado";
  },

  // ═══ COR DO NÍVEL ═══
  getLevelColor: function(level) {
    if (level >= 50) return "#FFD700";
    if (level >= 40) return "#FF5C4D";
    if (level >= 30) return "#E879F9";
    if (level >= 25) return "#A78BFA";
    if (level >= 20) return "#3B82F6";
    if (level >= 15) return "#38BDF8";
    if (level >= 10) return "#2ECC71";
    if (level >= 7)  return "#4ADE80";
    if (level >= 5)  return "#FBBF24";
    if (level >= 3)  return "#FB923C";
    return "rgba(244,237,224,0.4)";
  },

  // ═══ RENDER BADGE DE NÍVEL ═══
  renderLevelBadge: function(level, size) {
    size = size || "sm";
    var color = this.getLevelColor(level);
    var title = this.getLevelTitle(level);
    var fontSize = size === "lg" ? "13px" : size === "md" ? "11px" : "9px";
    var padding = size === "lg" ? "4px 12px" : size === "md" ? "3px 8px" : "2px 6px";

    return '<span style="display:inline-flex;align-items:center;gap:4px;padding:' + padding + ';border-radius:6px;background:' + color + '15;border:1px solid ' + color + '30;color:' + color + ';font-size:' + fontSize + ';font-weight:800;letter-spacing:0.5px;white-space:nowrap;">Nv.' + level + ' ' + title + '</span>';
  },

  // ═══ RENDER BARRA DE XP ═══
  renderXPBar: function(totalXP, compact) {
    var info = this.xpToNextLevel(totalXP);
    var color = this.getLevelColor(info.level);

    if (compact) {
      return '<div style="display:flex;align-items:center;gap:8px;">' +
        '<span style="font-size:12px;font-weight:800;color:' + color + ';">Nv.' + info.level + '</span>' +
        '<div style="flex:1;height:4px;border-radius:2px;background:rgba(244,237,224,0.06);overflow:hidden;"><div style="height:100%;width:' + info.percent + '%;background:' + color + ';border-radius:2px;transition:width 0.5s;"></div></div>' +
        '<span style="font-size:10px;color:rgba(244,237,224,0.25);">' + info.current + '/' + info.needed + '</span></div>';
    }

    return '<div style="background:rgba(244,237,224,0.02);border:1px solid rgba(244,237,224,0.05);border-radius:12px;padding:14px;">' +
      '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">' +
        '<div style="display:flex;align-items:center;gap:8px;">' +
          '<div style="width:32px;height:32px;border-radius:8px;background:' + color + '15;display:flex;align-items:center;justify-content:center;"><span style="font-size:14px;font-weight:900;color:' + color + ';">' + info.level + '</span></div>' +
          '<div><div style="font-size:13px;font-weight:800;color:' + color + ';">' + this.getLevelTitle(info.level) + '</div><div style="font-size:10px;color:rgba(244,237,224,0.2);">Nível ' + info.level + '</div></div>' +
        '</div>' +
        '<div style="text-align:right;"><div style="font-size:13px;font-weight:800;color:#F4EDE0;">' + totalXP + ' XP</div><div style="font-size:10px;color:rgba(244,237,224,0.2);">' + info.current + '/' + info.needed + ' pro Nv.' + info.nextLevel + '</div></div>' +
      '</div>' +
      '<div style="height:6px;border-radius:3px;background:rgba(244,237,224,0.06);overflow:hidden;"><div style="height:100%;width:' + info.percent + '%;background:linear-gradient(90deg,' + color + ',' + color + 'CC);border-radius:3px;transition:width 0.5s;"></div></div></div>';
  },
};

console.log("[XP] Sistema de XP carregado!");