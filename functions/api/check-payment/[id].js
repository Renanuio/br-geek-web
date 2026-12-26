// ═══════════════════════════════════════
//  BR-GEEK — Cloudflare Function: Verificar Pagamento
//  GET /api/check-payment/:id
// ═══════════════════════════════════════

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Content-Type": "application/json",
};

export async function onRequestGet(context) {
  const paymentId = context.params.id;

  if (!paymentId) {
    return new Response(
      JSON.stringify({ error: "ID não fornecido" }),
      { status: 400, headers: CORS_HEADERS }
    );
  }

  try {
    console.log("[CHECK] Verificando pagamento:", paymentId);

    const mpResponse = await fetch(
      "https://api.mercadopago.com/v1/payments/" + paymentId,
      {
        headers: {
          "Authorization": "Bearer " + context.env.MP_ACCESS_TOKEN,
        },
      }
    );

    const result = await mpResponse.json();

    if (!mpResponse.ok) {
      return new Response(
        JSON.stringify({ error: "Pagamento não encontrado" }),
        { status: 404, headers: CORS_HEADERS }
      );
    }

    console.log("[CHECK] Status:", result.status);

    return new Response(
      JSON.stringify({
        id: result.id,
        status: result.status,
        status_detail: result.status_detail,
        external_reference: result.external_reference,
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