// ═══════════════════════════════════════════
//  BR-GEEK — pricing (TypeScript)
//  Convertido automaticamente de pricing.js
// ═══════════════════════════════════════════
/// <reference path="../types/global.d.ts" />

// ═══════════════════════════════════════════════════════════════
//  BR-GEEK — PRICING (fonte única de preços)
//  TODOS os preços do app vêm daqui. NUNCA hardcode em outro lugar.
// ═══════════════════════════════════════════════════════════════

// @ts-check
const Pricing: Record<string, any> = {

  // ═══ PLANOS ═══
  plans: {
    free: {
      id: "plan-free",
      name: "Gratuito",
      shortName: "Free",
      description: "Acesso básico ao BR-GEEK",
      price: 0,
      currency: "BRL",
      interval: "month",
      icon: "user",
      color: "#8B95A5",
      popular: false,
      features: [
        "Criar até 3 obras",
        "Participar de comunidades",
        "Chat básico",
        "Perfil personalizado"
      ]
    },

    premium: {
      id: "plan-premium",
      name: "Premium",
      shortName: "Premium",
      description: "Experiência completa sem limites!",
      price: 8.99,
      currency: "BRL",
      interval: "month",
      icon: "rocket-launch",
      color: "#FF5C4D",
      popular: true,
      features: [
        "Obras ilimitadas",
        "Badges exclusivos",
        "Temas premium",
        "Upload HD",
        "Prioridade no chat",
        "Sem anúncios"
      ]
    },

    vip: {
      id: "plan-vip",
      name: "VIP",
      shortName: "VIP",
      description: "Para os verdadeiros geeks!",
      price: 19.99,
      currency: "BRL",
      interval: "month",
      icon: "crown",
      color: "#FFB84D",
      popular: false,
      features: [
        "Tudo do Premium",
        "Perfis verificados",
        "Boost de posts",
        "Créditos mensais",
        "Acesso antecipado",
        "Sala VIP exclusiva"
      ]
    },

    annual: {
      id: "plan-annual",
      name: "Premium Anual",
      shortName: "Anual",
      description: "Melhor custo-benefício!",
      price: 149.99,
      currency: "BRL",
      interval: "year",
      icon: "lightning",
      color: "#A855F7",
      popular: false,
      features: [
        "Tudo do Premium",
        "Economize R$ 57,89 por ano",
        "Badge de fundador",
        "Sorteios exclusivos",
        "2 meses grátis"
      ]
    }
  },

  // ═══ LISTA ORDENADA (pra renderizar) ═══
  getAll: function() {
    return [
      this.plans.free,
      this.plans.premium,
      this.plans.vip,
      this.plans.annual
    ];
  },

  // ═══ PEGA UM PLANO ═══
  get: function(planId) {
    for (var key in this.plans) {
      if (this.plans[key].id === planId) return this.plans[key];
    }
    return this.plans.free;
  },

  // ═══ FORMATA PREÇO ═══
  format: function(value) {
    return "R$ " + (parseFloat(value) || 0).toFixed(2).replace(".", ",");
  },

  // ═══ FORMATA PREÇO CURTO (sem centavos se inteiro) ═══
  formatShort: function(value) {
    value = parseFloat(value) || 0;
    if (value === 0) return "Grátis";
    if (value % 1 === 0) return "R$ " + value.toFixed(0);
    return "R$ " + value.toFixed(2).replace(".", ",");
  },

  // ═══ FORMATA POR PERÍODO ═══
  formatWithInterval: function(value, interval) {
    var price = this.format(value);
    var period = interval === "year" ? "/ano" : "/mês";
    return price + period;
  },

  // ═══ PREÇO MENSAL EQUIVALENTE (pro anual) ═══
  monthlyEquivalent: function(value, interval) {
    if (interval === "year") {
      return this.format(value / 12) + "/mês";
    }
    return this.format(value) + "/mês";
  },

  // ═══ ECONOMIA DO ANUAL ═══
  annualSavings: function() {
    var monthlyTotal = this.plans.premium.price * 12;
    var annualPrice = this.plans.annual.price;
    return this.format(monthlyTotal - annualPrice);
  },
};