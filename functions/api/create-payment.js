// ═══════════════════════════════════════
//  BR-GEEK — Cloudflare Function: Criar Pagamento
//  ACCESS_TOKEN fica seguro aqui (env variable)
// ═══════════════════════════════════════

const VALID_PRICES = {
  "vip-monthly": 899,
  "vip-yearly": 14999,
};

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type, X-Transaction-Id",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json",
};

export async function onRequestPost(context) {
  // CORS preflight
  if (context.request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  try {
    const body = await context.request.json();
    const {
      type, plan, itemId, itemName, amount,
      paymentMethod, cardToken, userId,
      transactionId, payerEmail, cpf,
      paymentMethodId
    } = body;

    // ═══ VALIDAÇÕES ═══

    if (!userId || !transactionId || !paymentMethod) {
      return new Response(
        JSON.stringify({ error: "Dados incompletos" }),
        { status: 400, headers: CORS_HEADERS }
      );
    }

    if (!amount || amount <= 0 || amount > 1000000) {
      return new Response(
        JSON.stringify({ error: "Valor inválido" }),
        { status: 400, headers: CORS_HEADERS }
      );
    }

    // Valida preço VIP
    if (type === "vip") {
      const expectedPrice = VALID_PRICES["vip-" + plan];
      if (expectedPrice && amount !== expectedPrice) {
        return new Response(
          JSON.stringify({ error: "Preço não confere" }),
          { status: 400, headers: CORS_HEADERS }
        );
      }
    }

    console.log("[API] Criando pagamento:", transactionId, paymentMethod, amount);

    // ═══ MONTO O PAGAMENTO ═══
    const paymentData = {
      transaction_amount: amount / 100,
      description: itemName || (type === "vip" ? "BR-GEEK VIP " + plan : "Item BR-GEEK"),
      external_reference: transactionId,
      notification_url: context.env.SITE_URL + "/api/webhook",
      payer: {
        email: payerEmail || "user@brgeek.com",
        identification: {
          type: "CPF",
          number: (cpf || "00000000000").replace(/\D/g, ""),
        },
      },
    };

    // PIX
    if (paymentMethod === "pix") {
      paymentData.payment_method_id = "pix";
    }
    // Boleto
    else if (paymentMethod === "boleto") {
      paymentData.payment_method_id = "bolbradesco";
    }
    // Cartão de crédito
    else if (paymentMethod === "credit_card" && cardToken) {
      paymentData.token = cardToken;
      paymentData.installments = body.installments || 1;
      paymentData.payment_method_id = paymentMethodId || "master";
    }
    else {
      return new Response(
        JSON.stringify({ error: "Método de pagamento inválido" }),
        { status: 400, headers: CORS_HEADERS }
      );
    }

    // ═══ CHAMA A API DO MERCADO PAGO ═══
    const mpResponse = await fetch("https://api.mercadopago.com/v1/payments", {
      method: "POST",
      headers: {
        "Authorization": "Bearer " + context.env.MP_ACCESS_TOKEN,
        "Content-Type": "application/json",
        "X-Idempotency-Key": transactionId,
      },
      body: JSON.stringify(paymentData),
    });

    const result = await mpResponse.json();

    if (!mpResponse.ok) {
      console.error("[API] MP Erro:", result);
      return new Response(
        JSON.stringify({
          error: "Erro no Mercado Pago: " + (result.message || "desconhecido"),
          details: result.cause || [],
        }),
        { status: 500, headers: CORS_HEADERS }
      );
    }

    console.log("[API] Pagamento criado:", result.id, result.status);

    return new Response(
      JSON.stringify({
        id: result.id,
        status: result.status,
        qr_code: result.point_of_interaction?.transaction_data?.qr_code || null,
        qr_code_base64: result.point_of_interaction?.transaction_data?.qr_code_base64 || null,
        transaction_details: result.transaction_details || null,
      }),
      { status: 200, headers: CORS_HEADERS }
    );

    } catch (e) {
    console.error("[API] Erro detalhado:", e.message, e.stack);
    console.error("[API] MP_ACCESS_TOKEN existe?", !!context.env.MP_ACCESS_TOKEN);
    return new Response(
      JSON.stringify({
        error: "Erro ao processar pagamento: " + e.message,
        hasToken: !!context.env.MP_ACCESS_TOKEN,
        tokenPrefix: context.env.MP_ACCESS_TOKEN ? context.env.MP_ACCESS_TOKEN.substring(0, 10) + "..." : "AUSENTE"
      }),
      { status: 500, headers: CORS_HEADERS }
    );
  }
}

// CORS preflight
export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}