// ═══════════════════════════════════════════
//  BR-GEEK — NOTIFICATIONS SYSTEM (v2 limpo)
// ═══════════════════════════════════════════

const Notifications = {

  list: [],
  unreadCount: 0,
  isOpen: false,
  pollInterval: null,
  currentFilter: "all",

  types: {
    follower:    { icon: "user-plus",     color: "#3B82F6", label: "Seguidor" },
    like:        { icon: "heart",         color: "#FF5C4D", label: "Curtida" },
    comment:     { icon: "chat-circle",   color: "#2ECC71", label: "Comentário" },
    mention:     { icon: "at",            color: "#A78BFA", label: "Menção" },
    chapter:     { icon: "book-open",     color: "#FFB84D", label: "Capítulo" },
    system:      { icon: "bell-ringing",  color: "#3B82F6", label: "Sistema" },
    shop:        { icon: "shopping-cart", color: "#EC4899", label: "Loja" },
    achievement: { icon: "trophy",        color: "#FFD700", label: "Conquista" },
    message:     { icon: "envelope",      color: "#38BDF8", label: "Mensagem" },
    level:       { icon: "lightning",     color: "#FFB84D", label: "Nível" },
  },

  // ═══ INIT ═══
  init: async function() {
    var userId = Api.getUserId();
    if (!userId) return;

    await this.loadUnreadCount();
    this.updateBellBadge();

    var self = this;
    this.pollInterval = setInterval(function() {
      self.loadUnreadCount().then(function() { self.updateBellBadge(); });
    }, 30000);

    document.addEventListener("click", function(e) {
      if (Notifications.isOpen) {
        var dd = document.getElementById("notif-dropdown");
        var bell = document.getElementById("notif-bell");
        if (dd && !dd.contains(e.target) && (!bell || !bell.contains(e.target))) {
          Notifications.closeDropdown();
        }
      }
    });

    console.log("[NOTIF] Sistema inicializado. Não lidas:", this.unreadCount);
  },

  destroy: function() {
    if (this.pollInterval) { clearInterval(this.pollInterval); this.pollInterval = null; }
  },

  // ═══ CONTAGEM ═══
  loadUnreadCount: async function() {
    var userId = Api.getUserId();
    if (!userId || typeof _sb === "undefined") return;
    try {
      var result = await _sb.from("notifications").select("id", { count: "exact", head: true }).eq("user_id", userId).eq("read", false);
      this.unreadCount = result.count || 0;
    } catch (e) { console.error("[NOTIF] Erro count:", e); }
  },

  // ═══ CARREGA ═══
  loadNotifications: async function(limit) {
    var userId = Api.getUserId();
    if (!userId || typeof _sb === "undefined") return [];
    try {
      var result = await _sb.from("notifications").select("*").eq("user_id", userId).order("created_at", { ascending: false }).limit(limit || 30);
      this.list = result.data || [];

      var fromIds = [];
      this.list.forEach(function(n) { if (n.from_user_id && fromIds.indexOf(n.from_user_id) === -1) fromIds.push(n.from_user_id); });

      if (fromIds.length > 0) {
        var pr = await _sb.from("profiles").select("id, name, username, avatar").in("id", fromIds);
        var map = {};
        (pr.data || []).forEach(function(p) { map[p.id] = p; });
        this.list.forEach(function(n) { n.from_user = map[n.from_user_id] || null; });
      }
      return this.list;
    } catch (e) { console.error("[NOTIF] Erro load:", e); return []; }
  },

  // ═══ CRIA ═══
  create: async function(data) {
    if (typeof _sb === "undefined") return;
    try {
      await _sb.from("notifications").insert({
        id: "notif-" + Date.now() + "-" + Math.random().toString(36).substr(2, 5),
        user_id: data.user_id,
        from_user_id: data.from_user_id || null,
        type: data.type || "system",
        title: data.title || "",
        message: data.message || "",
        image: data.image || null,
        link: data.link || null,
        read: false,
        created_at: new Date().toISOString(),
      });
    } catch (e) { console.error("[NOTIF] Erro create:", e); }
  },

  // ═══ MARCA LIDA ═══
  markAsRead: async function(notifId) {
    if (typeof _sb === "undefined") return;
    try {
      await _sb.from("notifications").update({ read: true }).eq("id", notifId);
      for (var i = 0; i < this.list.length; i++) {
        if (this.list[i].id === notifId && !this.list[i].read) {
          this.list[i].read = true;
          this.unreadCount = Math.max(0, this.unreadCount - 1);
          break;
        }
      }
      this.updateBellBadge();
    } catch (e) { console.error("[NOTIF] Erro mark:", e); }
  },

  markAllAsRead: async function() {
    var userId = Api.getUserId();
    if (!userId || typeof _sb === "undefined") return;
    try {
      await _sb.from("notifications").update({ read: true }).eq("user_id", userId).eq("read", false);
      this.list.forEach(function(n) { n.read = true; });
      this.unreadCount = 0;
      this.updateBellBadge();
      App.toast("success", "Tudo limpo! ✅", "Todas marcadas como lidas");
    } catch (e) { console.error("[NOTIF] Erro:", e); }
  },

  deleteNotif: async function(notifId) {
    if (typeof _sb === "undefined") return;
    try {
      await _sb.from("notifications").delete().eq("id", notifId);
      this.list = this.list.filter(function(n) { return n.id !== notifId; });
      if (this.isOpen) this.renderDropdownList();
      this.renderPageList();
    } catch (e) { console.error("[NOTIF] Erro delete:", e); }
  },

  // ═══ BADGE ═══
  updateBellBadge: function() {
    var badge = document.getElementById("notif-badge");
    var bell = document.getElementById("notif-bell");
    if (badge) {
      if (this.unreadCount > 0) {
        badge.textContent = this.unreadCount > 99 ? "99+" : this.unreadCount;
        badge.classList.remove("hidden");
        badge.style.display = "flex";
      } else {
        badge.classList.add("hidden");
        badge.style.display = "none";
      }
    }
    if (bell) {
      if (this.unreadCount > 0) bell.classList.add("has-unread");
      else bell.classList.remove("has-unread");
    }
  },

  // ═══ DROPDOWN ═══
  toggleDropdown: async function() {
    if (this.isOpen) this.closeDropdown();
    else await this.openDropdown();
  },

  openDropdown: async function() {
    var dropdown = document.getElementById("notif-dropdown");
    if (!dropdown) return;
    this.isOpen = true;
    dropdown.style.display = "block";
    await this.loadNotifications(15);
    this.renderDropdownList();
  },

  closeDropdown: function() {
    var dropdown = document.getElementById("notif-dropdown");
    if (dropdown) dropdown.style.display = "none";
    this.isOpen = false;
  },

  renderDropdownList: function() {
    var container = document.getElementById("notif-dropdown-list");
    if (!container) return;
    if (this.list.length === 0) {
      container.innerHTML = '<div style="text-align:center;padding:40px 20px;"><div style="width:50px;height:50px;border-radius:14px;background:rgba(244,237,224,0.03);display:flex;align-items:center;justify-content:center;margin:0 auto 12px;"><i class="ph ph-bell-slash" style="font-size:26px;color:rgba(244,237,224,0.1);"></i></div><div style="font-size:14px;font-weight:700;color:rgba(244,237,224,0.25);">Tudo tranquilo</div><div style="font-size:11px;color:rgba(244,237,224,0.12);margin-top:4px;">Nenhuma notificação</div></div>';
      return;
    }
    var self = this;
    container.innerHTML = this.list.map(function(n) { return self.renderNotifItem(n); }).join("");
    var countEl = document.getElementById("notif-header-count");
    if (countEl) { countEl.textContent = this.unreadCount > 0 ? this.unreadCount : ""; countEl.style.display = this.unreadCount > 0 ? "" : "none"; }
  },

  renderNotifItem: function(n) {
    var typeInfo = this.types[n.type] || this.types.system;
    var isUnread = !n.read;
    var timeAgo = (typeof Utils !== "undefined" && Utils.timeAgo) ? Utils.timeAgo(n.created_at) : "";

    var avatarHTML = "";
    if (n.from_user && n.from_user.avatar) {
      var src = n.from_user.avatar.startsWith("data:") ? n.from_user.avatar : n.from_user.avatar;
      avatarHTML = '<div style="width:38px;height:38px;border-radius:10px;overflow:hidden;flex-shrink:0;"><img src="' + src + '" style="width:100%;height:100%;object-fit:cover;"></div>';
    } else if (n.from_user) {
      var seed = (n.from_user.name || "user").replace(/\s/g, "");
      avatarHTML = '<div style="width:38px;height:38px;border-radius:10px;overflow:hidden;flex-shrink:0;"><img src="https://api.dicebear.com/9.x/adventurer/svg?seed=' + seed + '" style="width:100%;height:100%;object-fit:cover;"></div>';
    } else {
      avatarHTML = '<div style="width:38px;height:38px;border-radius:10px;background:' + typeInfo.color + '12;display:flex;align-items:center;justify-content:center;flex-shrink:0;"><i class="ph ph-' + typeInfo.icon + '" style="font-size:18px;color:' + typeInfo.color + ';"></i></div>';
    }

    var fromName = n.from_user ? (n.from_user.name || "Alguém") : "";
    var textHTML = n.message || "";
    if (fromName && textHTML.indexOf(fromName) === -1) {
      textHTML = '<strong style="color:#F4EDE0;">' + (typeof Utils !== "undefined" ? Utils.escapeHtml(fromName) : fromName) + '</strong> ' + textHTML;
    }

    return '<div onclick="Notifications.onClickNotif(\'' + n.id + '\',\'' + (n.link || "") + '\')" style="display:flex;align-items:center;gap:12px;padding:12px 16px;cursor:pointer;transition:all 0.15s;border-left:3px solid ' + (isUnread ? '#FF5C4D' : 'transparent') + ';background:' + (isUnread ? 'rgba(255,92,77,0.03)' : 'transparent') + ';" onmouseover="this.style.background=\'rgba(244,237,224,0.03)\'" onmouseout="this.style.background=\'' + (isUnread ? 'rgba(255,92,77,0.03)' : 'transparent') + '\'">' +
      avatarHTML +
      '<div style="flex:1;min-width:0;"><div style="font-size:13px;color:rgba(244,237,224,0.6);line-height:1.4;overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;">' + textHTML + '</div>' +
      '<div style="font-size:10px;color:rgba(244,237,224,0.2);margin-top:2px;">' + timeAgo + '</div></div>' +
      (isUnread ? '<div style="width:8px;height:8px;border-radius:50%;background:#FF5C4D;flex-shrink:0;"></div>' : '') +
    '</div>';
  },

  onClickNotif: function(notifId, link) {
    this.markAsRead(notifId);
    if (link) window.location.hash = link;
    this.closeDropdown();
  },

  // ═══ HTML DO SINO ═══
  renderBellHTML: function() {
    return '<div style="position:relative;" id="notif-wrapper">' +
      '<div id="notif-bell" onclick="Notifications.toggleDropdown()" style="width:40px;height:40px;border-radius:12px;border:1px solid rgba(244,237,224,0.08);background:rgba(244,237,224,0.03);color:rgba(244,237,224,0.4);cursor:pointer;display:flex;align-items:center;justify-content:center;position:relative;transition:all 0.2s;" onmouseover="this.style.color=\'#F4EDE0\';this.style.borderColor=\'rgba(244,237,224,0.15)\'" onmouseout="this.style.color=\'rgba(244,237,224,0.4)\';this.style.borderColor=\'rgba(244,237,224,0.08)\'">' +
        '<i class="ph ph-bell" style="font-size:20px;"></i>' +
        '<span id="notif-badge" style="display:none;position:absolute;top:-4px;right:-4px;min-width:18px;height:18px;border-radius:9px;background:#FF5C4D;color:#fff;font-size:10px;font-weight:800;align-items:center;justify-content:center;padding:0 4px;box-shadow:0 2px 8px rgba(255,92,77,0.4);">0</span>' +
      '</div>' +
      '<div id="notif-dropdown" style="display:none;position:absolute;top:calc(100% + 8px);right:0;width:360px;max-height:480px;border-radius:16px;background:#0f1a30;border:1px solid rgba(244,237,224,0.08);box-shadow:0 20px 60px rgba(0,0,0,0.5);overflow:hidden;z-index:9999;">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;padding:16px 18px;border-bottom:1px solid rgba(244,237,224,0.06);">' +
          '<div style="font-size:15px;font-weight:800;color:#F4EDE0;display:flex;align-items:center;gap:8px;">Notificações <span id="notif-header-count" style="display:none;padding:2px 8px;border-radius:6px;background:rgba(255,92,77,0.15);color:#FF5C4D;font-size:11px;font-weight:800;">0</span></div>' +
          '<button onclick="Notifications.markAllAsRead();Notifications.renderDropdownList();" style="padding:4px 10px;border-radius:6px;border:none;background:rgba(255,92,77,0.08);color:#FF5C4D;font-size:11px;font-weight:700;cursor:pointer;">Limpar tudo</button>' +
        '</div>' +
        '<div id="notif-dropdown-list" style="max-height:350px;overflow-y:auto;"></div>' +
        '<div style="padding:10px 18px;border-top:1px solid rgba(244,237,224,0.04);text-align:center;"><a href="#/notifications" onclick="Notifications.closeDropdown();" style="color:#FF5C4D;font-size:12px;font-weight:700;text-decoration:none;">Ver todas →</a></div>' +
      '</div>' +
    '</div>';
  },

  // ═══ HELPERS — criar notificações ═══
  notifyNewFollower: async function(targetUserId, fromUserId) {
    if (targetUserId === fromUserId) return;
    await this.create({ user_id: targetUserId, from_user_id: fromUserId, type: "follower", title: "Novo seguidor", message: "começou a seguir você", link: "#/user/" + fromUserId });
  },

  notifyLike: async function(targetUserId, fromUserId, postId) {
    if (targetUserId === fromUserId) return;
    await this.create({ user_id: targetUserId, from_user_id: fromUserId, type: "like", title: "Nova curtida", message: "curtiu sua publicação", link: "#/feed" });
  },

  notifyComment: async function(targetUserId, fromUserId, postId) {
    if (targetUserId === fromUserId) return;
    await this.create({ user_id: targetUserId, from_user_id: fromUserId, type: "comment", title: "Novo comentário", message: "comentou na sua publicação", link: "#/feed" });
  },

  notifyNewChapter: async function(followerIds, authorId, workTitle, workId, chapterNumber) {
    var self = this;
    (followerIds || []).forEach(async function(fid) {
      if (fid === authorId) return;
      await self.create({ user_id: fid, from_user_id: authorId, type: "chapter", title: "Novo capítulo", message: "publicou o cap " + chapterNumber + " de <strong>" + workTitle + "</strong>", link: "#/work/" + workId });
    });
  },

  notifyLevelUp: async function(userId, newLevel) {
    await this.create({ user_id: userId, type: "level", title: "Subiu de nível", message: "Chegou ao <strong>Nível " + newLevel + "</strong> 🎉", link: "#/profile" });
  },

  notifyShopPurchase: async function(userId, itemName) {
    await this.create({ user_id: userId, type: "shop", title: "Compra feita", message: "Você pegou <strong>" + itemName + "</strong>", link: "#/profile" });
  },

  notifyWelcome: async function(userId, userName) {
    await this.create({ user_id: userId, type: "system", title: "Bem-vindo", message: "Bem-vindo ao BR-GEEK, <strong>" + userName + "</strong>!", link: "#/home" });
  },

  // ═══ PÁGINA COMPLETA ═══
  renderPage: function() {
    return '<div style="max-width:700px;margin:0 auto;">' +
      '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:24px;">' +
        '<div style="display:flex;align-items:center;gap:12px;"><div style="width:4px;height:28px;border-radius:2px;background:#FF5C4D;"></div><div style="font-size:24px;font-weight:900;color:#F4EDE0;">Notificações</div></div>' +
        '<button onclick="Notifications.markAllAsRead();Notifications.renderPageList();" style="padding:8px 16px;border-radius:10px;background:rgba(255,92,77,0.08);border:1px solid rgba(255,92,77,0.15);color:#FF5C4D;font-size:12px;font-weight:700;cursor:pointer;display:flex;align-items:center;gap:6px;"><i class="ph ph-checks"></i> Limpar tudo</button>' +
      '</div>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:20px;" id="notif-filters">' +
        [{id:"all",icon:"bell",label:"Todas"},{id:"follower",icon:"user-plus",label:"Seguidores"},{id:"like",icon:"heart",label:"Curtidas"},{id:"comment",icon:"chat-circle",label:"Comentários"},{id:"chapter",icon:"book-open",label:"Capítulos"},{id:"system",icon:"gear",label:"Sistema"},{id:"unread",icon:"circle",label:"Não lidas"}].map(function(f) {
          return '<button onclick="Notifications.filterPage(\'' + f.id + '\')" class="notif-flt" data-filter="' + f.id + '" style="padding:7px 14px;border-radius:8px;border:1px solid ' + (f.id === "all" ? "rgba(255,92,77,0.3)" : "rgba(244,237,224,0.06)") + ';background:' + (f.id === "all" ? "rgba(255,92,77,0.08)" : "transparent") + ';color:' + (f.id === "all" ? "#FF5C4D" : "rgba(244,237,224,0.3)") + ';font-size:11px;font-weight:700;cursor:pointer;display:flex;align-items:center;gap:5px;transition:all 0.2s;"><i class="ph ph-' + f.icon + '"></i> ' + f.label + '</button>';
        }).join("") +
      '</div>' +
      '<div id="notif-page-list"></div></div>';
  },

  initPage: async function() {
    await this.loadNotifications(50);
    this.renderPageList();
  },

  filterPage: function(filter) {
    this.currentFilter = filter;
    document.querySelectorAll(".notif-flt").forEach(function(btn) {
      var isActive = btn.dataset.filter === filter;
      btn.style.borderColor = isActive ? "rgba(255,92,77,0.3)" : "rgba(244,237,224,0.06)";
      btn.style.background = isActive ? "rgba(255,92,77,0.08)" : "transparent";
      btn.style.color = isActive ? "#FF5C4D" : "rgba(244,237,224,0.3)";
    });
    this.renderPageList();
  },

  renderPageList: function() {
    var container = document.getElementById("notif-page-list");
    if (!container) return;

    var filtered = this.list;
    if (this.currentFilter === "unread") filtered = this.list.filter(function(n) { return !n.read; });
    else if (this.currentFilter !== "all") filtered = this.list.filter(function(n) { return n.type === Notifications.currentFilter; });

    if (filtered.length === 0) {
      container.innerHTML = '<div style="text-align:center;padding:60px 20px;"><div style="width:60px;height:60px;border-radius:16px;background:rgba(244,237,224,0.03);display:flex;align-items:center;justify-content:center;margin:0 auto 14px;"><i class="ph ph-bell-slash" style="font-size:30px;color:rgba(244,237,224,0.08);"></i></div><div style="font-size:16px;font-weight:700;color:rgba(244,237,224,0.2);">Nada por aqui</div><div style="font-size:12px;color:rgba(244,237,224,0.1);margin-top:4px;">' + (this.currentFilter === "unread" ? "Tudo lido!" : "Nenhuma notificação nessa categoria") + '</div></div>';
      return;
    }
    var self = this;
    container.innerHTML = filtered.map(function(n) { return self.renderNotifItem(n); }).join("");
  },
};

// ═══ PÁGINA (pro router) ═══
const NotificationsPage = {
  render: function() { return Notifications.renderPage(); },
  init: async function() { await Notifications.initPage(); },
};

console.log("[NOTIF] Sistema de Notificações carregado!");