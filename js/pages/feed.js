// ═══════════════════════════════════════════
//  BR-GEEK — SOCIAL FEED (banco real + vídeos + molduras)
// ═══════════════════════════════════════════

const FeedPage = {
  posts: [],
  videoPosts: [],
  activeFilter: "all",
  activeTab: "feed",
  userProfile: null,

  render() {

    // No início do render do Feed, ANTES dos posts:
var storiesHTML = Stories.renderFeedStoriesBar();

// Cola isso antes do feed de posts:
var html = `
  <div style="max-width:600px;margin:0 auto;">
    ${storiesHTML}
    <!-- ... resto do feed (criar post, posts list...) ... -->
  </div>
`;

// DEPOIS de renderizar, carrega os stories:
setTimeout(function() {
  Stories.loadFeedStories();
}, 300);
    return `
      <div style="max-width: 680px; margin: 0 auto;">
        <!-- HEADER -->
        <div class="animate-fade-up" style="margin-bottom: 24px;">
          <h1 style="font-size: var(--fs-2xl); font-weight: 900; letter-spacing: -1px;">
            📰 Feed
          </h1>
          <p style="color: var(--text-muted); margin-top: 4px; font-size: var(--fs-sm);">
            Veja o que a comunidade está compartilhando
          </p>
        </div>

        <!-- TABS: FEED / VÍDEOS -->
        <div class="animate-fade-up stagger-1" style="display: flex; gap: 0; margin-bottom: 24px; border-bottom: 1px solid var(--border);">
          <button
            class="feed-tab active"
            data-tab="feed"
            onclick="FeedPage.switchTab('feed')"
            style="padding: 12px 24px; border: none; border-bottom: 2px solid var(--accent); background: none; color: var(--accent); font-family: var(--font-display); font-size: var(--fs-sm); font-weight: 800; cursor: pointer; display: flex; align-items: center; gap: 8px;"
          >
            <i class="ph ph-newspaper"></i> Feed
          </button>
          <button
            class="feed-tab"
            data-tab="videos"
            onclick="FeedPage.switchTab('videos')"
            style="padding: 12px 24px; border: none; border-bottom: 2px solid transparent; background: none; color: var(--text-muted); font-family: var(--font-display); font-size: var(--fs-sm); font-weight: 800; cursor: pointer; display: flex; align-items: center; gap: 8px;"
          >
            <i class="ph ph-play-circle"></i> Vídeos
          </button>
        </div>

        <!-- COMPOSER (só no feed) -->
        <div id="feed-composer" class="animate-fade-up stagger-2" style="background: var(--bg-secondary); border: 1px solid var(--border); border-radius: var(--radius-xl); padding: 20px; margin-bottom: 24px;">
          <div style="display: flex; gap: 14px;">
            <!-- ✅ AVATAR COM MOLDURA -->
            <div style="flex-shrink: 0;">
              ${renderFramedAvatar(
                localStorage.getItem("brgeek_user_avatar") || "https://api.dicebear.com/9.x/adventurer/svg?seed=geek",
                getEquippedFrame(),
                44
              )}
            </div>
            <div style="flex: 1;">
              <textarea
                id="feed-compose"
                placeholder="O que você está pensando? Cole um link de vídeo (YouTube, TikTok, mp4) para postar vídeo!"
                style="width: 100%; min-height: 60px; background: var(--bg-surface); border: 1px solid var(--border); border-radius: var(--radius-md); padding: 14px 16px; color: var(--text-primary); font-family: var(--font-display); font-size: var(--fs-sm); resize: none; outline: none; transition: border-color 0.2s;"
                onfocus="this.style.borderColor='var(--accent)'"
                onblur="this.style.borderColor='var(--border)'"
              ></textarea>
              <div style="display: flex; align-items: center; gap: 8px; margin-top: 10px;">
                <button class="btn btn-ghost btn-sm" onclick="FeedPage.attachImage()">
                  <i class="ph ph-image"></i> Imagem
                </button>
                <button class="btn btn-ghost btn-sm" onclick="FeedPage.attachVideo()">
                  <i class="ph ph-video-camera"></i> Vídeo
                </button>
                <button
                  class="btn btn-primary btn-sm"
                  style="margin-left: auto;"
                  onclick="FeedPage.publishPost()"
                >
                  <i class="ph ph-paper-plane-tilt"></i> Publicar
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- FILTERS (só no feed) -->
        <div id="feed-filters" class="animate-fade-up stagger-3" style="display: flex; gap: 8px; margin-bottom: 24px; overflow-x: auto;">
          ${[
            { key: "all", label: "Tudo", icon: "squares-four" },
            { key: "following", label: "Seguindo", icon: "users" },
            { key: "trending", label: "Em alta", icon: "fire" },
            { key: "recent", label: "Recentes", icon: "clock" },
          ].map((f) => `
            <button
              class="feed-filter-btn ${f.key === "all" ? "active" : ""}"
              data-filter="${f.key}"
              onclick="FeedPage.setFilter('${f.key}')"
              style="display: flex; align-items: center; gap: 6px; padding: 8px 18px; border-radius: var(--radius-full); border: 1.5px solid ${f.key === "all" ? "var(--accent)" : "var(--border)"}; background: ${f.key === "all" ? "var(--accent-light)" : "var(--bg-surface)"}; color: ${f.key === "all" ? "var(--accent)" : "var(--text-muted)"}; font-size: var(--fs-xs); font-weight: 700; cursor: pointer; white-space: nowrap;"
            >
              <i class="ph ph-${f.icon}" style="font-size: 14px;"></i>
              ${f.label}
            </button>
          `).join("")}
        </div>

        <!-- POSTS -->
        <div id="feed-posts"></div>
      </div>
    `;
  },

  async init() {
    const userId = Api.getUserId();
    if (userId) {
      this.userProfile = await Api.getProfile(userId);
    }
    this.loadPosts();
  },

  // ═══ TAB SWITCH ═══
  switchTab(tab) {
    this.activeTab = tab;

    document.querySelectorAll(".feed-tab").forEach((btn) => {
      const isActive = btn.dataset.tab === tab;
      btn.style.borderBottomColor = isActive ? "var(--accent)" : "transparent";
      btn.style.color = isActive ? "var(--accent)" : "var(--text-muted)";
    });

    const composer = document.getElementById("feed-composer");
    const filters = document.getElementById("feed-filters");

    if (tab === "videos") {
      if (composer) composer.style.display = "none";
      if (filters) filters.style.display = "none";
      this.loadVideos();
    } else {
      if (composer) composer.style.display = "block";
      if (filters) filters.style.display = "flex";
      this.loadPosts();
    }
  },

  

  // ═══ LOAD POSTS ═══
  async loadPosts() {
    const container = document.getElementById("feed-posts");
    if (!container) return;

    container.innerHTML = Array.from({ length: 3 }, () => `
      <div class="card" style="padding: 20px; margin-bottom: 16px; border-radius: var(--radius-xl);">
        <div style="display: flex; gap: 12px; margin-bottom: 14px;">
          <div class="skeleton" style="width: 42px; height: 42px; border-radius: 50%;"></div>
          <div style="flex: 1; gap: 6px; display: flex; flex-direction: column;">
            <div class="skeleton" style="width: 120px; height: 14px;"></div>
            <div class="skeleton" style="width: 80px; height: 10px;"></div>
          </div>
        </div>
        <div class="skeleton" style="width: 100%; height: 120px; margin-bottom: 14px;"></div>
        <div class="skeleton" style="width: 60%; height: 12px;"></div>
      </div>
    `).join("");

    try {
      const { data: posts, error } = await _sb
        .from("posts")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(50);

      if (error) {
        console.error("[FEED] Erro posts:", error.message);
        this.posts = [];
      } else {
        this.posts = posts || [];
      }

      await this.loadPostInteractions();

            // Busca equipped_frame dos autores
      var authorIds = [...new Set(this.posts.map(function(p) { return p.user_id; }))];
      if (authorIds.length > 0) {
        try {
          var profilesResult = await _sb
            .from("profiles")
            .select("id, equipped_frame")
            .in("id", authorIds);

          var frameMap = {};
          (profilesResult.data || []).forEach(function(p) {
            frameMap[p.id] = p.equipped_frame || "";
          });

          this.posts = this.posts.map(function(post) {
            post.equipped_frame = frameMap[post.user_id] || "";
            return post;
          });
        } catch (e) {
          console.error("[FEED] Erro frames:", e);
        }
      }

      if (this.posts.length === 0) {
        this.renderEmptyFeed();
        return;
      }

      this.renderPosts(this.posts);

    } catch (e) {
      console.error("[FEED] Exceção:", e);
      this.renderEmptyFeed();
    }
  },

  async loadPostInteractions() {
    if (this.posts.length === 0) return;

    try {
      const postIds = this.posts.map((p) => p.id);

      const { data: likes } = await _sb
        .from("post_likes")
        .select("post_id, user_id")
        .in("post_id", postIds);

      const { data: comments } = await _sb
        .from("post_comments")
        .select("post_id, id")
        .in("post_id", postIds);

      const likesMap = {};
      (likes || []).forEach((l) => {
        likesMap[l.post_id] = likesMap[l.post_id] || { count: 0, userIds: [] };
        likesMap[l.post_id].count++;
        likesMap[l.post_id].userIds.push(l.user_id);
      });

      const commentsMap = {};
      (comments || []).forEach((c) => {
        commentsMap[c.post_id] = (commentsMap[c.post_id] || 0) + 1;
      });

      this.posts = this.posts.map((post) => ({
        ...post,
        likes: likesMap[post.id]?.count || 0,
        liked_by_me: likesMap[post.id]?.userIds?.includes(Api.getUserId()) || false,
        comments: commentsMap[post.id] || 0,
      }));

    } catch (e) {
      console.error("[FEED] Erro interações:", e);
    }
  },

  // ═══ LOAD VIDEOS ═══
  async loadVideos() {
    const container = document.getElementById("feed-posts");
    if (!container) return;

    container.innerHTML = `
      <div style="display: grid; gap: 16px;">
        ${Array.from({ length: 3 }, () => `
          <div class="skeleton" style="height: 300px; border-radius: 16px;"></div>
        `).join("")}
      </div>
    `;

    try {
      const { data: posts, error } = await _sb
        .from("posts")
        .select("*")
        .not("video_url", "is", null)
        .neq("video_url", "")
        .order("created_at", { ascending: false })
        .limit(30);

      if (error) {
        console.error("[FEED] Erro videos:", error.message);
        this.videoPosts = [];
      } else {
        this.videoPosts = posts || [];
      }

      await this.loadVideoInteractions();

      if (this.videoPosts.length === 0) {
        container.innerHTML = `
          <div style="text-align: center; padding: 60px;">
            <div style="font-size: 64px; margin-bottom: 16px;">🎬</div>
            <h2 style="font-size: var(--fs-xl); font-weight: 900; color: var(--text-primary); margin-bottom: 8px;">
              Nenhum vídeo ainda
            </h2>
            <p style="color: var(--text-muted); font-size: var(--fs-sm); margin-bottom: 24px;">
              Publique um post com link de vídeo (YouTube, TikTok, mp4) e ele vai aparecer aqui!
            </p>
            <button class="btn btn-primary" onclick="FeedPage.switchTab('feed')">
              <i class="ph ph-plus-circle"></i> Criar post com vídeo
            </button>
          </div>
        `;
        return;
      }

      this.renderVideoFeed(this.videoPosts);

    } catch (e) {
      console.error("[FEED] Exceção videos:", e);
    }
  },

  async loadVideoInteractions() {
    if (this.videoPosts.length === 0) return;

    try {
      const postIds = this.videoPosts.map((p) => p.id);

      const { data: likes } = await _sb
        .from("post_likes")
        .select("post_id, user_id")
        .in("post_id", postIds);

      const { data: comments } = await _sb
        .from("post_comments")
        .select("post_id, id")
        .in("post_id", postIds);

      const likesMap = {};
      (likes || []).forEach((l) => {
        likesMap[l.post_id] = likesMap[l.post_id] || { count: 0, userIds: [] };
        likesMap[l.post_id].count++;
        likesMap[l.post_id].userIds.push(l.user_id);
      });

      const commentsMap = {};
      (comments || []).forEach((c) => {
        commentsMap[c.post_id] = (commentsMap[c.post_id] || 0) + 1;
      });

      this.videoPosts = this.videoPosts.map((post) => ({
        ...post,
        likes: likesMap[post.id]?.count || 0,
        liked_by_me: likesMap[post.id]?.userIds?.includes(Api.getUserId()) || false,
        comments: commentsMap[post.id] || 0,
      }));

    } catch (e) {
      console.error("[FEED] Erro interações videos:", e);
    }
  },

  // ═══ RENDER VIDEO FEED ═══
  renderVideoFeed(posts) {
    const container = document.getElementById("feed-posts");
    if (!container) return;

    container.innerHTML = `
      <div style="display: grid; gap: 20px;">
        ${posts.map((post, i) => {
          const videoUrl = post.video_url || "";
          const isYouTube = videoUrl.includes("youtube.com") || videoUrl.includes("youtu.be");
          const isDirectVideo = /\.(mp4|webm|ogg|mov)(\?|$)/i.test(videoUrl);

          let videoHTML = "";

          if (isYouTube) {
            let ytId = "";
            if (videoUrl.includes("v=")) {
              ytId = videoUrl.split("v=")[1]?.split("&")[0];
            } else if (videoUrl.includes("youtu.be/")) {
              ytId = videoUrl.split("youtu.be/")[1]?.split("?")[0];
            }
            if (ytId) {
              videoHTML = `
                <div style="position: relative; padding-bottom: 56.25%; height: 0; border-radius: var(--radius-xl); overflow: hidden; background: #000;">
                  <iframe
                    src="https://www.youtube.com/embed/${ytId}"
                    style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: none;"
                    allowfullscreen
                  ></iframe>
                </div>
              `;
            }
          } else if (isDirectVideo) {
            videoHTML = `
              <div style="border-radius: var(--radius-xl); overflow: hidden; background: #000;">
                <video
                  src="${Utils.safeImage(videoUrl)}"
                  controls
                  preload="metadata"
                  style="width: 100%; max-height: 500px;"
                ></video>
              </div>
            `;
          } else {
            const isTikTok = videoUrl.includes("tiktok.com");
            const isInstagram = videoUrl.includes("instagram.com");
            const isTwitter = videoUrl.includes("twitter.com") || videoUrl.includes("x.com");

            videoHTML = `
              <a href="${videoUrl}" target="_blank" rel="noopener" style="display: block; border-radius: var(--radius-xl); overflow: hidden; background: var(--bg-surface); border: 1px solid var(--border);">
                <div style="position: relative; height: 350px; background: linear-gradient(135deg, #1a1a2e, #16213e); display: flex; align-items: center; justify-content: center;">
                  <div style="width: 80px; height: 80px; border-radius: 50%; background: rgba(255,255,255,0.15); display: flex; align-items: center; justify-content: center; backdrop-filter: blur(10px);">
                    <i class="ph ph-play" style="font-size: 36px; color: #fff;"></i>
                  </div>
                  <div style="position: absolute; bottom: 16px; left: 16px;">
                    <div style="background: rgba(0,0,0,0.6); border-radius: 8px; padding: 6px 14px; display: flex; align-items: center; gap: 8px;">
                      <i class="ph ph-link" style="font-size: 14px; color: #fff;"></i>
                      <span style="color: #fff; font-size: 12px; font-weight: 700;">
                        ${isTikTok ? "TikTok" : isInstagram ? "Instagram" : isTwitter ? "Twitter/X" : "Assistir no link"}
                      </span>
                    </div>
                  </div>
                </div>
              </a>
            `;
          }

          return `
            <div class="post-card" style="animation: fadeUp 0.5s ease ${i * 0.08}s both; padding: 0; overflow: hidden;">
              ${videoHTML}

              <div style="padding: 18px;">
                <!-- ✅ AVATAR COM MOLDURA -->
                <div class="post-header" style="margin-bottom: 12px;">
                  <div class="post-avatar">
                    ${renderFramedAvatar(
                      Utils.safeImage(post.user_avatar || post.author?.avatar),
                      post.equipped_frame || "",
                      42
                    )}
                  </div>
                  <div>
                    <div class="post-author-name">${Utils.escapeHtml(post.user_name || post.author?.name || "Usuário")}</div>
                    <div class="post-time">${Utils.timeAgo(post.created_at)}</div>
                  </div>
                </div>

                ${post.content ? `
                  <div class="post-content" style="margin-bottom: 12px;">
                    ${Utils.escapeHtml(post.content)}
                  </div>
                ` : ""}

                <div class="post-actions" style="border-top: 1px solid var(--border); padding-top: 12px;">
                  <button class="post-action-btn ${post.liked_by_me ? "liked" : ""}" onclick="FeedPage.toggleLike('${post.id}', this, ${post.likes || 0})">
                    <i class="ph ph-heart${post.liked_by_me ? "-fill" : ""}"></i>
                    <span>${post.likes || 0}</span>
                  </button>
                  <button class="post-action-btn" onclick="FeedPage.toggleComments('${post.id}')">
                    <i class="ph ph-chat-circle"></i>
                    <span>${post.comments || 0}</span>
                  </button>
                  <button class="post-action-btn" onclick="App.toast('info','Link copiado!','')">
                    <i class="ph ph-share-network"></i>
                    <span>Compartilhar</span>
                  </button>
                </div>

                <div class="post-comments hidden" id="feed-comments-${post.id}">
                  <div class="comment-input-wrap">
                    <input class="comment-input" placeholder="Comentário..."
                      onkeydown="if(event.key==='Enter'){ FeedPage.addComment('${post.id}', this); }">
                    <button class="comment-send" onclick="FeedPage.addComment('${post.id}', this.previousElementSibling)">
                      <i class="ph ph-paper-plane-tilt"></i>
                    </button>
                  </div>
                  <div id="comments-list-${post.id}"></div>
                </div>
              </div>
            </div>
          `;
        }).join("")}
      </div>
    `;
  },

  // ═══ RENDER POSTS ═══
  renderPosts(posts) {
    const container = document.getElementById("feed-posts");
    if (!container) return;

    container.innerHTML = posts.map((post, i) => {
      let mediaHTML = "";

      let images = [];
      if (Array.isArray(post.images)) {
        images = post.images;
      } else if (typeof post.images === "string" && post.images.startsWith("[")) {
        try { images = JSON.parse(post.images); } catch {}
      }

      if (images.length > 0) {
        if (images.length === 1) {
          mediaHTML += `
            <div style="margin-bottom: 14px; border-radius: var(--radius-md); overflow: hidden;">
              <img src="${Utils.safeImage(images[0])}" alt="" style="width: 100%; max-height: 400px; object-fit: cover;" loading="lazy">
            </div>
          `;
        } else {
          mediaHTML += `
            <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 4px; margin-bottom: 14px; border-radius: var(--radius-md); overflow: hidden;">
              ${images.slice(0, 4).map((img) => `
                <img src="${Utils.safeImage(img)}" alt="" style="width: 100%; height: 180px; object-fit: cover;" loading="lazy">
              `).join("")}
            </div>
          `;
        }
      }

      const videoUrl = post.video_url || "";
      const hasVideo = videoUrl && videoUrl.length > 5;

      if (hasVideo && images.length === 0) {
        const isYouTube = videoUrl.includes("youtube.com") || videoUrl.includes("youtu.be");
        let ytThumb = "";
        if (isYouTube) {
          let ytId = "";
          if (videoUrl.includes("v=")) ytId = videoUrl.split("v=")[1]?.split("&")[0];
          else if (videoUrl.includes("youtu.be/")) ytId = videoUrl.split("youtu.be/")[1]?.split("?")[0];
          if (ytId) ytThumb = `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`;
        }

        mediaHTML += `
          <a href="#" onclick="FeedPage.switchTab('videos'); return false;" style="display: block; margin-bottom: 14px; border-radius: var(--radius-md); overflow: hidden; position: relative; cursor: pointer;">
            ${ytThumb ? `
              <img src="${ytThumb}" alt="" style="width: 100%; height: 250px; object-fit: cover;">
            ` : `
              <div style="width: 100%; height: 250px; background: linear-gradient(135deg, #1a1a2e, #16213e); display: flex; align-items: center; justify-content: center;">
                <i class="ph ph-video-camera" style="font-size: 48px; color: rgba(255,255,255,0.3);"></i>
              </div>
            `}
            <div style="position: absolute; inset: 0; background: rgba(0,0,0,0.3); display: flex; align-items: center; justify-content: center;">
              <div style="width: 56px; height: 56px; border-radius: 50%; background: rgba(255,255,255,0.2); display: flex; align-items: center; justify-content: center; backdrop-filter: blur(5px);">
                <i class="ph ph-play" style="font-size: 24px; color: #fff;"></i>
              </div>
            </div>
            <div style="position: absolute; bottom: 10px; left: 10px; background: rgba(0,0,0,0.6); border-radius: 6px; padding: 4px 10px;">
              <span style="color: #fff; font-size: 10px; font-weight: 700;">📹 Ver vídeo</span>
            </div>
          </a>
        `;
      }

      const videoBadge = hasVideo
        ? '<span class="badge-tag" style="background: #e74c3c20; color: #e74c3c; font-size: 9px; margin-left: 6px;">📹 VÍDEO</span>'
        : '';

      return `
        <div class="post-card" style="animation: fadeUp 0.5s ease ${i * 0.08}s both;">
          <!-- ✅ AVATAR COM MOLDURA -->
          <div class="post-header">
            <div class="post-avatar">
              ${renderFramedAvatar(
                Utils.safeImage(post.user_avatar || post.author?.avatar),
                post.equipped_frame || "",
                42
              )}
            </div>
            <div>
              <div class="post-author-name">
                ${Utils.escapeHtml(post.user_name || post.author?.name || "Usuário")}
                ${videoBadge}
              </div>
              <div class="post-time">${Utils.timeAgo(post.created_at)}</div>
            </div>
            <div class="post-more">
              <i class="ph ph-dots-three"></i>
            </div>
          </div>

          <div class="post-content">${Utils.escapeHtml(post.content || "")}</div>

          ${mediaHTML}

          <div class="post-actions">
            <button class="post-action-btn ${post.liked_by_me ? "liked" : ""}" onclick="FeedPage.toggleLike('${post.id}', this, ${post.likes || 0})">
              <i class="ph ph-heart${post.liked_by_me ? "-fill" : ""}"></i>
              <span>${post.likes || 0}</span>
            </button>
            <button class="post-action-btn" onclick="FeedPage.toggleComments('${post.id}')">
              <i class="ph ph-chat-circle"></i>
              <span>${post.comments || 0}</span>
            </button>
            <button class="post-action-btn" onclick="App.toast('info','Link copiado!','')">
              <i class="ph ph-share-network"></i>
              <span>Compartilhar</span>
            </button>
          </div>

          <div class="post-comments hidden" id="feed-comments-${post.id}">
            <div class="comment-input-wrap">
              <input class="comment-input" placeholder="Comentário..."
                onkeydown="if(event.key==='Enter'){ FeedPage.addComment('${post.id}', this); }">
              <button class="comment-send" onclick="FeedPage.addComment('${post.id}', this.previousElementSibling)">
                <i class="ph ph-paper-plane-tilt"></i>
              </button>
            </div>
            <div id="comments-list-${post.id}"></div>
          </div>
        </div>
      `;
    }).join("");
  },

  // ═══ LIKES ═══
    async toggleLike(postId, btn, currentCount) {
    const userId = Api.getUserId();
    if (!userId) {
      App.toast("warning", "Faça login", "Para curtir posts");
      return;
    }

    const isLiked = btn.classList.contains("liked");
    const icon = btn.querySelector("i");
    const span = btn.querySelector("span");

    if (isLiked) {
      btn.classList.remove("liked");
      icon.className = "ph ph-heart";
      span.textContent = currentCount;
    } else {
      btn.classList.add("liked");
      icon.className = "ph ph-heart-fill";
      span.textContent = currentCount + 1;
    }

    try {
      if (isLiked) {
        await _sb.from("post_likes").delete().eq("post_id", postId).eq("user_id", userId);
      } else {
        await _sb.from("post_likes").insert({
          post_id: postId,
          user_id: userId,
          created_at: new Date().toISOString(),
        });

        // ═══ NOTIFICAÇÃO: curtiu post ═══
        if (typeof Notifications !== "undefined") {
          try {
            var postResult = await _sb.from("posts").select("user_id").eq("id", postId).maybeSingle();
            if (postResult.data && postResult.data.user_id !== userId) {
              Notifications.notifyLike(postResult.data.user_id, userId, "", postId);
            }
          } catch(ne) {}
        }
      }
    } catch (e) {
      console.error("[FEED] Erro like:", e);
      if (isLiked) {
        btn.classList.add("liked");
        icon.className = "ph ph-heart-fill";
        span.textContent = currentCount;
      } else {
        btn.classList.remove("liked");
        icon.className = "ph ph-heart";
        span.textContent = currentCount;
      }
    }
  },
  // ═══ COMMENTS ═══
  async toggleComments(postId) {
    const el = document.getElementById(`feed-comments-${postId}`);
    if (!el) return;

    const isVisible = !el.classList.contains("hidden");
    el.classList.toggle("hidden");

    if (!isVisible) {
      await this.loadComments(postId);
    }
  },

  async loadComments(postId) {
    const container = document.getElementById(`comments-list-${postId}`);
    if (!container) return;

    container.innerHTML = '<div style="padding: 12px; text-align: center; color: var(--text-muted); font-size: 11px;">Carregando comentários...</div>';

    try {
      const { data: comments, error } = await _sb
        .from("post_comments")
        .select("*")
        .eq("post_id", postId)
        .order("created_at", { ascending: true });

      if (error) {
        console.error("[FEED] Erro comments:", error.message);
        container.innerHTML = "";
        return;
      }

      const list = comments || [];

      if (list.length === 0) {
        container.innerHTML = '<div style="padding: 12px; text-align: center; color: var(--text-muted); font-size: 11px;">Nenhum comentário ainda. Seja o primeiro!</div>';
        return;
      }

      container.innerHTML = list.map((c, i) => `
        <div class="comment-item" style="animation: fadeIn 0.3s ease ${i * 0.05}s both;">
          <!-- ✅ AVATAR COM MOLDURA -->
          <div class="comment-avatar">
            ${renderFramedAvatar(Utils.safeImage(c.user_avatar || ""), c.equipped_frame || "", 32)}
          </div>
          <div class="comment-body">
            <div class="comment-author">${Utils.escapeHtml(c.user_name || "Usuário")}</div>
            <div class="comment-text">${Utils.escapeHtml(c.content || "")}</div>
            <div class="comment-time">${Utils.timeAgo(c.created_at)}</div>
          </div>
        </div>
      `).join("");

    } catch (e) {
      console.error("[FEED] Exceção comments:", e);
      container.innerHTML = "";
    }
  },

    async addComment(postId, input) {
    const text = input?.value?.trim();
    if (!text) return;

    const userId = Api.getUserId();
    if (!userId) {
      App.toast("warning", "Faça login", "Para comentar");
      return;
    }

    const container = document.getElementById(`comments-list-${postId}`);
    if (container) {
      const newComment = document.createElement("div");
      newComment.className = "comment-item animate-fade-up";
      newComment.innerHTML = `
        <div class="comment-avatar">
          ${renderFramedAvatar(
            Utils.safeImage(this.userProfile?.avatar || ""),
            getEquippedFrame(),
            32
          )}
        </div>
        <div class="comment-body">
          <div class="comment-author">${Utils.escapeHtml(this.userProfile?.name || "Você")}</div>
          <div class="comment-text">${Utils.escapeHtml(text)}</div>
          <div class="comment-time">Agora</div>
        </div>
      `;
      container.appendChild(newComment);
    }

    input.value = "";

    try {
      const { error } = await _sb.from("post_comments").insert({
        id: `comment-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        post_id: postId,
        user_id: userId,
        user_name: this.userProfile?.name || "Usuário",
        user_avatar: this.userProfile?.avatar || "",
        content: text,
        created_at: new Date().toISOString(),
      });

      if (error) {
        console.error("[FEED] Erro salvar comentário:", error.message);
        App.toast("error", "Erro", "Não foi possível enviar o comentário");
      } else {
        this.updateCommentCount(postId);

        // ═══ NOTIFICAÇÃO: comentou no post ═══
        if (typeof Notifications !== "undefined") {
          try {
            var postResult = await _sb.from("posts").select("user_id").eq("id", postId).maybeSingle();
            if (postResult.data && postResult.data.user_id !== userId) {
              Notifications.notifyComment(postResult.data.user_id, userId, this.userProfile?.name || "", postId);
            }
          } catch(ne) {}
        }
      }
    } catch (e) {
      console.error("[FEED] Exceção comentário:", e);
    }
  },

  async updateCommentCount(postId) {
    try {
      const { count } = await _sb
        .from("post_comments")
        .select("id", { count: "exact", head: true })
        .eq("post_id", postId);

      const commentBtn = document.querySelector(`[onclick*="toggleComments('${postId}')"]`);
      if (commentBtn) {
        const span = commentBtn.querySelector("span");
        if (span) span.textContent = count || 0;
      }
    } catch (e) {
      console.error("[FEED] Erro count:", e);
    }
  },

  // ═══ PUBLISH ═══
  async publishPost() {
    const textarea = document.getElementById("feed-compose");
    const content = textarea?.value?.trim();

    if (!content) {
      App.toast("warning", "Vazio", "Escreva algo antes de publicar!");
      return;
    }

    const userId = Api.getUserId();
    const profile = await Api.getProfile(userId);

    const videoRegex = /(https?:\/\/[^\s]+\.(mp4|webm|ogg|mov)[^\s]*|https?:\/\/(www\.)?(youtube\.com\/watch\?v=|youtu\.be\/|tiktok\.com\/|instagram\.com\/reel|twitter\.com\/|x\.com\/)[^\s]+)/gi;
    const videoMatch = content.match(videoRegex);
    const videoUrl = videoMatch ? videoMatch[0] : "";

    const postId = `post-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

    try {
      const { error } = await _sb.from("posts").insert({
        id: postId,
        user_id: userId,
        user_name: profile?.name || "Usuário",
        user_avatar: profile?.avatar || "",
        content: content,
        images: [],
        video_url: videoUrl,
        likes: 0,
        comments: 0,
        created_at: new Date().toISOString(),
      });

      if (error) {
        console.error("[FEED] Erro publicar:", error.message);
        App.toast("error", "Erro", "Não foi possível publicar");
        return;
      }

      textarea.value = "";

      if (videoUrl) {
        App.toast("success", "Post publicado!", "Vídeo detectado! Veja na aba Vídeos.");
      } else {
        App.toast("success", "Post publicado!", "");
      }

      if (this.activeTab === "videos") {
        this.loadVideos();
      } else {
        this.loadPosts();
      }

    } catch (e) {
      console.error("[FEED] Exceção publicar:", e);
      App.toast("error", "Erro", "Não foi possível publicar");
    }
  },

  // ═══ MISC ═══
  renderEmptyFeed() {
    const container = document.getElementById("feed-posts");
    if (!container) return;

    container.innerHTML = `
      <div style="text-align: center; padding: 60px;">
        <div style="font-size: 64px; margin-bottom: 16px;">📰</div>
        <h2 style="font-size: var(--fs-xl); font-weight: 900; color: var(--text-primary); margin-bottom: 8px;">
          Nenhum post ainda
        </h2>
        <p style="color: var(--text-muted); font-size: var(--fs-sm); margin-bottom: 24px;">
          Seja o primeiro a compartilhar algo com a comunidade!
        </p>
      </div>
    `;
  },

  setFilter(filter) {
    this.activeFilter = filter;
    document.querySelectorAll(".feed-filter-btn").forEach((btn) => {
      const isActive = btn.dataset.filter === filter;
      btn.style.borderColor = isActive ? "var(--accent)" : "var(--border)";
      btn.style.background = isActive ? "var(--accent-light)" : "var(--bg-surface)";
      btn.style.color = isActive ? "var(--accent)" : "var(--text-muted)";
    });
  },

  attachImage() {
    App.toast("info", "Em breve", "Upload de imagens será adicionado");
  },

  attachVideo() {
    App.toast("info", "Cole um link", "Cole um link de YouTube, TikTok ou mp4 no texto do post");
    const textarea = document.getElementById("feed-compose");
    if (textarea) textarea.focus();
  },
};