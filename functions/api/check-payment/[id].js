// ═══════════════════════════════════════
//  BR-GEEK — Cloudflare Function: Verificar Pagamento
//  GET /api/check-payment/:transactionId
//  Busca por external_reference (transactionId)
// ═══════════════════════════════════════

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Content-Type": "application/json",
};

export async function onRequestGet(context) {
  const transactionId = context.params.id;

  if (!transactionId) {
    return new Response(
      JSON.stringify({ error: "ID não fornecido" }),
      { status: 400, headers: CORS_HEADERS }
    );
  }

  try {
    console.log("[CHECK] Buscando pagamento por reference:", transactionId);

    // ═══ BUSCA POR EXTERNAL_REFERENCE (transactionId) ═══
    const mpResponse = await fetch(
      "https://api.mercadopago.com/v1/payments/search?external_reference=" + encodeURIComponent(transactionId),
      {
        headers: {
          "Authorization": "Bearer " + context.env.MP_ACCESS_TOKEN,
        },
      }
    );

    const result = await mpResponse.json();

    if (!mpResponse.ok) {
      console.error("[CHECK] MP Erro:", result);
      return new Response(
        JSON.stringify({ error: "Erro ao buscar pagamento" }),
        { status: 500, headers: CORS_HEADERS }
      );
    }

    // Pega o primeiro pagamento encontrado
    const payment = result.results && result.results[0];

    if (!payment) {
      console.log("[CHECK] Nenhum pagamento encontrado para:", transactionId);
      return new Response(
        JSON.stringify({
          status: "pending",
          message: "Pagamento ainda não encontrado"
        }),
        { status: 200, headers: CORS_HEADERS }
      );
    }

    console.log("[CHECK] Pagamento:", payment.id, payment.status);

    return new Response(
      JSON.stringify({
        id: payment.id,
        status: payment.status,
        status_detail: payment.status_detail,
        external_reference: payment.external_reference,
      }),
      { status: 200, headers: CORS_HEADERS }
    );

  } catch (e) {
    console.error("[CHECK] Erro:", e);
    return new Response(
      JSON.stringify({ error: "Erro ao verificar: " + e.message }),
      { status: 500, headers: CORS_HEADERS }
    );
  }
}

export async function onRequestOptions() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}