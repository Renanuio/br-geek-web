// ═══════════════════════════════════════════
//  BR-GEEK — vip-guard (TypeScript)
//  Convertido automaticamente de vip-guard.js
// ═══════════════════════════════════════════
/// <reference path="./types/global.d.ts" />

// ═══════════════════════════════════════════════════════════════
//  BR-GEEK — VIP GUARD
//  Previne erros de tabela inexistente + imagens quebradas
// ═══════════════════════════════════════════════════════════════

(function() {
  "use strict";

  console.log("[VIP-GUARD] Iniciando proteção...");

  // ═══════════════════════════════════════
  //  1. INTERCEPTA consultas pra vip_subscriptions
  //     Se a tabela não existir, para de consultar
  // ═══════════════════════════════════════

  let vipTableMissing = false;
  let vipTableChecked = false;

  // Espera o Supabase carregar
  const waitForSupabase = setInterval(function() {
    if (typeof _sb === "undefined" || !_sb.from) return;

    clearInterval(waitForSupabase);
    console.log("[VIP-GUARD] Supabase encontrado, instalando proteção...");

    // Guarda o método original
    const originalFrom = _sb.from.bind(_sb);

    // Intercepta chamadas pra vip_subscriptions
    _sb.from = function(tableName) {
      // Se já descobrimos que a tabela não existe
      if (tableName === "vip_subscriptions" && vipTableMissing) {
        console.log("[VIP-GUARD] Bloqueando consulta vip_subscriptions (tabela não existe)");
        // Retorna mock que não faz nada
        return createMockQuery();
      }

      const query = originalFrom(tableName);

      // Intercepta select na primeira chamada
      if (tableName === "vip_subscriptions" && !vipTableChecked) {
        vipTableChecked = true;

        // Verifica se a tabela existe
        const originalSelect = query.select.bind(query);
        query.select = function(cols) {
          const result = originalSelect(cols);

          // Intercepta o .then
          const originalThen = result.then.bind(result);
          result.then = function(onFulfilled, onRejected) {
            return originalThen(function(response) {
              if (response && response.error && response.error.code === "42P01") {
                // Tabela não existe
                console.log("[VIP-GUARD] Tabela vip_subscriptions não existe — silenciando erros");
                vipTableMissing = true;
              }
              if (onFulfilled) return onFulfilled(response);
              return response;
            }, onRejected);
          };

          return result;
        };
      }

      return query;
    };

    console.log("[VIP-GUARD] ✅ Proteção instalada");
  }, 200);

  // Mock de query que não faz nada
  function createMockQuery() {
    // @ts-check
const mock: Record<string, any> = {
      select: function() { return mock; },
      insert: function() { return mock; },
      update: function() { return mock; },
      delete: function() { return mock; },
      eq: function() { return mock; },
      neq: function() { return mock; },
      in: function() { return mock; },
      or: function() { return mock; },
      order: function() { return mock; },
      limit: function() { return mock; },
      single: function() { return mock; },
      maybeSingle: function() { return mock; },
      then: function(onFulfilled) {
        // Retorna vazio sem erro
        // @ts-check
const result: Record<string, any> = { data: null, error: null };
        if (onFulfilled) return Promise.resolve(onFulfilled(result));
        return Promise.resolve(result);
      },
      catch: function() { return mock; }
    };
    return mock;
  }

  // ═══════════════════════════════════════
  //  2. SUBSTITUI imagens quebradas do Imgur
  // ═══════════════════════════════════════

  // Substitui URLs do Imgur por SVGs inline
  // @ts-check
const brokenImages: Record<string, any> = {
    // Frames
    "silver-frame.png":      "#C0C0C0",
    "neon-frame.png":        "#00FF88",
    "gold-frame.png":        "#FFD700",
    "sakura-frame.png":      "#FFB7C5",
    "flame-frame.png":        "#FF4500",
    "ice-frame.png":         "#87CEEB",
    "dragon-frame.png":      "#8B0000",
    "galaxy-frame.png":      "#6A0DAD",

    // Badges
    "early-badge.png":       "#FFD700",
    "reader-badge.png":      "#4169E1",
    "critic-badge.png":      "#DC143C",
    "night-badge.png":       "#191970",
    "legend-badge.png":      "#FFD700",
    "collector-badge.png":   "#32CD32",

    // Banners
    "nature-banner.png":     "#228B22",
    "otaku-banner.png":      "#FF69B4",
    "samurai-banner.png":    "#8B0000",
    "cyber-banner.png":      "#00FFFF",
    "galaxy-banner.png":     "#6A0DAD",

    // Themes
    "sunset-theme.png":      "#FF6347",
    "midnight-theme.png":    "#191970",
    "emerald-theme.png":     "#50C878",
    "crimson-theme.png":     "#DC143C",
    "aurora-theme.png":      "#7FFFD4",
  };

  // Função que gera um SVG placeholder bonito
  (window as any).generatePlaceholderImage = function(filename, color, width, height) {
    width = width || 120;
    height = height || 120;

    const name = filename.replace(".png", "").replace(/-/g, " ");
    const initials = name.split(" ").map(w => w[0]).join("").toUpperCase().substring(0, 2);

    // Gera SVG como data URL
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
      <defs>
        <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style="stop-color:${color}33;stop-opacity:1" />
          <stop offset="100%" style="stop-color:${color}11;stop-opacity:1" />
        </linearGradient>
      </defs>
      <rect width="${width}" height="${height}" rx="${Math.min(width,height)/6}" fill="url(#g)" stroke="${color}44" stroke-width="1.5"/>
      <text x="${width/2}" y="${height/2}" font-family="sans-serif" font-size="${Math.min(width,height)/5}" font-weight="bold" fill="${color}" text-anchor="middle" dominant-baseline="central">${initials}</text>
      <text x="${width/2}" y="${height/2 + Math.min(width,height)/4}" font-family="sans-serif" font-size="${Math.min(width,height)/10}" fill="${color}88" text-anchor="middle">${name}</text>
    </svg>`;

    return "data:image/svg+xml;base64," + btoa(svg);
  };

  // Intercepta TODAS as imagens que tentam carregar do Imgur
  const observer = new MutationObserver(function(mutations) {
    mutations.forEach(function(mutation) {
      mutation.addedNodes.forEach(function(node) {
        if (node.nodeType !== 1) return; // Não é elemento

        // Verifica img tags
        const imgs = (1 as HTMLElement).tagName === "IMG" ? [node] : (node.querySelectorAll ? node.querySelectorAll("img") : []);

        imgs.forEach(function(img) {
          checkAndFixImage(img);
        });

        // Verifica background-image no style
        if (node.style && node.style.backgroundImage && node.style.backgroundImage.indexOf("imgur") > -1) {
          fixBackgroundImage(node);
        }
      });
    });
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true
  });

  // Intercepta imagens existentes
  document.querySelectorAll("img").forEach(checkAndFixImage);

  // Intercepta novas imagens via addEventListener
  document.addEventListener("error", function(e) {
    if (e.target && (e.target as HTMLElement).tagName === "IMG") {
      checkAndFixImage(e.target);
    }
  }, true); // Capture phase!

  function checkAndFixImage(img) {
    const src = img.getAttribute("src") || "";

    if (src.indexOf("imgur.com") > -1 || src.indexOf("i.imgur") > -1) {
      // Extrai o nome do arquivo
      const filename = src.split("/").pop() || "item";
      const color = brokenImages[filename] || "#FF5C4D";

      console.log("[VIP-GUARD] Substituindo imagem quebrada:", filename);

      // Gera placeholder
      const w = img.naturalWidth || img.width || 120;
      const h = img.naturalHeight || img.height || 120;

      img.src = (window as any).generatePlaceholderImage(filename, color, w, h);
      img.onerror = null; // Remove handler pra não loopar
    }
  }

  function fixBackgroundImage(node) {
    const bgUrl = node.style.backgroundImage;
    const match = bgUrl.match(/imgur\.com\/([^"')]+)/);
    if (match) {
      const filename = match[1];
      const color = brokenImages[filename] || "#FF5C4D";
      const placeholder = (window as any).generatePlaceholderImage(filename, color, 200, 80);
      (node as HTMLElement).style.backgroundImage = `url(${placeholder})`;
    }
  }

  // ═══════════════════════════════════════
  //  3. INTERCEPTA URLs do Imgur em strings HTML
  //     Substitui antes de chegar no DOM
  // ═══════════════════════════════════════

  const originalInnerHTML = Object.getOwnPropertyDescriptor(Element.prototype, "innerHTML");

  Object.defineProperty(Element.prototype, "innerHTML", {
    set: function(value) {
      if (typeof value === "string" && value.indexOf("imgur") > -1) {
        // Substitui todas as URLs do Imgur
        value = value.replace(
          /https?:\/\/i\.imgur\.com\/([a-zA-Z0-9_-]+\.png)/g,
          function(match, filename) {
            const color = brokenImages[filename] || "#FF5C4D";
            return (window as any).generatePlaceholderImage(filename, color, 120, 120);
          }
        );
      }
      originalInnerHTML.set.call(this, value);
    },
    get: originalInnerHTML.get
  });

  console.log("[VIP-GUARD] ✅ Toda proteção ativa!");

})();