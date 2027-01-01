// ═══════════════════════════════════════════
//  BR-GEEK — NOTIFICATIONS SYSTEM
// ═══════════════════════════════════════════

const Notifications = {

  _unreadCount: 0,
  _notifications: [],
  _pollInterval: null,

  uid: function() {
    return "notif-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8);
  },

  getUserId: function() {
    return localStorage.getItem("brgeek_user_id") || "";
  },

  // ═══ CARREGAR CONTAGEM DE NÃO LIDAS ═══
  async loadUnreadCount() {
    var userId = this.getUserId();
    if (!userId) return;

    try {
      var result = await _sb
        .from("notifications")
        .select("id", { count: "exact", head: true })
        .eq("user_id", userId)
        .eq("is_read", false);

      this._unreadCount = result.count || 0;
      this.updateBadge();
    } catch (e) {
      console.error("[NOTIF] Erro count:", e);
    }
  },

  // ═══ CARREGAR NOTIFICAÇÕES ═══
  async loadNotifications() {
    var userId = this.getUserId();
    if (!userId) return [];

    try {
      var result = await _sb
        .from("notifications")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(30);

      this._notifications = result.data || [];
      return this._notifications;
    } catch (e) {
      console.error("[NOTIF] Erro load:", e);
      return [];
    }
  },

  // ═══ MARCAR COMO LIDA ═══
  async markAsRead(notifId) {
    try {
      await _sb.from("notifications").update({ is_read: true }).eq("id", notifId);
      this._unreadCount = Math.max(0, this._unreadCount - 1);
      this.updateBadge();
    } catch (e) {}
  },

  // ═══ MARCAR TODAS COMO LIDAS ═══
  async markAllAsRead() {
    var userId = this.getUserId();
    if (!userId) return;

    try {
      await _sb.from("notifications").update({ is_read: true }).eq("user_id", userId).eq("is_read", false);
      this._unreadCount = 0;
      this.updateBadge();
    } catch (e) {}
  },

  // ═══ CRIAR NOTIFICAÇÃO ═══
  async create(data) {
    try {
      await _sb.from("notifications").insert({
        id: this.uid(),
        user_id: data.user_id,
        from_user_id: data.from_user_id || "",
        from_user_name: data.from_user_name || "",
        from_user_avatar: data.from_user_avatar || "",
        type: data.type || "system",
        title: data.title || "",
        message: data.message || "",
        link: data.link || "",
        is_read: false,
        created_at: new Date().toISOString(),
      });
    } catch (e) {
      console.error("[NOTIF] Erro create:", e);
    }
  },

  // ═══ NOTIFICAÇÕES ESPECÍFICAS ═══
  async notifyLike(targetUserId, fromUserId, fromUserName, postId) {
    if (targetUserId === fromUserId) return;
    await this.create({
      user_id: targetUserId,
      from_user_id: fromUserId,
      type: "like",
      title: "Curtida no post",
      message: "curtiu seu post",
      link: "#/feed",
    });
  },

  async notifyComment(targetUserId, fromUserId, fromUserName, postId) {
    if (targetUserId === fromUserId) return;
    await this.create({
      user_id: targetUserId,
      from_user_id: fromUserId,
      type: "comment",
      title: "Novo comentário",
      message: "comentou no seu post",
      link: "#/feed",
    });
  },

  async notifyFollow(targetUserId, fromUserId, fromUserName) {
    if (targetUserId === fromUserId) return;
    await this.create({
      user_id: targetUserId,
      from_user_id: fromUserId,
      type: "follow",
      title: "Novo seguidor",
      message: "começou a te seguir",
      link: "#/profile/" + fromUserId,
    });
  },

  // ═══ ATUALIZAR BADGE ═══
  updateBadge() {
    var badges = document.querySelectorAll(".notif-badge, .notification-badge");
    badges.forEach(function(badge) {
      if (Notifications._unreadCount > 0) {
        badge.style.display = "flex";
        badge.textContent = Notifications._unreadCount > 99 ? "99+" : Notifications._unreadCount;
      } else {
        badge.style.display = "none";
      }
    });
  },

  // ═══ POLLING ═══
  startPolling() {
    var self = this;
    this.loadUnreadCount();
    this._pollInterval = setInterval(function() {
      self.loadUnreadCount();
    }, 30000);
  },

  stopPolling() {
    if (this._pollInterval) clearInterval(this._pollInterval);
  },

  // ═══ TIME AGO ═══
  _timeAgo: function(dateStr) {
    var now = new Date();
    var date = new Date(dateStr);
    var diff = Math.floor((now - date) / 1000);
    if (diff < 60) return "agora";
    if (diff < 3600) return Math.floor(diff / 60) + "min";
    if (diff < 86400) return Math.floor(diff / 3600) + "h";
    return Math.floor(diff / 86400) + "d";
  },

  // ═══ RENDER LISTA ═══
  renderList: function(notifications) {
    if (!notifications || notifications.length === 0) {
      return '<div style="text-align:center;padding:40px;color:rgba(255,255,255,0.3);"><i class="ph ph-bell-slash" style="font-size:48px;"></i><div style="margin-top:12px;font-size:14px;">Nenhuma notificação</div></div>';
    }

    var typeIcons = {
      like: "heart", comment: "chat-circle", follow: "user-plus",
      chapter: "book-open", work: "books", system: "bell"
    };
    var typeColors = {
      like: "#FF5C4D", comment: "#3B82F6", follow: "#2ECC71",
      chapter: "#FFB84D", work: "#A78BFA", system: "#999"
    };

    return notifications.map(function(n) {
      var icon = typeIcons[n.type] || "bell";
      var color = typeColors[n.type] || "#999";
      var isRead = n.is_read;
      var timeAgo = Notifications._timeAgo(n.created_at);

      return '<div onclick="Notifications.markAsRead(\'' + n.id + '\'); ' + (n.link ? 'window.location.hash=\'' + n.link + '\'' : '') + '" style="display:flex;gap:12px;padding:14px 16px;cursor:pointer;background:' + (isRead ? 'transparent' : 'rgba(255,92,77,0.04)') + ';border-bottom:1px solid rgba(255,255,255,0.04);transition:background 0.2s;" onmouseover="this.style.background=\'rgba(255,255,255,0.03)\'" onmouseout="this.style.background=\'' + (isRead ? 'transparent' : 'rgba(255,92,77,0.04)') + '\'">' +
        '<div style="width:40px;height:40px;border-radius:12px;background:' + color + '15;display:flex;align-items:center;justify-content:center;flex-shrink:0;"><i class="ph ph-' + icon + '" style="font-size:20px;color:' + color + ';"></i></div>' +
        '<div style="flex:1;min-width:0;"><div style="font-size:13px;font-weight:' + (isRead ? '400' : '700') + ';color:' + (isRead ? 'rgba(255,255,255,0.5)' : '#fff') + ';">' + (n.from_user_name ? '<strong>' + n.from_user_name + '</strong> ' : '') + n.message + '</div><div style="font-size:11px;color:rgba(255,255,255,0.25);margin-top:2px;">' + timeAgo + '</div></div>' +
        (!isRead ? '<div style="width:8px;height:8px;border-radius:50%;background:#FF5C4D;flex-shrink:0;margin-top:6px;"></div>' : '') +
      '</div>';
    }).join("");
  },

  // ═══ INIT ═══
  init() {
    this.startPolling();
  }
};

console.log("[NOTIF] Sistema de Notificações carregado!");