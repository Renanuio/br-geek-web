// ═══════════════════════════════════════════
//  BR-GEEK — DAILY CHALLENGES SYSTEM
// ═══════════════════════════════════════════

const DailyChallenges = {

  today: "",

  // ═══════════════════════════════════════
  //  LISTA DE DESAFIOS DISPONÍVEIS
  // ═══════════════════════════════════════

  pool: [
    { id: "like_posts",      icon: "heart",         color: "#FF5C4D", title: "Espalhe amor",         desc: "Curta 5 posts no feed",              target: 5,  xp: 10, action: "like_post" },
    { id: "comment_posts",   icon: "chat-circle",   color: "#2ECC71", title: "Participe",            desc: "Comente em 3 posts diferentes",     target: 3,  xp: 15, action: "comment_post" },
    { id: "read_chapters",   icon: "book-open",     color: "#3B82F6", title: "Leitor ávido",        desc: "Leia 3 capítulos de qualquer obra", target: 3,  xp: 15, action: "read_chapter" },
    { id: "watch_episodes",  icon: "television",    color: "#E879F9", title: "Maratona",             desc: "Assista 2 episódios de anime",      target: 2,  xp: 15, action: "watch_episode" },
    { id: "favorite_work",   icon: "heart",         color: "#EC4899", title: "Gostei!",              desc: "Favorite 1 obra nova",               target: 1,  xp: 5,  action: "favorite_work" },
    { id: "follow_user",     icon: "user-plus",     color: "#38BDF8", title: "Faça amigos",          desc: "Siga 2 pessoas novas",               target: 2,  xp: 10, action: "follow_user" },
    { id: "make_post",       icon: "pencil-simple", color: "#FFB84D", title: "Compartilhe",          desc: "Publique 1 post no feed",            target: 1,  xp: 10, action: "create_post" },
    { id: "add_comment_work",icon: "star",          color: "#FBBF24", title: "Avalie",               desc: "Avalie 1 obra que você leu",         target: 1,  xp: 5,  action: "rate_work" },
    { id: "visit_community", icon: "users",         color: "#A78BFA", title: "Comunidade",           desc: "Visite 1 comunidade",                target: 1,  xp: 5,  action: "visit_community" },
    { id: "read_10_pages",   icon: "book",          color: "#4ADE80", title: "Mergulhe",             desc: "Leia 10 páginas no total",           target: 10, xp: 10, action: "read_page" },
    { id: "share_work",      icon: "share-network", color: "#FB923C", title: "Divulgue",             desc: "Compartilhe 1 obra",                 target: 1,  xp: 5,  action: "share_work" },
    { id: "login_streak",    icon: "fire",          color: "#FF5C4D", title: "Presente!",            desc: "Faça login hoje",                    target: 1,  xp: 5,  action: "daily_login" },
  ],

  // Quantos desafios por dia
  challengesPerDay: 4,

  // ═══════════════════════════════════════
  //  INIT
  // ═══════════════════════════════════════

  async init() {
    this.today = this.getTodayDate();
    console.log("[CHALLENGE] Init — dia:", this.today);
  },

  getTodayDate() {
    var d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  },

  // ═══════════════════════════════════════
  //  GERA OS DESAFIOS DO DIA (determinístico por data)
  // ═══════════════════════════════════════

  getTodayChallenges() {
    var today = this.today || this.getTodayDate();
    // Usa a data como seed pra escolher desafios (mesmos pra todo mundo no mesmo dia)
    var seed = 0;
    for (var i = 0; i < today.length; i++) seed += today.charCodeAt(i);

    // Shuffle determinístico
    var pool = this.pool.slice();
    for (var j = pool.length - 1; j > 0; j--) {
      seed = (seed * 9301 + 49297) % 233280;
      var k = seed % (j + 1);
      var temp = pool[j]; pool[j] = pool[k]; pool[k] = temp;
    }

    // Sempre inclui login, mais N-1 aleatórios
    var loginChallenge = pool.find(function(c) { return c.id === "login_streak"; });
    var others = pool.filter(function(c) { return c.id !== "login_streak"; }).slice(0, this.challengesPerDay - 1);

    var daily = [loginChallenge].concat(others);
    return daily;
  },

  // ═══════════════════════════════════════
  //  CARREGA PROGRESSO DO DIA
  // ═══════════════════════════════════════

  async loadTodayProgress() {
    var userId = localStorage.getItem("brgeek_user_id");
    if (!userId) return [];

    var today = this.today || this.getTodayDate();
    var challenges = this.getTodayChallenges();

    try {
      var r = await _sb.from("daily_challenges")
        .select("*")
        .eq("user_id", userId)
        .eq("date", today);

      var existing = r.data || [];
      var map = {};
      existing.forEach(function(e) { map[e.challenge_id] = e; });

      // Cria os que não existem ainda
      var result = [];
      for (var i = 0; i < challenges.length; i++) {
        var ch = challenges[i];
        var record = map[ch.id];

        if (!record) {
          // Cria no banco
          var id = "dc-" + userId + "-" + ch.id + "-" + today;
          var newRecord = {
            id: id,
            user_id: userId,
            challenge_id: ch.id,
            date: today,
            progress: 0,
            target: ch.target,
            completed: false,
            xp_reward: ch.xp,
            claimed: false,
            created_at: new Date().toISOString(),
          };
          await _sb.from("daily_challenges").insert(newRecord);
          record = newRecord;
        }

        result.push({
          config: ch,
          record: record,
        });
      }

      return result;
    } catch (e) {
      console.error("[CHALLENGE] Erro load:", e);
      return challenges.map(function(ch) {
        return { config: ch, record: { progress: 0, target: ch.target, completed: false, claimed: false, xp_reward: ch.xp } };
      });
    }
  },

  // ═══════════════════════════════════════
  //  INCREMENTA PROGRESSO (chamado por ações do app)
  // ═══════════════════════════════════════

  async incrementProgress(action, amount) {
    var userId = localStorage.getItem("brgeek_user_id");
    if (!userId) return;

    amount = amount || 1;
    var today = this.today || this.getTodayDate();

    try {
      // Busca se tem desafio ativo com essa action hoje
      var challenges = this.getTodayChallenges();
      var matching = challenges.find(function(c) { return c.action === action; });
      if (!matching) return; // não tem desafio dessa ação hoje

      var r = await _sb.from("daily_challenges")
        .select("*")
        .eq("user_id", userId)
        .eq("challenge_id", matching.id)
        .eq("date", today)
        .maybeSingle();

      if (!r.data || r.data.completed) return;

      var newProgress = Math.min((r.data.progress || 0) + amount, matching.target);
      var completed = newProgress >= matching.target;

      await _sb.from("daily_challenges").update({
        progress: newProgress,
        completed: completed,
        completed_at: completed ? new Date().toISOString() : null,
      }).eq("id", r.data.id);

      if (completed) {
        console.log("[CHALLENGE] ✅ Completou:", matching.title);
        App.toast("success", "Desafio completo! 🎯", matching.title + " — Resgate seu XP!");

        // Notificação
        if (typeof Notifications !== "undefined") {
          Notifications.create({
            user_id: userId,
            type: "achievement",
            title: "Desafio completo!",
            message: "Completou <strong>" + matching.title + "</strong> — Resgate seu XP!",
            link: "#/home",
          });
        }
      }

      console.log("[CHALLENGE] Progresso:", matching.title, newProgress + "/" + matching.target);
    } catch (e) {
      console.error("[CHALLENGE] Erro increment:", e);
    }
  },

  // ═══════════════════════════════════════
  //  RESGATAR XP DO DESAFIO
  // ═══════════════════════════════════════

  async claimReward(challengeId) {
    var userId = localStorage.getItem("brgeek_user_id");
    if (!userId) return;

    var today = this.today || this.getTodayDate();

    try {
      var r = await _sb.from("daily_challenges")
        .select("*")
        .eq("user_id", userId)
        .eq("challenge_id", challengeId)
        .eq("date", today)
        .maybeSingle();

      if (!r.data || !r.data.completed || r.data.claimed) {
        App.toast("info", "Nada pra resgatar", "");
        return;
      }

      // Marca como resgatado
      await _sb.from("daily_challenges").update({
        claimed: true,
        claimed_at: new Date().toISOString(),
      }).eq("id", r.data.id);

      // Dá XP
      var xpReward = r.data.xp_reward || 10;
      if (typeof XPSystem !== "undefined") {
        // Dá XP bônus (dobro se todos completos)
        await XPSystem.giveXP(userId, "daily_challenge", challengeId);
      }

      App.toast("success", "+" + xpReward + " XP! 🎉", "Recompensa resgatada!");
      console.log("[CHALLENGE] XP resgatado:", challengeId, "+" + xpReward);

      // Verifica se TODOS foram completados → bônus extra
      await this.checkAllCompleted(userId, today);

      // Re-renderiza
      this.renderWidget();
    } catch (e) {
      console.error("[CHALLENGE] Erro claim:", e);
    }
  },

  // ═══════════════════════════════════════
  //  BÔNUS SE COMPLETOU TUDO
  // ═══════════════════════════════════════

  async checkAllCompleted(userId, today) {
    try {
      var r = await _sb.from("daily_challenges")
        .select("completed, claimed")
        .eq("user_id", userId)
        .eq("date", today);

      var data = r.data || [];
      var allDone = data.length >= this.challengesPerDay && data.every(function(d) { return d.completed && d.claimed; });

      if (allDone) {
        // Verifica se já deu bônus (usa xp_log)
        var bonusCheck = await _sb.from("xp_log")
          .select("id")
          .eq("user_id", userId)
          .eq("reason", "Completou todos os desafios diários")
          .gte("created_at", today + "T00:00:00")
          .maybeSingle();

        if (!bonusCheck.data) {
          // Dá bônus de 25 XP
          if (typeof XPSystem !== "undefined") {
            var profile = await _sb.from("profiles").select("xp, total_xp, level").eq("id", userId).maybeSingle();
            if (profile.data) {
              var newTotalXP = (profile.data.total_xp || 0) + 25;
              var newLevel = XPSystem.levelFromXP(newTotalXP);
              await _sb.from("profiles").update({
                xp: (profile.data.xp || 0) + 25,
                total_xp: newTotalXP,
                level: newLevel,
              }).eq("id", userId);
              await _sb.from("xp_log").insert({
                id: "xp-bonus-" + Date.now(),
                user_id: userId,
                amount: 25,
                reason: "Completou todos os desafios diários",
                reference_id: today,
                created_at: new Date().toISOString(),
              });
            }
          }
          App.toast("success", "Bônus diário! 🏆", "Completou todos os desafios — +25 XP extra!");
        }
      }
    } catch (e) { console.error("[CHALLENGE] Erro checkAll:", e); }
  },

  // ═══════════════════════════════════════
  //  RENDER WIDGET (pra colocar na Home)
  // ═══════════════════════════════════════

  async renderWidget() {
    var container = document.getElementById("daily-challenges-widget");
    if (!container) return;

    var challenges = await this.loadTodayProgress();
    if (challenges.length === 0) {
      container.innerHTML = "";
      return;
    }

    var completedCount = challenges.filter(function(c) { return c.record.completed; }).length;
    var allDone = completedCount >= challenges.length;
    var totalXP = challenges.reduce(function(sum, c) { return sum + (c.record.claimed ? 0 : c.config.xp); }, 0);

    var self = this;
    container.innerHTML = `
      <div style="background: rgba(244,237,224,0.02); border: 1px solid rgba(244,237,224,0.05); border-radius: 16px; padding: 18px;">
        <!-- Header -->
        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px;">
          <div style="display: flex; align-items: center; gap: 10px;">
            <div style="width: 36px; height: 36px; border-radius: 10px; background: ${allDone ? 'rgba(46,204,113,0.1)' : 'rgba(255,184,77,0.1)'}; display: flex; align-items: center; justify-content: center;">
              <i class="ph ph-${allDone ? 'trophy' : 'target'}" style="font-size: 20px; color: ${allDone ? '#2ECC71' : '#FFB84D'};"></i>
            </div>
            <div>
              <div style="font-size: 15px; font-weight: 800; color: #F4EDE0;">Desafios Diários</div>
              <div style="font-size: 11px; color: rgba(244,237,224,0.2);">${completedCount}/${challenges.length} completos ${allDone ? '· Bônus desbloqueado!' : ''}</div>
            </div>
          </div>
          <div style="text-align: right;">
            <div style="font-size: 12px; font-weight: 800; color: #FFB84D;">+${totalXP} XP</div>
            <div style="font-size: 10px; color: rgba(244,237,224,0.15);">disponível</div>
          </div>
        </div>

        <!-- Progress geral -->
        <div style="height: 4px; border-radius: 2px; background: rgba(244,237,224,0.06); margin-bottom: 16px; overflow: hidden;">
          <div style="height: 100%; width: ${(completedCount / challenges.length) * 100}%; background: ${allDone ? '#2ECC71' : '#FFB84D'}; border-radius: 2px; transition: width 0.5s;"></div>
        </div>

        <!-- Lista de desafios -->
        <div style="display: flex; flex-direction: column; gap: 8px;">
          ${challenges.map(function(item) {
            var ch = item.config;
            var rec = item.record;
            var progress = rec.progress || 0;
            var target = ch.target;
            var percent = Math.min(100, Math.round((progress / target) * 100));
            var isCompleted = rec.completed;
            var isClaimed = rec.claimed;

            return '<div style="display: flex; align-items: center; gap: 12px; padding: 10px 12px; border-radius: 12px; background: ' + (isClaimed ? 'rgba(46,204,113,0.04)' : 'rgba(244,237,224,0.01)') + '; border: 1px solid ' + (isClaimed ? 'rgba(46,204,113,0.1)' : 'rgba(244,237,224,0.03)') + ';">' +
              // Ícone
              '<div style="width: 36px; height: 36px; border-radius: 10px; background: ' + ch.color + '10; display: flex; align-items: center; justify-content: center; flex-shrink: 0;"><i class="ph ph-' + (isClaimed ? 'check-circle' : ch.icon) + '" style="font-size: 18px; color: ' + (isClaimed ? '#2ECC71' : ch.color) + ';"></i></div>' +
              // Info
              '<div style="flex: 1; min-width: 0;">' +
                '<div style="font-size: 13px; font-weight: 700; color: ' + (isClaimed ? 'rgba(244,237,224,0.3)' : '#F4EDE0') + ';">' + ch.title + '</div>' +
                '<div style="font-size: 10px; color: rgba(244,237,224,0.2); margin-top: 1px;">' + ch.desc + '</div>' +
                // Barra de progresso
                (!isClaimed ? '<div style="display: flex; align-items: center; gap: 6px; margin-top: 6px;"><div style="flex: 1; height: 3px; border-radius: 2px; background: rgba(244,237,224,0.06); overflow: hidden;"><div style="height: 100%; width: ' + percent + '%; background: ' + (isCompleted ? '#2ECC71' : ch.color) + '; border-radius: 2px; transition: width 0.3s;"></div></div><span style="font-size: 10px; color: rgba(244,237,224,0.2); font-weight: 700;">' + progress + '/' + target + '</span></div>' : '') +
              '</div>' +
              // Ação
              '<div style="flex-shrink: 0;">' +
                (isClaimed ? '<div style="font-size: 11px; color: #2ECC71; font-weight: 700; display: flex; align-items: center; gap: 4px;"><i class="ph ph-check"></i> +' + ch.xp + '</div>' :
                 isCompleted ? '<button onclick="DailyChallenges.claimReward(\'' + ch.id + '\')" style="padding: 6px 14px; border-radius: 8px; border: none; background: ' + ch.color + '; color: #fff; font-size: 11px; font-weight: 800; cursor: pointer; transition: all 0.2s; box-shadow: 0 2px 10px ' + ch.color + '30;" onmouseover="this.style.transform=\'scale(1.05)\'" onmouseout="this.style.transform=\'scale(1)\'">+' + ch.xp + ' XP</button>' :
                 '<div style="font-size: 10px; color: rgba(244,237,224,0.15); font-weight: 700;">+' + ch.xp + ' XP</div>') +
              '</div>' +
            '</div>';
          }).join("")}
        </div>

        ${allDone ? '<div style="margin-top: 12px; padding: 10px; border-radius: 10px; background: rgba(46,204,113,0.06); border: 1px solid rgba(46,204,113,0.1); text-align: center;"><div style="font-size: 13px; font-weight: 800; color: #2ECC71;">🏆 Todos completos! +25 XP bônus</div></div>' : ''}
      </div>
    `;
  },

  // ═══════════════════════════════════════
  //  HOOKS — chamar quando ações acontecem
  // ═══════════════════════════════════════

  onLikePost:        function() { this.incrementProgress("like_post"); },
  onCommentPost:     function() { this.incrementProgress("comment_post"); },
  onReadChapter:     function() { this.incrementProgress("read_chapter"); },
  onWatchEpisode:    function() { this.incrementProgress("watch_episode"); },
  onFavoriteWork:    function() { this.incrementProgress("favorite_work"); },
  onFollowUser:      function() { this.incrementProgress("follow_user"); },
  onCreatePost:      function() { this.incrementProgress("create_post"); },
  onRateWork:        function() { this.incrementProgress("rate_work"); },
  onVisitCommunity:  function() { this.incrementProgress("visit_community"); },
  onReadPage:        function() { this.incrementProgress("read_page"); },
  onShareWork:       function() { this.incrementProgress("share_work"); },
  onDailyLogin:      function() { this.incrementProgress("daily_login"); },
};

console.log("[CHALLENGE] Sistema de Desafios Diários carregado!");