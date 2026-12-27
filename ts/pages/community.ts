// ═══════════════════════════════════════════
//  BR-GEEK — community (TypeScript)
//  Convertido automaticamente de community.js
// ═══════════════════════════════════════════
/// <reference path="../types/global.d.ts" />

// ═══════════════════════════════════════════
//  BR-GEEK — COMMUNITY PAGE
// ═══════════════════════════════════════════

// @ts-check
const CommunityPage: Record<string, any> = {
  communities: [],
  activeTab: "discover",

  render() {
    return `
      <div class="community-page">
        <!-- HEADER -->
        <div class="community-header animate-fade-up">
          <div>
            <h1 class="community-title">👥 Comunidade</h1>
            <p class="community-subtitle">
              Conecte-se com outros fãs e compartilhe paixões
            </p>
          </div>
          <button class="btn btn-primary" onclick="CommunityPage.showCreateModal()">
            <i class="ph ph-plus"></i> Criar Comunidade
          </button>
        </div>

        <!-- TABS -->
        <div class="community-tabs animate-fade-up stagger-1">
          <button class="community-tab active" data-tab="discover" onclick="CommunityPage.switchTab('discover')">
            <i class="ph ph-compass"></i> Descobrir
          </button>
          <button class="community-tab" data-tab="joined" onclick="CommunityPage.switchTab('joined')">
            <i class="ph ph-check-circle"></i> Minhas
          </button>
          <button class="community-tab" data-tab="trending" onclick="CommunityPage.switchTab('trending')">
            <i class="ph ph-fire"></i> Trending
          </button>
        </div>

        <!-- CONTENT -->
        <div id="community-content" class="animate-fade-up stagger-2">
          <!-- Rendered by JS -->
        </div>
      </div>
    `;
  },

  async init() {
    this.loadCommunities();
  },

  async loadCommunities() {
    const container = document.getElementById("community-content");
    if (!container) return;

    container.innerHTML = `
      <div class="community-grid">
        ${Array.from({ length: 6 }, () => `
          <div class="skeleton" style="height: 260px; border-radius: 16px;"></div>
        `).join("")}
      </div>
    `;

    this.communities = await Api.getCommunities(12);

    if (this.communities.length === 0) {
      this.communities = this.getDemoCommunities();
    }

    this.renderGrid(this.communities);
  },

  getDemoCommunities() {
    return [
      { id: "1", name: "Mangá Brasil", description: "O maior grupo de fãs de mangá do Brasil! Discussões, reviews e recomendações.", members_count: 12500, banner: "", icon: "", category: "manga" },
      { id: "2", name: "HQs & Comics", description: "Marvel, DC, indie e tudo sobre quadrinhos.", members_count: 8200, banner: "", icon: "", category: "hq" },
      { id: "3", name: "Webtoon Lovers", description: "Os melhores webtoons da Coreia e do mundo!", members_count: 6800, banner: "", icon: "", category: "webtoon" },
      { id: "4", name: "Anime Night", description: "Assista, discorra e maratone com a comunidade.", members_count: 15000, banner: "", icon: "", category: "anime" },
      { id: "5", name: "Arte & Fanart", description: "Compartilhe suas artes e receba feedback!", members_count: 4200, banner: "", icon: "", category: "art" },
      { id: "6", name: "Cosplay Brasil", description: "Cosplays, dicas de confecção e eventos.", members_count: 3800, banner: "", icon: "", category: "cosplay" },
    ];
  },

  renderGrid(communities) {
    const container = document.getElementById("community-content");
    if (!container) return;

    if (communities.length === 0) {
      container.innerHTML = Components.emptyState({
        emoji: "👥",
        title: "Nenhuma comunidade",
        message: "Seja o primeiro a criar uma comunidade!",
        action: { href: "#", label: "Criar comunidade" },
      });
      return;
    }

    container.innerHTML = `
      <div class="community-grid">
        ${communities.map((comm, i) => `
          <div
            class="community-card animate-fade-up"
            style="animation-delay: ${i * 0.06}s;"
            onclick="CommunityPage.openCommunity('${comm.id}')"
          >
            ${comm.banner
              ? `<img src="${Utils.safeImage(comm.banner)}" alt="" class="community-card-banner">`
              : `<div class="community-card-banner-gradient"></div>`
            }
            <div class="community-card-body">
              <div class="community-card-icon">
                ${comm.icon
                  ? `<img src="${Utils.safeImage(comm.icon)}" alt="">`
                  : `<i class="ph ph-users" style="font-size: 24px; color: var(--accent);"></i>`
                }
              </div>
              <div class="community-card-name">${Utils.escapeHtml(comm.name)}</div>
              <div class="community-card-desc">${Utils.escapeHtml(comm.description)}</div>
              <div class="community-card-meta">
                <div class="community-card-members">
                  <i class="ph ph-users" style="font-size: 14px;"></i>
                  ${Utils.formatCount(comm.members_count)} membros
                </div>
                <button
                  class="community-card-join"
                  onclick="event.stopPropagation(); CommunityPage.toggleJoin(this)"
                >
                  Entrar
                </button>
              </div>
            </div>
          </div>
        `).join("")}
      </div>
    `;
  },

  switchTab(tab) {
    this.activeTab = tab;

    document.querySelectorAll(".community-tab").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.tab === tab);
    });

    if (tab === "discover") {
      this.renderGrid(this.communities);
    } else if (tab === "joined") {
      const joined = this.communities.slice(0, 2);
      if (joined.length === 0) {
        document.getElementById("community-content").innerHTML = Components.emptyState({
          emoji: "👥",
          title: "Você não entrou em nenhuma",
          message: "Explore comunidades e participe de discussões!",
        });
      } else {
        this.renderGrid(joined);
      }
    } else {
      const trending = [...this.communities].sort((a, b) => b.members_count - a.members_count);
      this.renderGrid(trending.slice(0, 4));
    }
  },

  toggleJoin(btn) {
    const isJoined = btn.classList.contains("joined");
    btn.classList.toggle("joined");
    btn.textContent = isJoined ? "Entrar" : "Membro ✓";
    App.toast("success", isJoined ? "Saiu da comunidade" : "Bem-vindo!", isJoined ? "" : "Você agora é membro!");
  },

  openCommunity(id) {
    window.location.hash = `#/community/${id}`;
  },

  showCreateModal() {
    App.openModal(`
      <h3 style="font-size: var(--fs-lg); font-weight: 900; margin-bottom: 20px;">
        Criar Comunidade
      </h3>
      <div class="create-field" style="margin-bottom: 16px;">
        <div class="create-field-label">Nome</div>
        <input type="text" id="new-community-name" placeholder="Nome da comunidade" class="input">
      </div>
      <div class="create-field" style="margin-bottom: 16px;">
        <div class="create-field-label">Descrição</div>
        <textarea id="new-community-desc" placeholder="Sobre o que é a comunidade?" class="input"></textarea>
      </div>
      <div style="display: flex; gap: 12px;">
        <button class="btn btn-secondary" style="flex: 1;" onclick="App.closeModal()">
          Cancelar
        </button>
        <button class="btn btn-primary" style="flex: 1;" onclick="CommunityPage.createCommunity()">
          Criar
        </button>
      </div>
    `);
  },

  createCommunity() {
    const name = document.getElementById("new-community-name")?.value?.trim();
    if (!name) {
      App.toast("error", "Erro", "Dê um nome à comunidade");
      return;
    }

    App.closeModal();
    App.toast("success", "Comunidade criada! 🎉", `"${name}" está no ar!`);
  },
};

