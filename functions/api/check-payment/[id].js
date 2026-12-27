// ═══════════════════════════════════════
//  BR-GEEK — Cloudflare Function: Verificar Pagamento
//  Tenta por payment ID primeiro, depois por external_reference
// ═══════════════════════════════════════

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Content-Type": "application/json",
};

export async function onRequestGet(context) {
  const id = context.params.id;

  if (!id) {
    return new Response(
      JSON.stringify({ error: "ID não fornecido" }),
      { status: 400, headers: CORS_HEADERS }
    );
  }

  try {
    const token = context.env.MP_ACCESS_TOKEN;

    if (!token) {
      console.error("[CHECK] MP_ACCESS_TOKEN não configurado!");
      return new Response(
        JSON.stringify({ error: "Token não configurado", debug: "MP_ACCESS_TOKEN ausente" }),
        { status: 500, headers: CORS_HEADERS }
      );
    }

    // ═══ TENTA 1: Busca por payment ID direto (se for numérico) ═══
    if (/^\d+$/.test(id)) {
      console.log("[CHECK] Buscando por payment ID:", id);
      const mpResponse = await fetch(
        "https://api.mercadopago.com/v1/payments/" + id,
        { headers: { "Authorization": "Bearer " + token } }
      );

      if (mpResponse.ok) {
        const payment = await mpResponse.json();
        console.log("[CHECK] Encontrado por ID:", payment.id, payment.status);
        return new Response(
          JSON.stringify({
            id: payment.id,
            status: payment.status,
            status_detail: payment.status_detail,
            external_reference: payment.external_reference,
          }),
          { status: 200, headers: CORS_HEADERS }
        );
      }
    }

    // ═══ TENTA 2: Busca por external_reference ═══
    console.log("[CHECK] Buscando por external_reference:", id);
    const searchResponse = await fetch(
      "https://api.mercadopago.com/v1/payments/search?external_reference=" + encodeURIComponent(id) + "&sort=date_created&criteria=desc",
      { headers: { "Authorization": "Bearer " + token } }
    );

    const searchResult = await searchResponse.json();
    console.log("[CHECK] Search resultado:", searchResult.results ? searchResult.results.length + " pagamentos" : "vazio");

    const payment = searchResult.results && searchResult.results[0];

    if (payment) {
      console.log("[CHECK] Encontrado por reference:", payment.id, payment.status);
      return new Response(
        JSON.stringify({
          id: payment.id,
          status: payment.status,
          status_detail: payment.status_detail,
          external_reference: payment.external_reference,
        }),
        { status: 200, headers: CORS_HEADERS }
      );
    }

    // ═══ NÃO ENCONTROU ═══
    console.log("[CHECK] Pagamento não encontrado:", id);
    return new Response(
      JSON.stringify({
        status: "pending",
        message: "Pagamento ainda não encontrado",
        searched_id: id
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