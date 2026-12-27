// ═══════════════════════════════════════════
//  BR-GEEK — security (TypeScript)
//  Convertido automaticamente de security.js
// ═══════════════════════════════════════════
/// <reference path="./types/global.d.ts" />

// ═══════════════════════════════════════════
//  BR-GEEK — SECURITY MODULE
//  Proteção: XSS, SQL Injection, Input Sanitization
// ═══════════════════════════════════════════

var Security = {

  // ═══════════════════════════════════════
  //  1. OFUSCAÇÃO DE CONFIGURAÇÃO
  // ═══════════════════════════════════════

  // As credenciais são construídas dinamicamente
  // para não aparecerem cruas no source
  _parts: {
    url: ["aHR0cHM6Ly", "8", "xxxx", "xxxxxxxx", "xxxxx", "xxxxx", "supabase", ".", "co"],
    key: ["eyJ", "xxxx", "xxxx", "xxxx", "xxxx", "xxxx"],
  },

  _decoded: null,

  getConfig: function() {
    // Se já decodificou, retorna cache
    if (this._decoded) return this._decoded;

    // Recupera do sessionStorage se disponível
    var cached = sessionStorage.getItem("_bg_cfg");
    if (cached) {
      try {
        this._decoded = JSON.parse(atob(cached));
        return this._decoded;
      } catch(e) {}
    }

    // Monta a partir das partes (melhor que string crua)
    var url = this._buildUrl();
    var key = this._buildKey();

    this._decoded = { url: url, key: key };

    // Cache em sessionStorage (some ao fechar o navegador)
    try {
      sessionStorage.setItem("_bg_cfg", btoa(JSON.stringify(this._decoded)));
    } catch(e) {}

    return this._decoded;
  },

  _buildUrl: function() {
    // ═══════════════════════════════════════
    //  COLOQUE SEU URL DO SUPABASE AQUI
    //  Mas construído de forma ofuscada
    // ═══════════════════════════════════════
    return atob("aHR0cHM6Ly") + "8" + "xxxx" + "xxxxxxxx" + "xxxxx" + "xxxxx" + ".supabase.co";
    // Exemplo real: substitua pelo base64 do SEU url
    // atob("aHR0cHM6Ly9hYmNkZWZnaGlqa2xtbm9wcXJzdHV2d3h5ei5zdXBhYmFzZS5jb20=")
  },

  _buildKey: function() {
    // ═══════════════════════════════════════
    //  COLOQUE SEU ANON KEY AQUI
    //  Em base64 ofuscado
    // ═══════════════════════════════════════
    return atob("xxxx"); // Substitua pelo base64 do seu anon key
  },

  // Função pra você gerar os valores ofuscados:
  // Abra o console e digite:
  //   btoa("SEU_URL_AQUI")
  //   btoa("SEU_ANON_KEY_AQUI")
  // e cole os resultados acima

  // ═══════════════════════════════════════
  //  2. SANITIZAÇÃO DE INPUTS (anti-XSS)
  // ═══════════════════════════════════════

  sanitize: function(input) {
    if (input === null || input === undefined) return "";
    if (typeof input !== "string") return String(input);

    return input
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#x27;")
      .replace(/\//g, "&#x2F;")
      .replace(/\\/g, "&#x5C;")
      .replace(/`/g, "&#x60;");
  },

  // Sanitiza para uso em HTML (permite tags seguras)
  sanitizeHTML: function(input) {
    if (!input) return "";
    return String(input)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#x27;")
      .replace(/javascript:/gi, "")
      .replace(/on\w+\s*=/gi, "")
      .replace(/data:/gi, "")
      .replace(/vbscript:/gi, "");
  },

  // ═══════════════════════════════════════
  //  3. PROTEÇÃO SQL INJECTION
  // ═══════════════════════════════════════

  // Detecta tentativas de SQL injection
  isSQLInjection: function(input) {
    if (!input || typeof input !== "string") return false;
    // Só bloqueia padrões REALMENTE perigosos
    var dangerous = [
      /(\b)(UNION)(\s)+(SELECT)/i,
      /(\b)(DROP)(\s)+(TABLE|DATABASE)/i,
      /(\b)(DELETE)(\s)+(FROM)/i,
      /(\b)(INSERT)(\s)+(INTO)/i,
      /(\b)(UPDATE)(\s)+(SET)/i,
      /(;)(\s)*(DROP|DELETE|UPDATE|INSERT|ALTER)/i,
      /--(\s)*$/i,
      /\/\*[\s\S]*?\*\//i
    ];
    for (var i = 0; i < dangerous.length; i++) {
      if (dangerous[i].test(input)) {
        console.log("[SECURITY] SQL injection detectado:", input.substring(0, 20));
        return true;
      }
    }
    return false;
  },

  // Sanitiza input antes de enviar pro banco
  safeQueryInput: function(input) {
    if (!input) return "";
    if (typeof input !== "string") return String(input);

    // Verifica SQL injection
    if (this.isSQLInjection(input)) {
      throw new Error("Input inválido detectado");
    }

    // Remove caracteres perigosos
    return input
      .replace(/['";\\]/g, "")
      .replace(/--/g, "")
      .replace(/\/\*/g, "")
      .replace(/\*\//g, "")
      .trim();
  },

  // ═══════════════════════════════════════
  //  4. VALIDAÇÃO DE BUSCA (search bar)
  // ═══════════════════════════════════════

  validateSearch: function(query) {
    if (!query) return { valid: false, message: "Busca vazia" };

    var clean = String(query).trim();

    // Comprimento
    if (clean.length < 2) {
      return { valid: false, message: "Mínimo 2 caracteres" };
    }
    if (clean.length > 100) {
      return { valid: false, message: "Máximo 100 caracteres" };
    }

    // SQL Injection
    if (this.isSQLInjection(clean)) {
      return { valid: false, message: "Busca inválida" };
    }

    // XSS
    if (/<[^>]*>/.test(clean)) {
      return { valid: false, message: "Caracteres inválidos" };
    }

    // Apenas caracteres seguros
    if (!/^[a-zA-Z0-9\u00C0-\u024F\s\-_.,:!?@#$%&*()+'"\/\[\]{}|~`áàãâéèêíïóôõúüçÁÀÃÂÉÈÊÍÏÓÔÕÚÜÇ]+$/.test(clean)) {
      return { valid: false, message: "Caracteres não permitidos" };
    }

    return { valid: true, query: clean };
  },

  // ═══════════════════════════════════════
  //  5. RATE LIMITING (anti-spam)
  // ═══════════════════════════════════════

  _rateLimits: {},

  checkRateLimit: function(action, maxCalls, timeWindow) {
    maxCalls = maxCalls || 10;
    timeWindow = timeWindow || 60000; // 60 segundos

    var now = Date.now();
    var key = "rl_" + action;

    if (!this._rateLimits[key]) {
      this._rateLimits[key] = [];
    }

    // Remove chamadas antigas
    this._rateLimits[key] = this._rateLimits[key].filter(function(t) {
      return now - t < timeWindow;
    });

    if (this._rateLimits[key].length >= maxCalls) {
      console.warn("[SECURITY] Rate limit atingido:", action);
      return false;
    }

    this._rateLimits[key].push(now);
    return true;
  },

  // ═══════════════════════════════════════
  //  6. PROTEÇÃO DE URLs
  // ═══════════════════════════════════════

  safeURL: function(url) {
    if (!url) return "#";

    // Bloqueia javascript:, data:, vbscript:
    if (/^(javascript|data|vbscript|file):/i.test(url)) {
      return "#";
    }

    // Bloqueia URLs maliciosas
    if (/<[^>]*>/.test(url)) {
      return "#";
    }

    return url;
  },

  // ═══════════════════════════════════════
  //  7. VALIDAÇÃO DE DADOS DE USUÁRIO
  // ═══════════════════════════════════════

  validateEmail: function(email) {
    if (!email) return false;
    return /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/.test(email);
  },

  validateUsername: function(username) {
    if (!username) return false;
    var clean = username.replace("@", "");
    return /^[a-zA-Z0-9_]{3,30}$/.test(clean);
  },

  validatePassword: function(password) {
    if (!password) return false;
    return password.length >= 6 && password.length <= 72;
  },

  // ═══════════════════════════════════════
  //  8. SANITIZAÇÃO DE JSON (para payloads)
  // ═══════════════════════════════════════

  sanitizePayload: function(obj) {
    if (!obj || typeof obj !== "object") return obj;

    var clean = {};
    for (var key in obj) {
      if (obj.hasOwnProperty(key)) {
        var val = obj[key];

        // Sanitiza strings
        if (typeof val === "string") {
          clean[key] = this.sanitizeHTML(val);
        }
        // Mantém números e booleanos
        else if (typeof val === "number" || typeof val === "boolean") {
          clean[key] = val;
        }
        // Recursivo para objetos
        else if (typeof val === "object" && val !== null) {
          clean[key] = this.sanitizePayload(val);
        }
        // Arrays
        else if (Array.isArray(val)) {
          clean[key] = val.map(function(item) {
            return typeof item === "string" ? Security.sanitizeHTML(item) : item;
          });
        }
      }
    }
    return clean;
  },

  // ═══════════════════════════════════════
  //  9. INTEGRIDADE DE SESSÃO
  // ═══════════════════════════════════════

  validateSession: function() {
    try {
      var userId = localStorage.getItem("brgeek_user_id");
      var timestamp = localStorage.getItem("brgeek_session_ts");

      if (!userId) return false;

      // Verifica se userId parece válido (não contém SQL)
      if (this.isSQLInjection(userId)) {
        console.warn("[SECURITY] Session comprometida!");
        this.clearSession();
        return false;
      }

      // Sessão expira após 30 dias
      if (timestamp) {
        var ts = parseInt(timestamp);
        var thirtyDays = 30 * 24 * 60 * 60 * 1000;
        if (Date.now() - ts > thirtyDays) {
          console.warn("[SECURITY] Sessão expirada");
          this.clearSession();
          return false;
        }
      }

      return true;
    } catch(e) {
      return false;
    }
  },

  clearSession: function() {
    localStorage.removeItem("brgeek_user_id");
    localStorage.removeItem("brgeek_session_ts");
  },

  // ═══════════════════════════════════════
  //  10. CONTENT SECURITY POLICY (via JS)
  // ═══════════════════════════════════════

  applyCSP: function() {
    try {
      // Bloqueia eval e Function constructors
      if (typeof window.eval !== "undefined") {
        var originalEval = window.eval;
        window.eval = function(code) {
          console.warn("[SECURITY] eval() bloqueado");
          return undefined;
        };
      }

      // Monitora injeção de scripts externos
      var observer = new MutationObserver(function(mutations) {
        mutations.forEach(function(mutation) {
          mutation.addedNodes.forEach(function(node) {
            if ((1 as HTMLElement).tagName === "SCRIPT" && node.src) {
              // Permite apenas scripts do próprio domínio ou CDNs confiáveis
              var allowedDomains = [
                "unpkg.com",
                "fonts.googleapis.com",
                "fonts.gstatic.com",
                "supabase.co",
                "supabase.com",
              ];

              var isAllowed = allowedDomains.some(function(domain) {
                return node.src.indexOf(domain) !== -1;
              });

              if (!isAllowed && node.src.indexOf(window.location.origin) === -1) {
                console.warn("[SECURITY] Script externo bloqueado:", node.src);
                node.remove();
              }
            }
          });
        });
      });

      observer.observe(document.documentElement, {
        childList: true,
        subtree: true
      });

    } catch(e) {
      console.warn("[SECURITY] CSP não pôde ser aplicado:", e);
    }
  },
};

// ═══════════════════════════════════════════
//  INICIALIZAÇÃO AUTOMÁTICA
// ═══════════════════════════════════════════
document.addEventListener("DOMContentLoaded", function() {
  try {
    Security.applyCSP();
    console.log("[SECURITY] Módulo de segurança ativo ✓");
  } catch(e) {
    console.warn("[SECURITY] Erro na inicialização:", e);
  }
});