// ═══════════════════════════════════════════
//  BR-GEEK — COMMUNITY DETAIL (feed + posts)
// ═══════════════════════════════════════════

// @ts-check
const CommunityDetailPage: Record<string, any> = {
  community: null,

  render(id) {
    return `
      <div class="community-page">
        <!-- BANNER -->
        <div class="community-detail-banner animate-fade-up">
          <div class="community-card-banner-gradient" style="width: 100%; height: 100%;"></div>
          <div class="community-detail-banner-overlay"></div>
        </div>

        <!-- INFO -->
        <div class="community-detail-info animate-fade-up stagger-1">
          <div class="community-detail-icon">
            <div style="width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; background: var(--accent-light);">
              <i class="ph ph-users" style="font-size: 36px; color: var(--accent);"></i>
            </div>
          </div>
          <div style="flex: 1;">
            <h1 class="community-detail-name">Comunidade</h1>
            <p class="community-detail-desc">
              Comunidade do BR-GEEK — participe das discussões!
            </p>
          </div>
          <button class="btn btn-primary" onclick="this.textContent='Membro ✓'; (this as HTMLElement).style.background ='var(--green)'">
            <i class="ph ph-plus"></i> Entrar
          </button>
        </div>

        <!-- TABS -->
        <div class="community-tabs animate-fade-up stagger-2">
          <button class="community-tab active">
            <i class="ph ph-chat-circle"></i> Posts
          </button>
          <button class="community-tab">
            <i class="ph ph-users"></i> Membros
          </button>
          <button class="community-tab">
            <i class="ph ph-info"></i> Sobre
          </button>
        </div>

        <!-- POSTS -->
        <div class="animate-fade-up stagger-3">
          ${this.renderPostFeed()}
        </div>
      </div>
    `;
  },

  renderPostFeed() {
    return `
      <!-- New post -->
      <div class="post-card" style="margin-bottom: 16px;">
        <div style="display: flex; gap: 12px;">
          <div class="post-avatar">
            <img src="assets/images/placeholder.svg" alt="">
          </div>
          <input
            class="comment-input"
            placeholder="Compartilhe algo com a comunidade..."
            style="flex: 1;"
            onkeydown="if(event.key==='Enter'){ App.toast('success','Post publicado!',''); this.value=''; }"
          >
          <button class="comment-send" onclick="App.toast('success','Post publicado!','')">
            <i class="ph ph-paper-plane-tilt"></i>
          </button>
        </div>
      </div>

      <!-- Posts -->
      ${[
        {
          id: "1",
          author: "MangáFan_BR",
          avatar: "",
          time: "2h",
          content: "Alguém mais achou o último capítulo de One Piece incrível? 🔥 As reviravoltas estão de outro nível!",
          likes: 42,
          comments: 12,
          liked: false,
        },
        {
          id: "2",
          author: "ArtistaJoao",
          avatar: "",
          time: "5h",
          content: "Terminei essa fanart do Goku! O que acham? 🎨",
          likes: 87,
          comments: 23,
          liked: true,
        },
        {
          id: "3",
          author: "WebtoonLover",
          avatar: "",
          time: "1d",
          content: "Recomendação: leiam 'Solo Leveling' se ainda não leram. É simplesmente o melhor manhwa que já li! 📚",
          likes: 156,
          comments: 45,
          liked: false,
        },
      ].map((post, i) => `
        <div class="post-card animate-fade-up" style="animation-delay: ${i * 0.1}s;">
          <div class="post-header">
            <div class="post-avatar">
              <img src="${Utils.safeImage(post.avatar)}" alt="">
            </div>
            <div>
              <div class="post-author-name">${Utils.escapeHtml(post.author)}</div>
              <div class="post-time">${post.time} atrás</div>
            </div>
            <div class="post-more">
              <i class="ph ph-dots-three"></i>
            </div>
          </div>

          <div class="post-content">${Utils.escapeHtml(post.content)}</div>

          <div class="post-actions">
            <button class="post-action-btn ${post.liked ? "liked" : ""}" onclick="CommunityDetailPage.toggleLike(this, ${post.likes})">
              <i class="ph ph-heart${post.liked ? "-fill" : ""}"></i>
              <span>${post.likes}</span>
            </button>
            <button class="post-action-btn" onclick="CommunityDetailPage.toggleComments('${post.id}')">
              <i class="ph ph-chat-circle"></i>
              <span>${post.comments}</span>
            </button>
            <button class="post-action-btn" onclick="App.toast('info','Link copiado!','')">
              <i class="ph ph-share-network"></i>
              <span>Compartilhar</span>
            </button>
          </div>

          <!-- Comments -->
          <div class="post-comments hidden" id="comments-${post.id}">
            <div class="comment-input-wrap">
              <div class="comment-avatar" style="width: 32px; height: 32px; border-radius: 50%; overflow: hidden;">
                <img src="assets/images/placeholder.svg" alt="" style="width: 100%; height: 100%;">
              </div>
              <input
                class="comment-input"
                placeholder="Escreva um comentário..."
                onkeydown="if(event.key==='Enter'){ CommunityDetailPage.addComment('${post.id}', this); }"
              >
              <button class="comment-send" onclick="CommunityDetailPage.addComment('${post.id}', this.previousElementSibling)">
                <i class="ph ph-paper-plane-tilt"></i>
              </button>
            </div>

            <div class="comment-item">
              <div class="comment-avatar">
                <img src="assets/images/placeholder.svg" alt="">
              </div>
              <div class="comment-body">
                <div class="comment-author">OtakuBR</div>
                <div class="comment-text">Concordo demais! 🔥</div>
                <div class="comment-time">1h atrás</div>
              </div>
            </div>

            <div class="comment-item">
              <div class="comment-avatar">
                <img src="assets/images/placeholder.svg" alt="">
              </div>
              <div class="comment-body">
                <div class="comment-author">LeitorXP</div>
                <div class="comment-text">Melhor capítulo do ano, sem dúvidas!</div>
                <div class="comment-time">3h atrás</div>
              </div>
            </div>
          </div>
        </div>
      `).join("")}
    `;
  },

  toggleLike(btn, count) {
    const isLiked = btn.classList.contains("liked");
    btn.classList.toggle("liked");

    const icon = btn.querySelector("i");
    const span = btn.querySelector("span");

    if (isLiked) {
      icon.className = "ph ph-heart";
      span.textContent = count;
    } else {
      icon.className = "ph ph-heart-fill";
      span.textContent = count + 1;
    }
  },

  toggleComments(postId) {
    const comments = document.getElementById(`comments-${postId}`);
    if (comments) {
      comments.classList.toggle("hidden");
    }
  },

  addComment(postId, input) {
    const text = input?.value?.trim();
    if (!text) return;

    const commentsEl = document.getElementById(`comments-${postId}`);
    if (commentsEl) {
      const newComment = document.createElement("div");
      newComment.className = "comment-item animate-fade-up";
      newComment.innerHTML = `
        <div class="comment-avatar">
          <img src="assets/images/placeholder.svg" alt="">
        </div>
        <div class="comment-body">
          <div class="comment-author">Você</div>
          <div class="comment-text">${Utils.escapeHtml(text)}</div>
          <div class="comment-time">Agora</div>
        </div>
      `;
      commentsEl.appendChild(newComment);
    }

    (input as HTMLInputElement).value = "";
    App.toast("success", "Comentário enviado!", "");
  },
};