// ═══════════════════════════════════════════
//  BR-GEEK — NOTIFICATIONS SYSTEM
//  Sistema completo de notificações
// ═══════════════════════════════════════════

const Notifications = {

  // ═══ Estado ═══
  list: [],
  unreadCount: 0,
  isOpen: false,
  pollInterval: null,
  currentFilter: "all",

  // ═══ Tipos de notificação ═══
  types: {
    follower:    { icon: "user-plus",       color: "follower",    label: "Seguidor" },
    like:        { icon: "heart",           color: "like",        label: "Curtida" },
    comment:     { icon: "chat-circle",     color: "comment",     label: "Comentário" },
    mention:     { icon: "at",              color: "mention",     label: "Menção" },
    chapter:     { icon: "book-open",       color: "chapter",     label: "Capítulo" },
    system:      { icon: "bell-ringing",    color: "system",      label: "Sistema" },
    shop:        { icon: "shopping-cart",   color: "shop",        label: "Loja" },
    achievement: { icon: "trophy",          color: "achievement", label: "Conquista" },
    message:     { icon: "envelope",        color: "message",     label: "Mensagem" },
    level:       { icon: "lightning",       color: "level",       label: "Nível" },
  },

  // ═══════════════════════════════════════
  //  INICIALIZAÇÃO
  // ═══════════════════════════════════════

  init: async function() {
    var userId = Api.getUserId();
    if (!userId) return;

    await this.loadUnreadCount();
    this.updateBellBadge();

    // Polling a cada 30 segundos
    var self = this;
    this.pollInterval = setInterval(function() {
      self.loadUnreadCount().then(function() {
        self.updateBellBadge();
      });
    }, 30000);

    // Fecha dropdown ao clicar fora
    document.addEventListener("click", function(e) {
      if (Notifications.isOpen) {
        var dropdown = document.getElementById("notif-dropdown");
        var bell = document.getElementById("notif-bell");
        if (dropdown && !dropdown.contains(e.target) && (!bell || !bell.contains(e.target))) {
          Notifications.closeDropdown();
        }
      }
    });
  },

  destroy: function() {
    if (this.pollInterval) {
      clearInterval(this.pollInterval);
      this.pollInterval = null;
    }
  },

  // ═══════════════════════════════════════
  //  CARREGA CONTAGEM DE NÃO LIDAS
  // ═══════════════════════════════════════

  loadUnreadCount: async function() {
    var userId = Api.getUserId();
    if (!userId || typeof _sb === "undefined") return;

    try {
      var result = await _sb
        .from("notifications")
        .select("id", { count: "exact", head: true })
        .eq("user_id", userId)
        .eq("read", false);

      this.unreadCount = result.count || 0;
    } catch (e) {
      console.error("[NOTIF] Erro ao contar:", e);
    }
  },

  // ═══════════════════════════════════════
  //  CARREGA NOTIFICAÇÕES
  // ═══════════════════════════════════════

  loadNotifications: async function(limit) {
    var userId = Api.getUserId();
    if (!userId || typeof _sb === "undefined") return [];

    try {
      var result = await _sb
        .from("notifications")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(limit || 30);

      this.list = result.data || [];

      // Busca avatares dos remetentes
      var fromIds = [];
      this.list.forEach(function(n) {
        if (n.from_user_id && fromIds.indexOf(n.from_user_id) === -1) {
          fromIds.push(n.from_user_id);
        }
      });

      if (fromIds.length > 0) {
        var profilesResult = await _sb
          .from("profiles")
          .select("id, name, username, avatar")
          .in("id", fromIds);

        var profilesMap = {};
        (profilesResult.data || []).forEach(function(p) {
          profilesMap[p.id] = p;
        });

        this.list.forEach(function(n) {
          n.from_user = profilesMap[n.from_user_id] || null;
        });
      }

      return this.list;
    } catch (e) {
      console.error("[NOTIF] Erro ao carregar:", e);
      return [];
    }
  },

  // ═══════════════════════════════════════
  //  CRIA UMA NOTIFICAÇÃO (helper pra outros módulos)
  // ═══════════════════════════════════════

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

      console.log("[NOTIF] Criada:", data.type, "→", data.user_id);
    } catch (e) {
      console.error("[NOTIF] Erro ao criar:", e);
    }
  },

  // ═══════════════════════════════════════
  //  MARCA COMO LIDA
  // ═══════════════════════════════════════

  markAsRead: async function(notifId) {
    if (typeof _sb === "undefined") return;

    try {
      await _sb
        .from("notifications")
        .update({ read: true })
        .eq("id", notifId);

      // Atualiza localmente
      for (var i = 0; i < this.list.length; i++) {
        if (this.list[i].id === notifId) {
          if (!this.list[i].read) {
            this.list[i].read = true;
            this.unreadCount = Math.max(0, this.unreadCount - 1);
          }
          break;
        }
      }

      this.updateBellBadge();
    } catch (e) {
      console.error("[NOTIF] Erro ao marcar:", e);
    }
  },

  // ═══════════════════════════════════════
  //  MARCA TODAS COMO LIDAS
  // ═══════════════════════════════════════

  markAllAsRead: async function() {
    var userId = Api.getUserId();
    if (!userId || typeof _sb === "undefined") return;

    try {
      await _sb
        .from("notifications")
        .update({ read: true })
        .eq("user_id", userId)
        .eq("read", false);

      this.list.forEach(function(n) { n.read = true; });
      this.unreadCount = 0;
      this.updateBellBadge();

      App.toast("success", "Tudo limpo! ✅", "Todas marcadas como lidas");
    } catch (e) {
      console.error("[NOTIF] Erro:", e);
    }
  },

  // ═══════════════════════════════════════
  //  DELETA NOTIFICAÇÃO
  // ═══════════════════════════════════════

  deleteNotif: async function(notifId) {
    if (typeof _sb === "undefined") return;

    try {
      await _sb
        .from("notifications")
        .delete()
        .eq("id", notifId);

      // Remove da lista local
      this.list = this.list.filter(function(n) { return n.id !== notifId; });

      // Re-renderiza
      if (this.isOpen) this.renderDropdownList();
      this.renderPageList();
    } catch (e) {
      console.error("[NOTIF] Erro ao deletar:", e);
    }
  },

  // ═══════════════════════════════════════
  //  ATUALIZA BADGE DO SININHO
  // ═══════════════════════════════════════

  updateBellBadge: function() {
    var badge = document.getElementById("notif-badge");
    var bell = document.getElementById("notif-bell");

    if (badge) {
      if (this.unreadCount > 0) {
        badge.textContent = this.unreadCount > 99 ? "99+" : this.unreadCount;
        badge.classList.remove("hidden");
        badge.style.animation = "none";
        badge.offsetHeight; // reflow
        badge.style.animation = "";
      } else {
        badge.classList.add("hidden");
      }
    }

    if (bell) {
      if (this.unreadCount > 0) {
        bell.classList.add("has-unread");
      } else {
        bell.classList.remove("has-unread");
      }
    }
  },

  // ═══════════════════════════════════════
  //  TOGGLE DROPDOWN
  // ═══════════════════════════════════════

  toggleDropdown: async function() {
    if (this.isOpen) {
      this.closeDropdown();
    } else {
      await this.openDropdown();
    }
  },

  openDropdown: async function() {
    var dropdown = document.getElementById("notif-dropdown");
    if (!dropdown) return;

    this.isOpen = true;
    dropdown.classList.add("open");

    // Carrega notificações
    await this.loadNotifications(15);
    this.renderDropdownList();
  },

  closeDropdown: function() {
    var dropdown = document.getElementById("notif-dropdown");
    if (dropdown) dropdown.classList.remove("open");
    this.isOpen = false;
  },

  // ═══════════════════════════════════════
  //  RENDER DROPDOWN LIST
  // ═══════════════════════════════════════

  renderDropdownList: function() {
    var container = document.getElementById("notif-dropdown-list");
    if (!container) return;

    if (this.list.length === 0) {
      container.innerHTML = `
        <div class="notif-empty" style="padding:40px 20px;">
          <div class="notif-empty-icon">🔔</div>
          <div class="notif-empty-title">Tudo tranquilo!</div>
          <div class="notif-empty-msg">Nenhuma notificação ainda</div>
        </div>
      `;
      return;
    }

    var self = this;
    container.innerHTML = this.list.map(function(n) {
      return self.renderNotifItem(n);
    }).join("");

    // Atualiza header count
    var countEl = document.getElementById("notif-header-count");
    if (countEl) {
      countEl.textContent = this.unreadCount > 0 ? this.unreadCount : "";
      countEl.style.display = this.unreadCount > 0 ? "" : "none";
    }
  },

  // ═══════════════════════════════════════
  //  RENDER UM ITEM DE NOTIFICAÇÃO
  // ═══════════════════════════════════════

  renderNotifItem: function(n) {
    var typeInfo = this.types[n.type] || this.types.system;
    var isUnread = !n.read;
    var timeAgo = (typeof Utils !== "undefined" && Utils.timeAgo) ? Utils.timeAgo(n.created_at) : "";

    // Avatar ou ícone
    var avatarHTML = "";
    if (n.from_user && n.from_user.avatar) {
      var avatarSrc = n.from_user.avatar.startsWith("data:") ? n.from_user.avatar : (Utils.safeImage ? Utils.safeImage(n.from_user.avatar) : n.from_user.avatar);
      avatarHTML = '<div class="notif-avatar"><img src="' + avatarSrc + '" alt=""></div>';
    } else if (n.from_user) {
      var seed = (n.from_user.name || n.from_user.id || "user").replace(/\s/g, "");
      avatarHTML = '<div class="notif-avatar"><img src="https://api.dicebear.com/9.x/adventurer/svg?seed=' + seed + '" alt=""></div>';
    } else {
      avatarHTML = '<div class="notif-avatar-icon notif-type-' + typeInfo.color + '"><i class="ph ph-' + typeInfo.icon + '"></i></div>';
    }

    // Texto
    var fromName = n.from_user ? (n.from_user.name || "Alguém") : "";
    var textHTML = n.message || "";
    if (fromName && textHTML.indexOf(fromName) === -1) {
      textHTML = '<strong>' + (typeof Utils !== "undefined" ? Utils.escapeHtml(fromName) : fromName) + '</strong> ' + textHTML;
    }

    return `
      <div class="notif-item ${isUnread ? "unread" : ""}" onclick="Notifications.onClickNotif('${n.id}', '${n.link || ""}')">
        ${avatarHTML}
        <div class="notif-content">
          <div class="notif-text">${textHTML}</div>
          <div class="notif-time">${timeAgo}</div>
        </div>
        <button class="notif-delete" onclick="event.stopPropagation(); Notifications.deleteNotif('${n.id}')">
          <i class="ph ph-x"></i>
        </button>
      </div>
    `;
  },

  // ═══════════════════════════════════════
  //  CLICK NA NOTIFICAÇÃO
  // ═══════════════════════════════════════

  onClickNotif: function(notifId, link) {
    // Marca como lida
    this.markAsRead(notifId);

    // Navega se tiver link
    if (link) {
      window.location.hash = link;
    }

    // Fecha dropdown
    this.closeDropdown();
  },

  // ═══════════════════════════════════════
  //  HTML DO SININHO (pra colocar na topbar)
  // ═══════════════════════════════════════

  renderBellHTML: function() {
    return `
      <div style="position:relative;">
        <div class="notif-bell" id="notif-bell" onclick="Notifications.toggleDropdown()">
          <i class="ph ph-bell" style="font-size: 20px;"></i>
          <span class="notif-badge hidden" id="notif-badge">0</span>
        </div>

        <!-- DROPDOWN -->
        <div class="notif-dropdown" id="notif-dropdown">
          <div class="notif-dropdown-header">
            <div class="notif-dropdown-title">
              <i class="ph ph-bell" style="color: #FF5C4D;"></i>
              Notificações
              <span class="count" id="notif-header-count" style="display:none;">0</span>
            </div>
            <button class="notif-mark-all" onclick="Notifications.markAllAsRead(); Notifications.renderDropdownList();">
              Marcar todas lidas
            </button>
          </div>
          <div class="notif-dropdown-list" id="notif-dropdown-list">
            <div style="text-align:center;padding:30px;">
              <div style="font-size:13px;color:rgba(244,237,224,0.3);">Carregando...</div>
            </div>
          </div>
          <div class="notif-dropdown-footer">
            <a href="#/notifications" class="notif-view-all" onclick="Notifications.closeDropdown();">
              Ver todas <i class="ph ph-arrow-right"></i>
            </a>
          </div>
        </div>
      </div>
    `;
  },

  // ═══════════════════════════════════════
  //  HELPERS — Criam notificações automáticas
  // ═══════════════════════════════════════

  notifyNewFollower: async function(targetUserId, fromUserId, fromName) {
    if (targetUserId === fromUserId) return;
    await this.create({
      user_id: targetUserId,
      from_user_id: fromUserId,
      type: "follower",
      title: "Novo seguidor",
      message: "começou a seguir você",
      link: "#/user/" + fromUserId,
    });
  },

  notifyLike: async function(targetUserId, fromUserId, fromName, postId) {
    if (targetUserId === fromUserId) return;
    await this.create({
      user_id: targetUserId,
      from_user_id: fromUserId,
      type: "like",
      title: "Nova curtida",
      message: "curtiu sua publicação",
      link: "#/post/" + postId,
    });
  },

  notifyComment: async function(targetUserId, fromUserId, fromName, postId) {
    if (targetUserId === fromUserId) return;
    await this.create({
      user_id: targetUserId,
      from_user_id: fromUserId,
      type: "comment",
      title: "Novo comentário",
      message: "comentou na sua publicação",
      link: "#/post/" + postId,
    });
  },

  notifyNewChapter: async function(followerIds, authorId, workTitle, workId, chapterNumber) {
    var self = this;
    followerIds.forEach(async function(followerId) {
      if (followerId === authorId) return;
      await self.create({
        user_id: followerId,
        from_user_id: authorId,
        type: "chapter",
        title: "Novo capítulo",
        message: "publicou o capítulo " + chapterNumber + " de <strong>" + workTitle + "</strong>",
        link: "#/work/" + workId,
      });
    });
  },

  notifyLevelUp: async function(userId, newLevel) {
    await this.create({
      user_id: userId,
      type: "level",
      title: "Subiu de nível!",
      message: "Parabéns! Você chegou ao <strong>Nível " + newLevel + "</strong> 🎉",
      link: "#/profile",
    });
  },

  notifyShopPurchase: async function(userId, itemName) {
    await this.create({
      user_id: userId,
      type: "shop",
      title: "Compra realizada",
      message: "Você adquiriu <strong>" + itemName + "</strong>! Equipe no seu perfil.",
      link: "#/profile",
    });
  },

  notifyWelcome: async function(userId, userName) {
    await this.create({
      user_id: userId,
      type: "system",
      title: "Bem-vindo!",
      message: "Bem-vindo ao BR-GEEK, <strong>" + userName + "</strong>! Explore a comunidade geek 🎮",
      link: "#/home",
    });
  },

  // ═══════════════════════════════════════
  //  PÁGINA COMPLETA DE NOTIFICAÇÕES
  // ═══════════════════════════════════════

  renderPage: function() {
    return `
      <div class="notif-page">
        <div class="notif-page-header">
          <div class="notif-page-title">
            <i class="ph ph-bell" style="color: #FF5C4D; font-size: 28px;"></i>
            Notificações
          </div>
          <div class="notif-page-actions">
            <button onclick="Notifications.markAllAsRead(); Notifications.renderPageList();"
              style="padding: 8px 16px; border-radius: 10px; background: rgba(255,92,77,0.1); border: 1px solid rgba(255,92,77,0.2); color: #FF5C4D; font-size: 12px; font-weight: 700; cursor: pointer; font-family: var(--font-display);">
              <i class="ph ph-checks"></i> Marcar todas
            </button>
          </div>
        </div>

        <!-- FILTROS -->
        <div class="notif-page-filters">
          <button class="notif-filter-btn active" data-filter="all" onclick="Notifications.filterPage('all')">
            <i class="ph ph-bell"></i> Todas
          </button>
          <button class="notif-filter-btn" data-filter="follower" onclick="Notifications.filterPage('follower')">
            <i class="ph ph-user-plus"></i> Seguidores
          </button>
          <button class="notif-filter-btn" data-filter="like" onclick="Notifications.filterPage('like')">
            <i class="ph ph-heart"></i> Curtidas
          </button>
          <button class="notif-filter-btn" data-filter="comment" onclick="Notifications.filterPage('comment')">
            <i class="ph ph-chat-circle"></i> Comentários
          </button>
          <button class="notif-filter-btn" data-filter="chapter" onclick="Notifications.filterPage('chapter')">
            <i class="ph ph-book-open"></i> Capítulos
          </button>
          <button class="notif-filter-btn" data-filter="system" onclick="Notifications.filterPage('system')">
            <i class="ph ph-gear"></i> Sistema
          </button>
          <button class="notif-filter-btn" data-filter="unread" onclick="Notifications.filterPage('unread')">
            <i class="ph ph-circle"></i> Não lidas
          </button>
        </div>

        <!-- LISTA -->
        <div class="notif-page-list" id="notif-page-list">
          <div style="text-align:center;padding:40px;">
            <div style="font-size:13px;color:rgba(244,237,224,0.3);">Carregando...</div>
          </div>
        </div>
      </div>
    `;
  },

  initPage: async function() {
    await this.loadNotifications(50);
    this.renderPageList();
  },

  filterPage: function(filter) {
    this.currentFilter = filter;

    document.querySelectorAll(".notif-filter-btn").forEach(function(btn) {
      btn.classList.toggle("active", btn.dataset.filter === filter);
    });

    this.renderPageList();
  },
    // ═══ RENDER SINO (compatibilidade com app.js) ═══
  renderBellHTML: function() {
    return `
      <div style="position:relative;">
        <div class="notif-bell" id="notif-bell" onclick="Notifications.toggleDropdown()">
          <i class="ph ph-bell" style="font-size: 20px;"></i>
          <span class="notif-badge hidden" id="notif-badge">0</span>
        </div>
        <div class="notif-dropdown" id="notif-dropdown">
          <div class="notif-dropdown-header">
            <div class="notif-dropdown-title">
              <i class="ph ph-bell" style="color: #FF5C4D;"></i>
              Notificações
              <span class="count" id="notif-header-count" style="display:none;">0</span>
            </div>
            <button class="notif-mark-all" onclick="Notifications.markAllAsRead(); Notifications.renderDropdownList();">
              Marcar todas lidas
            </button>
          </div>
          <div class="notif-dropdown-list" id="notif-dropdown-list">
            <div style="text-align:center;padding:30px;">
              <div style="font-size:13px;color:rgba(244,237,224,0.3);">Carregando...</div>
            </div>
          </div>
          <div class="notif-dropdown-footer">
            <a href="#/notifications" class="notif-view-all" onclick="Notifications.closeDropdown();">
              Ver todas <i class="ph ph-arrow-right"></i>
            </a>
          </div>
        </div>
      </div>
    `;
  },

  renderPageList: function() {
    var container = document.getElementById("notif-page-list");
    if (!container) return;

    var filtered = this.list;

    if (this.currentFilter === "unread") {
      filtered = this.list.filter(function(n) { return !n.read; });
    } else if (this.currentFilter !== "all") {
      filtered = this.list.filter(function(n) { return n.type === Notifications.currentFilter; });
    }

    if (filtered.length === 0) {
      container.innerHTML = `
        <div class="notif-empty">
          <div class="notif-empty-icon">🔔</div>
          <div class="notif-empty-title">Nada por aqui</div>
          <div class="notif-empty-msg">${this.currentFilter === "unread" ? "Todas as notificações foram lidas!" : "Nenhuma notificação nesta categoria"}</div>
        </div>
      `;
      return;
    }

    var self = this;
    container.innerHTML = filtered.map(function(n) {
      return self.renderNotifItem(n);
    }).join("");
  },
};



// ═══ PÁGINA DE NOTIFICAÇÕES (pro router) ═══
const NotificationsPage = {
  render: function() {
    return Notifications.renderPage();
  },
  init: async function() {
    await Notifications.initPage();
  },
};