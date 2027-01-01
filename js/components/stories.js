// ═══════════════════════════════════════════════════════════
//  BR-GEEK — STORIES SYSTEM
//  Stories no Feed + Perfil | 24h de duração
//  Upload foto/vídeo do dispositivo
// ═══════════════════════════════════════════════════════════

const Stories = {

  _stories: [],
  _currentUserStories: [],
  _viewerIndex: 0,
  _storyTimer: null,
  _storyProgress: null,

  uid: function() {
    return "story-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8);
  },

  getUser: function() {
    return {
      id: localStorage.getItem("brgeek_user_id") || "",
      name: localStorage.getItem("brgeek_user_name") || "",
      avatar: localStorage.getItem("brgeek_user_avatar") || "https://api.dicebear.com/9.x/adventurer/svg?seed=geek1"
    };
  },

  // ═══════════════════════════════════════
  //  RENDER STORIES BAR (no Feed)
  // ═══════════════════════════════════════

  renderFeedStoriesBar: function() {
    var user = this.getUser();
    return `
      <div id="stories-bar" style="
        display: flex; gap: 12px; padding: 16px 0; margin-bottom: 16px;
        overflow-x: auto; scrollbar-width: none; -ms-overflow-style: none;
      ">
        <!-- Seu story / Criar story -->
        <div style="flex-shrink: 0; text-align: center; cursor: pointer;" onclick="Stories.createStory()">
          <div id="my-story-circle" style="
            width: 68px; height: 68px; border-radius: 50%; position: relative;
            padding: 3px; background: rgba(255,255,255,0.1);
            display: flex; align-items: center; justify-content: center;
            transition: transform 0.2s;
          " onmouseover="this.style.transform='scale(1.05)'" onmouseout="this.style.transform='scale(1)'">
            <div style="width: 62px; height: 62px; border-radius: 50%; overflow: hidden; border: 3px solid #0a0a0a;">
              <img src="${user.avatar}" style="width: 100%; height: 100%; object-fit: cover;">
            </div>
            <div id="my-story-plus" style="
              position: absolute; bottom: 0; right: 0; width: 22px; height: 22px;
              border-radius: 50%; background: #FF5C4D; border: 2.5px solid #0a0a0a;
              display: flex; align-items: center; justify-content: center;
            ">
              <i class="ph ph-plus" style="font-size: 12px; color: #fff; font-weight: 900;"></i>
            </div>
          </div>
          <div style="font-size: 10px; color: rgba(255,255,255,0.4); margin-top: 6px; max-width: 68px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">Seu story</div>
        </div>

        <!-- Stories dos seguidos (carregado dinamicamente) -->
        <div id="followed-stories" style="display: flex; gap: 12px;"></div>
      </div>
    `;
  },

  // ═══════════════════════════════════════
  //  LOAD STORIES (Feed)
  // ═══════════════════════════════════════

  loadFeedStories: async function() {
    var userId = this.getUser().id;
    if (!userId) return;

    try {
      // Busca stories ativos (não expirados) de quem o usuário segue + dele mesmo
      var now = new Date().toISOString();

      // Pega quem o usuário segue
      var followsResult = await _sb.from("user_follows").select("following_id").eq("follower_id", userId);
      var followingIds = (followsResult.data || []).map(function(f) { return f.following_id; });
      followingIds.push(userId); // Inclui o próprio usuário

      if (followingIds.length === 0) return;

      // Busca stories
      var result = await _sb.from("stories").select("*")
        .in("user_id", followingIds)
        .gt("expires_at", now)
        .order("created_at", { ascending: false });

      var stories = result.data || [];
      this._stories = stories;

      // Agrupa por usuário
      var userStories = {};
      stories.forEach(function(s) {
        if (!userStories[s.user_id]) {
          userStories[s.user_id] = {
            user_id: s.user_id,
            user_name: s.user_name,
            user_avatar: s.user_avatar,
            stories: [],
            hasUnseen: false
          };
        }
        userStories[s.user_id].stories.push(s);
        if (!s.viewed_by || s.viewed_by.indexOf(userId) < 0) {
          userStories[s.user_id].hasUnseen = true;
        }
      });

      // Ordena: não vistos primeiro, depois por mais recente
      var usersArr = Object.values(userStories);
      usersArr.sort(function(a, b) {
        if (a.hasUnseen && !b.hasUnseen) return -1;
        if (!a.hasUnseen && b.hasUnseen) return 1;
        return new Date(b.stories[0].created_at) - new Date(a.stories[0].created_at);
      });

      // Renderiza
      this.renderFeedStories(usersArr);

    } catch (e) {
      console.error("[STORIES] Erro ao carregar:", e);
    }
  },

  renderFeedStories: function(usersArr) {
    var container = document.getElementById("followed-stories");
    if (!container) return;

    var userId = this.getUser().id;
    var html = "";

    usersArr.forEach(function(u) {
      if (u.user_id === userId) {
        // Marca que o próprio usuário tem story
        var myCircle = document.getElementById("my-story-circle");
        var myPlus = document.getElementById("my-story-plus");
        if (myCircle && u.stories.length > 0) {
          myCircle.style.background = u.hasUnseen ? "linear-gradient(135deg, #FF5C4D, #FFB84D, #2ECC71)" : "rgba(255,255,255,0.15)";
          myCircle.onclick = function() { Stories.viewUserStories(u.user_id); };
          if (myPlus) myPlus.style.display = "none";
        }
        return;
      }

      var ringStyle = u.hasUnseen
        ? "background: linear-gradient(135deg, #FF5C4D, #FFB84D, #2ECC71);"
        : "background: rgba(255,255,255,0.15);";

      html += `
        <div style="flex-shrink: 0; text-align: center; cursor: pointer;" onclick="Stories.viewUserStories('${u.user_id}')">
          <div style="
            width: 68px; height: 68px; border-radius: 50%; padding: 3px;
            ${ringStyle} display: flex; align-items: center; justify-content: center;
            transition: transform 0.2s;
          " onmouseover="this.style.transform='scale(1.05)'" onmouseout="this.style.transform='scale(1)'">
            <div style="width: 62px; height: 62px; border-radius: 50%; overflow: hidden; border: 3px solid #0a0a0a;">
              <img src="${u.user_avatar}" style="width: 100%; height: 100%; object-fit: cover;">
            </div>
          </div>
          <div style="font-size: 10px; color: ${u.hasUnseen ? "rgba(255,255,255,0.7)" : "rgba(255,255,255,0.35)"}; margin-top: 6px; max-width: 68px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: ${u.hasUnseen ? "700" : "400"};">${u.user_name}</div>
        </div>
      `;
    });

    container.innerHTML = html;
  },

  // ═══════════════════════════════════════
  //  RENDER STORIES NO PERFIL
  // ═══════════════════════════════════════

  renderProfileStories: function(profileUserId, profileUserName, profileUserAvatar) {
    return `
      <div id="profile-stories-section" style="margin-bottom: 20px;">
        <div style="font-size: 15px; font-weight: 800; color: #fff; margin-bottom: 12px; display: flex; align-items: center; gap: 8px;">
          <i class="ph ph-circle-dashed" style="color: #FF5C4D; font-size: 18px;"></i> Stories
        </div>
        <div id="profile-stories-bar" style="display: flex; gap: 12px; overflow-x: auto; padding-bottom: 8px;">
          <div style="color: rgba(255,255,255,0.2); font-size: 13px; padding: 20px;">Carregando stories...</div>
        </div>
      </div>
    `;
  },

  loadProfileStories: async function(profileUserId) {
    var container = document.getElementById("profile-stories-bar");
    if (!container) return;
    var userId = this.getUser().id;
    var isOwnProfile = userId === profileUserId;

    try {
      var now = new Date().toISOString();
      var result = await _sb.from("stories").select("*")
        .eq("user_id", profileUserId)
        .gt("expires_at", now)
        .order("created_at", { ascending: false });

      var stories = result.data || [];

      if (stories.length === 0 && !isOwnProfile) {
        document.getElementById("profile-stories-section").style.display = "none";
        return;
      }

      var html = "";

      // Botão de criar (só no próprio perfil)
      if (isOwnProfile) {
        var user = this.getUser();
        html += `
          <div style="flex-shrink: 0; text-align: center; cursor: pointer;" onclick="Stories.createStory()">
            <div style="
              width: 60px; height: 60px; border-radius: 50%; position: relative;
              padding: 3px; background: rgba(255,255,255,0.1);
              display: flex; align-items: center; justify-content: center;
            ">
              <div style="width: 54px; height: 54px; border-radius: 50%; overflow: hidden; border: 3px solid #0a0a0a;">
                <img src="${user.avatar}" style="width: 100%; height: 100%; object-fit: cover;">
              </div>
              <div style="position: absolute; bottom: -2px; right: -2px; width: 20px; height: 20px; border-radius: 50%; background: #FF5C4D; border: 2.5px solid #0a0a0a; display: flex; align-items: center; justify-content: center;">
                <i class="ph ph-plus" style="font-size: 10px; color: #fff;"></i>
              </div>
            </div>
            <div style="font-size: 10px; color: rgba(255,255,255,0.4); margin-top: 6px;">Novo</div>
          </div>
        `;
      }

      // Miniaturas dos stories
      stories.forEach(function(s) {
        var timeAgo = Stories._timeAgo(s.created_at);
        var isImage = s.media_type === "image";
        html += `
          <div style="flex-shrink: 0; text-align: center; cursor: pointer;" onclick="Stories.viewUserStories('${s.user_id}')">
            <div style="
              width: 60px; height: 60px; border-radius: 50%; padding: 2px;
              background: linear-gradient(135deg, #FF5C4D, #FFB84D);
              display: flex; align-items: center; justify-content: center;
              transition: transform 0.2s;
            " onmouseover="this.style.transform='scale(1.08)'" onmouseout="this.style.transform='scale(1)'">
              <div style="width: 56px; height: 56px; border-radius: 50%; overflow: hidden; border: 2.5px solid #0a0a0a;">
                ${isImage
                  ? '<img src="' + s.media_url + '" style="width: 100%; height: 100%; object-fit: cover;">'
                  : '<video src="' + s.media_url + '" style="width: 100%; height: 100%; object-fit: cover;" muted></video>'
                }
              </div>
            </div>
            <div style="font-size: 9px; color: rgba(255,255,255,0.3); margin-top: 5px;">${timeAgo}</div>
          </div>
        `;
      });

      container.innerHTML = html;

    } catch (e) {
      console.error("[STORIES] Erro perfil:", e);
    }
  },

  // ═══════════════════════════════════════
  //  CRIAR STORY
  // ═══════════════════════════════════════

  createStory: function() {
    var user = this.getUser();

    // Cria overlay de criação
    var overlay = document.createElement("div");
    overlay.id = "story-create-overlay";
    overlay.style.cssText = "position:fixed;inset:0;z-index:10000;background:#000;display:flex;flex-direction:column;";
    overlay.innerHTML = `
      <!-- Header -->
      <div style="display:flex;align-items:center;justify-content:space-between;padding:16px 20px;flex-shrink:0;">
        <button onclick="Stories.closeCreateStory()" style="width:40px;height:40px;border-radius:50%;background:rgba(255,255,255,0.1);border:none;color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:18px;">
          <i class="ph ph-x"></i>
        </button>
        <div style="font-size:16px;font-weight:800;color:#fff;">Novo Story</div>
        <div style="width:40px;"></div>
      </div>

      <!-- Área de preview -->
      <div id="story-create-preview" style="flex:1;display:flex;align-items:center;justify-content:center;position:relative;overflow:hidden;">
        <div id="story-create-empty" style="text-align:center;padding:40px;">
          <div style="display:flex;gap:20px;justify-content:center;margin-bottom:24px;">
            <div onclick="Stories.pickStoryImage()" style="
              width:120px;height:140px;border-radius:20px;border:2px dashed rgba(255,255,255,0.15);
              background:rgba(255,255,255,0.03);cursor:pointer;display:flex;align-items:center;
              justify-content:center;flex-direction:column;gap:10px;transition:all 0.3s;
            " onmouseover="this.style.borderColor='rgba(255,92,77,0.4)';this.style.background='rgba(255,92,77,0.05)'"
               onmouseout="this.style.borderColor='rgba(255,255,255,0.15)';this.style.background='rgba(255,255,255,0.03)'">
              <div style="width:50px;height:50px;border-radius:14px;background:rgba(255,92,77,0.1);display:flex;align-items:center;justify-content:center;">
                <i class="ph ph-image" style="font-size:26px;color:#FF5C4D;"></i>
              </div>
              <div style="font-size:13px;font-weight:700;color:rgba(255,255,255,0.6);">Foto</div>
            </div>
            <div onclick="Stories.pickStoryVideo()" style="
              width:120px;height:140px;border-radius:20px;border:2px dashed rgba(255,255,255,0.15);
              background:rgba(255,255,255,0.03);cursor:pointer;display:flex;align-items:center;
              justify-content:center;flex-direction:column;gap:10px;transition:all 0.3s;
            " onmouseover="this.style.borderColor='rgba(59,130,246,0.4)';this.style.background='rgba(59,130,246,0.05)'"
               onmouseout="this.style.borderColor='rgba(255,255,255,0.15)';this.style.background='rgba(255,255,255,0.03)'">
              <div style="width:50px;height:50px;border-radius:14px;background:rgba(59,130,246,0.1);display:flex;align-items:center;justify-content:center;">
                <i class="ph ph-video-camera" style="font-size:26px;color:#3B82F6;"></i>
              </div>
              <div style="font-size:13px;font-weight:700;color:rgba(255,255,255,0.6);">Vídeo</div>
            </div>
          </div>
          <div style="font-size:12px;color:rgba(255,255,255,0.2);">Ou cole uma imagem com Ctrl+V</div>
        </div>

        <!-- Preview da mídia -->
        <div id="story-media-preview" style="display:none;width:100%;height:100%;position:absolute;inset:0;">
          <img id="story-preview-img" style="width:100%;height:100%;object-fit:contain;display:none;">
          <video id="story-preview-video" style="width:100%;height:100%;object-fit:contain;display:none;" controls></video>
          <button onclick="Stories.removeStoryMedia()" style="position:absolute;top:12px;right:12px;width:36px;height:36px;border-radius:50%;background:rgba(0,0,0,0.6);border:none;color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:16px;">
            <i class="ph ph-x"></i>
          </button>
        </div>
      </div>

      <!-- Caption + Publicar -->
      <div id="story-bottom-bar" style="padding:16px 20px 24px;flex-shrink:0;">
        <div style="display:flex;gap:10px;align-items:center;">
          <input id="story-caption" placeholder="Adicionar legenda..." style="
            flex:1;padding:14px 16px;background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.1);
            border-radius:24px;color:#fff;font-size:14px;outline:none;
          ">
          <button onclick="Stories.publishStory()" id="story-publish-btn" style="
            width:50px;height:50px;border-radius:50%;border:none;
            background:linear-gradient(135deg,#FF5C4D,#E04030);color:#fff;
            cursor:pointer;display:flex;align-items:center;justify-content:center;
            box-shadow:0 4px 20px rgba(255,92,77,0.4);
          ">
            <i class="ph ph-paper-plane-tilt" style="font-size:22px;"></i>
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);
    document.body.style.overflow = "hidden";

    // Listener de Ctrl+V
    this._pasteHandler = function(e) {
      var items = e.clipboardData && e.clipboardData.items;
      if (!items) return;
      for (var i = 0; i < items.length; i++) {
        if (items[i].type.startsWith("image/")) {
          var file = items[i].getAsFile();
          Stories.processStoryMedia(file, "image");
          break;
        }
      }
    };
    document.addEventListener("paste", this._pasteHandler);
  },

  closeCreateStory: function() {
    var overlay = document.getElementById("story-create-overlay");
    if (overlay) overlay.remove();
    document.body.style.overflow = "";
    this._storyMediaFile = null;
    this._storyMediaType = null;
    if (this._pasteHandler) document.removeEventListener("paste", this._pasteHandler);
  },

  _storyMediaFile: null,
  _storyMediaType: null,

  pickStoryImage: function() {
    var input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.style.display = "none";
    document.body.appendChild(input);
    input.onchange = function(e) {
      var file = e.target.files && e.target.files[0];
      if (file) Stories.processStoryMedia(file, "image");
      document.body.removeChild(input);
    };
    input.click();
  },

  pickStoryVideo: function() {
    var input = document.createElement("input");
    input.type = "file";
    input.accept = "video/mp4,video/mov,video/webm,video/*";
    input.style.display = "none";
    document.body.appendChild(input);
    input.onchange = function(e) {
      var file = e.target.files && e.target.files[0];
      if (file) Stories.processStoryMedia(file, "video");
      document.body.removeChild(input);
    };
    input.click();
  },

  processStoryMedia: function(file, type) {
    if (type === "video" && file.size > 30 * 1024 * 1024) {
      App.toast("error", "Muito grande", "Vídeo do story: máximo 30MB");
      return;
    }
    if (type === "image" && file.size > 10 * 1024 * 1024) {
      App.toast("error", "Muito grande", "Imagem do story: máximo 10MB");
      return;
    }

    this._storyMediaFile = file;
    this._storyMediaType = type;

    var url = URL.createObjectURL(file);
    var emptyEl = document.getElementById("story-create-empty");
    var previewEl = document.getElementById("story-media-preview");
    var imgEl = document.getElementById("story-preview-img");
    var videoEl = document.getElementById("story-preview-video");

    if (emptyEl) emptyEl.style.display = "none";
    if (previewEl) previewEl.style.display = "block";

    if (type === "image") {
      if (imgEl) { imgEl.src = url; imgEl.style.display = "block"; }
      if (videoEl) { videoEl.style.display = "none"; videoEl.src = ""; }
    } else {
      if (videoEl) { videoEl.src = url; videoEl.style.display = "block"; }
      if (imgEl) { imgEl.style.display = "none"; imgEl.src = ""; }
    }
  },

  removeStoryMedia: function() {
    this._storyMediaFile = null;
    this._storyMediaType = null;

    var emptyEl = document.getElementById("story-create-empty");
    var previewEl = document.getElementById("story-media-preview");
    var imgEl = document.getElementById("story-preview-img");
    var videoEl = document.getElementById("story-preview-video");

    if (emptyEl) emptyEl.style.display = "block";
    if (previewEl) previewEl.style.display = "none";
    if (imgEl) { imgEl.src = ""; imgEl.style.display = "none"; }
    if (videoEl) { videoEl.pause(); videoEl.src = ""; videoEl.style.display = "none"; }
  },

  // ═══════════════════════════════════════
  //  PUBLICAR STORY
  // ═══════════════════════════════════════

   publishStory: async function() {
    var userId = this.getUser().id;
    if (!userId) { App.toast("error", "Faça login", ""); return; }

    if (!this._storyMediaFile) {
      App.toast("warning", "Sem mídia", "Escolha uma foto ou vídeo para o story");
      return;
    }

    var caption = (document.getElementById("story-caption") || {}).value || "";
    var btn = document.getElementById("story-publish-btn");
    if (btn) { btn.disabled = true; btn.innerHTML = '<div style="width:20px;height:20px;border:2.5px solid rgba(255,255,255,0.3);border-top-color:#fff;border-radius:50%;animation:spin 0.8s linear infinite;"></div>'; }

    try {
      var mediaUrl = "";
      var mediaType = this._storyMediaType || "image";

      // Usa bucket "videos" pra vídeo, "brgeek-uploads" pra imagem
      var bucketName = mediaType === "video" ? "videos" : "brgeek-uploads";
      var ext = this._storyMediaFile.name.split(".").pop() || (mediaType === "video" ? "mp4" : "jpg");
      var fileName = "stories/" + userId + "/" + Date.now() + "." + ext;

      if (_sb.storage && _sb.storage.from) {
        var uploadResult = await _sb.storage.from(bucketName).upload(fileName, this._storyMediaFile, {
          cacheControl: "3600", upsert: false, contentType: this._storyMediaFile.type
        });

        if (uploadResult.error) {
          console.error("[STORIES] Erro upload:", uploadResult.error);
          App.toast("error", "Erro no upload", uploadResult.error.message);
          if (btn) { btn.disabled = false; btn.innerHTML = '<i class="ph ph-paper-plane-tilt" style="font-size:22px;"></i>'; }
          return;
        }

        var urlData = _sb.storage.from(bucketName).getPublicUrl(fileName);
        if (urlData && urlData.data && urlData.data.publicUrl) mediaUrl = urlData.data.publicUrl;
        else if (urlData && urlData.publicUrl) mediaUrl = urlData.publicUrl;
      }

      if (!mediaUrl) {
        // Fallback base64 pra imagens pequenas
        if (mediaType === "image" && this._storyMediaFile.size < 5 * 1024 * 1024) {
          mediaUrl = await new Promise(function(resolve) {
            var reader = new FileReader();
            reader.onload = function(e) { resolve(e.target.result); };
            reader.readAsDataURL(Stories._storyMediaFile);
          });
        }
      }

      if (!mediaUrl) {
        App.toast("error", "Erro no upload", "Não foi possível enviar a mídia");
        if (btn) { btn.disabled = false; btn.innerHTML = '<i class="ph ph-paper-plane-tilt" style="font-size:22px;"></i>'; }
        return;
      }

      var storyId = this.uid();
      var now = new Date();
      var expires = new Date(now.getTime() + 24 * 60 * 60 * 1000);

      var result = await _sb.from("stories").insert({
        id: storyId,
        user_id: userId,
        user_name: this.getUser().name,
        user_avatar: this.getUser().avatar,
        media_url: mediaUrl,
        media_type: mediaType,
        caption: caption.trim(),
        views: 0,
        viewed_by: [],
        created_at: now.toISOString(),
        expires_at: expires.toISOString()
      });

      if (result.error) {
        App.toast("error", "Erro", result.error.message);
        if (btn) { btn.disabled = false; btn.innerHTML = '<i class="ph ph-paper-plane-tilt" style="font-size:22px;"></i>'; }
        return;
      }

      App.toast("success", "Story publicado! ✨", "Visível por 24 horas");
      this.closeCreateStory();
      this.loadFeedStories();

    } catch (e) {
      console.error("[STORIES] Erro publicar:", e);
      App.toast("error", "Erro", e.message);
      if (btn) { btn.disabled = false; btn.innerHTML = '<i class="ph ph-paper-plane-tilt" style="font-size:22px;"></i>'; }
    }
  },

  // ═══════════════════════════════════════
  //  STORY VIEWER (tela cheia)
  // ═══════════════════════════════════════

  viewUserStories: async function(targetUserId) {
    var currentUserId = this.getUser().id;
    var now = new Date().toISOString();

    try {
      var result = await _sb.from("stories").select("*")
        .eq("user_id", targetUserId)
        .gt("expires_at", now)
        .order("created_at", { ascending: true });

      var stories = result.data || [];
      if (stories.length === 0) {
        App.toast("info", "Sem stories", "Este usuário não tem stories ativos");
        return;
      }

      this._currentUserStories = stories;
      this._viewerIndex = 0;
      this.openViewer(stories, 0);

    } catch (e) {
      console.error("[STORIES] Erro viewer:", e);
    }
  },

  openViewer: function(stories, startIndex) {
    var overlay = document.createElement("div");
    overlay.id = "story-viewer-overlay";
    overlay.style.cssText = "position:fixed;inset:0;z-index:10001;background:#000;display:flex;align-items:center;justify-content:center;";
    overlay.innerHTML = this.buildViewerHTML(stories[startIndex], startIndex, stories.length);
    document.body.appendChild(overlay);
    document.body.style.overflow = "hidden";

    this._viewerStories = stories;
    this._viewerIndex = startIndex;

    // Marca como visto
    this.markAsViewed(stories[startIndex]);

    // Inicia timer de progresso
    this.startProgressTimer(stories[startIndex]);

    // Swipe/click pra navegar
    var viewer = document.getElementById("story-viewer-overlay");
    if (viewer) {
      viewer.addEventListener("click", function(e) {
        var x = e.clientX;
        var w = window.innerWidth;
        if (x < w * 0.3) {
          Stories.prevStory();
        } else if (x > w * 0.7) {
          Stories.nextStory();
        }
      });

      // Swipe touch
      var startX = 0;
      viewer.addEventListener("touchstart", function(e) { startX = e.touches[0].clientX; });
      viewer.addEventListener("touchend", function(e) {
        var diff = startX - e.changedTouches[0].clientX;
        if (Math.abs(diff) > 50) {
          if (diff > 0) Stories.nextStory();
          else Stories.prevStory();
        }
      });
    }
  },

  buildViewerHTML: function(story, index, total) {
    var userId = this.getUser().id;
    var isOwn = story.user_id === userId;
    var timeAgo = this._timeAgo(story.created_at);
    var isImage = story.media_type === "image";

    // Barras de progresso
    var progressBars = "";
    for (var i = 0; i < total; i++) {
      var bg = i < index ? "#fff" : (i === index ? "transparent" : "rgba(255,255,255,0.3)");
      progressBars += '<div style="flex:1;height:3px;border-radius:2px;background:' + bg + ';overflow:hidden;">';
      if (i === index) {
        progressBars += '<div id="story-progress-bar" style="height:100%;background:#fff;width:0%;border-radius:2px;transition:width linear;"></div>';
      }
      progressBars += '</div>';
    }

    var viewsText = (story.views || 0) + " " + ((story.views || 0) === 1 ? "visualização" : "visualizações");

    return `
      <div style="width:100%;max-width:420px;height:100%;position:relative;">
        <!-- Mídia -->
        ${isImage
          ? '<img src="' + story.media_url + '" style="width:100%;height:100%;object-fit:contain;background:#000;">'
          : '<video id="story-viewer-video" src="' + story.media_url + '" style="width:100%;height:100%;object-fit:contain;background:#000;" autoplay></video>'
        }

        <!-- Overlay superior -->
        <div style="position:absolute;top:0;left:0;right:0;padding:12px 16px 40px;background:linear-gradient(to bottom,rgba(0,0,0,0.7),transparent);">
          <!-- Progress bars -->
          <div style="display:flex;gap:4px;margin-bottom:12px;">${progressBars}</div>

          <!-- User info -->
          <div style="display:flex;align-items:center;gap:10px;">
            <div style="width:36px;height:36px;border-radius:50%;overflow:hidden;border:2px solid rgba(255,255,255,0.3);">
              <img src="${story.user_avatar}" style="width:100%;height:100%;object-fit:cover;">
            </div>
            <div style="flex:1;">
              <div style="font-size:14px;font-weight:700;color:#fff;">${story.user_name}</div>
              <div style="font-size:11px;color:rgba(255,255,255,0.5);">${timeAgo}</div>
            </div>
            <button onclick="Stories.closeViewer()" style="width:36px;height:36px;border-radius:50%;background:rgba(255,255,255,0.15);border:none;color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:18px;">
              <i class="ph ph-x"></i>
            </button>
          </div>
        </div>

        <!-- Caption -->
        ${story.caption ? `
          <div style="position:absolute;bottom:${isOwn ? "70px" : "30px"};left:0;right:0;padding:20px;background:linear-gradient(to top,rgba(0,0,0,0.7),transparent);">
            <div style="font-size:14px;color:#fff;line-height:1.5;text-shadow:0 1px 4px rgba(0,0,0,0.5);">${story.caption}</div>
          </div>
        ` : ""}

        <!-- Views (só no próprio story) -->
        ${isOwn ? `
          <div style="position:absolute;bottom:20px;left:0;right:0;padding:0 20px;display:flex;align-items:center;justify-content:space-between;">
            <div style="display:flex;align-items:center;gap:6px;color:rgba(255,255,255,0.6);">
              <i class="ph ph-eye" style="font-size:16px;"></i>
              <span style="font-size:12px;">${viewsText}</span>
            </div>
            <button onclick="Stories.deleteStory('${story.id}')" style="padding:6px 14px;border-radius:8px;background:rgba(255,82,82,0.2);border:1px solid rgba(255,82,82,0.3);color:#FF5252;font-size:11px;font-weight:700;cursor:pointer;display:flex;align-items:center;gap:4px;">
              <i class="ph ph-trash" style="font-size:13px;"></i> Excluir
            </button>
          </div>
        ` : ""}
      </div>
    `;
  },

  startProgressTimer: function(story) {
    var self = this;
    clearTimeout(this._storyTimer);
    clearInterval(this._storyProgress);

    var isVideo = story.media_type === "video";
    var duration = isVideo ? 15000 : 7000; // 7s pra imagem, 15s pra vídeo

    var bar = document.getElementById("story-progress-bar");
    if (bar) {
      bar.style.transition = "width " + (duration / 1000) + "s linear";
      setTimeout(function() { bar.style.width = "100%"; }, 50);
    }

    this._storyTimer = setTimeout(function() {
      self.nextStory();
    }, duration);
  },

  nextStory: function() {
    clearTimeout(this._storyTimer);
    if (this._viewerIndex < this._viewerStories.length - 1) {
      this._viewerIndex++;
      this.updateViewer();
    } else {
      this.closeViewer();
    }
  },

  prevStory: function() {
    clearTimeout(this._storyTimer);
    if (this._viewerIndex > 0) {
      this._viewerIndex--;
      this.updateViewer();
    }
  },

  updateViewer: function() {
    var overlay = document.getElementById("story-viewer-overlay");
    if (!overlay) return;
    var story = this._viewerStories[this._viewerIndex];
    overlay.innerHTML = this.buildViewerHTML(story, this._viewerIndex, this._viewerStories.length);
    this.markAsViewed(story);
    this.startProgressTimer(story);
  },

  closeViewer: function() {
    clearTimeout(this._storyTimer);
    var overlay = document.getElementById("story-viewer-overlay");
    if (overlay) overlay.remove();
    document.body.style.overflow = "";
    this.loadFeedStories(); // Atualiza os anéis
  },

  // ═══════════════════════════════════════
  //  MARK AS VIEWED
  // ═══════════════════════════════════════

  markAsViewed: async function(story) {
    var userId = this.getUser().id;
    if (!userId || story.user_id === userId) return; // Não conta própria visualização

    try {
      var viewedBy = story.viewed_by || [];
      if (viewedBy.indexOf(userId) >= 0) return; // Já viu

      viewedBy.push(userId);
      await _sb.from("stories").update({
        views: (story.views || 0) + 1,
        viewed_by: viewedBy
      }).eq("id", story.id);
    } catch (e) {}
  },

  // ═══════════════════════════════════════
  //  DELETE STORY
  // ═══════════════════════════════════════

  deleteStory: async function(storyId) {
    if (!confirm("Excluir este story?")) return;
    try {
      await _sb.from("stories").delete().eq("id", storyId);
      App.toast("success", "Story excluído", "");
      this.closeViewer();
    } catch (e) {
      App.toast("error", "Erro", e.message);
    }
  },

  // ═══════════════════════════════════════
  //  UTILS
  // ═══════════════════════════════════════

  _timeAgo: function(dateStr) {
    var now = new Date();
    var date = new Date(dateStr);
    var diff = Math.floor((now - date) / 1000);
    if (diff < 60) return "agora";
    if (diff < 3600) return Math.floor(diff / 60) + "min";
    if (diff < 86400) return Math.floor(diff / 3600) + "h";
    return Math.floor(diff / 86400) + "d";
  }
};

console.log("[STORIES] Sistema de Stories carregado!");