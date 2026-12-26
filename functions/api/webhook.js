// ═══════════════════════════════════════
//  BR-GEEK — Cloudflare Function: Webhook Mercado Pago
//  Quando o cliente paga, o MP chama aqui
//  e ativamos o VIP/item automaticamente!
// ═══════════════════════════════════════

export async function onRequestPost(context) {
  try {
    const body = await context.request.json();
    const { type, data } = body;

    console.log("[WEBHOOK] Recebido:", type, data?.id);

    if (type !== "payment") {
      return new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }

    const paymentId = data?.id;
    if (!paymentId) {
      return new Response(JSON.stringify({ error: "ID não fornecido" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    // Busca o pagamento no Mercado Pago
    const mpResponse = await fetch(
      "https://api.mercadopago.com/v1/payments/" + paymentId,
      {
        headers: {
          "Authorization": "Bearer " + context.env.MP_ACCESS_TOKEN,
        },
      }
    );

    const result = await mpResponse.json();

    console.log("[WEBHOOK] Pagamento:", result.id, result.status);

    if (result.status === "approved") {
      await activateAfterPayment(result, context.env);
    }

    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });

  } catch (e) {
    console.error("[WEBHOOK] Erro:", e);
    return new Response(JSON.stringify({ error: "Erro no webhook" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}

// ═══ ATIVA VIP/ITEM APÓS PAGAMENTO ═══
async function activateAfterPayment(paymentResult, env) {
  const transactionId = paymentResult.external_reference;

  // Usa o Supabase REST API direto (sem dependência)
  const supabaseUrl = env.SUPABASE_URL;
  const supabaseKey = env.SUPABASE_SERVICE_ROLE_KEY;

  const sbHeaders = {
    "apikey": supabaseKey,
    "Authorization": "Bearer " + supabaseKey,
    "Content-Type": "application/json",
  };

  // 1. Atualiza transação
  await fetch(supabaseUrl + "/rest/v1/transactions?id=eq." + transactionId, {
    method: "PATCH",
    headers: sbHeaders,
    body: JSON.stringify({
      status: "approved",
      payment_id: String(paymentResult.id),
    }),
  });

  // 2. Busca a transação
  const txResponse = await fetch(
    supabaseUrl + "/rest/v1/transactions?id=eq." + transactionId + "&select=*",
    { headers: sbHeaders }
  );
  const txData = await txResponse.json();
  const transaction = txData && txData[0];

  if (!transaction) return;

  // 3. Se é VIP
  if (transaction.item_id && transaction.item_id.startsWith("vip-")) {
    const plan = transaction.item_id.replace("vip-", "");
    const expiresAt = new Date();

    if (plan === "monthly") {
      expiresAt.setMonth(expiresAt.getMonth() + 1);
    } else {
      expiresAt.setFullYear(expiresAt.getFullYear() + 1);
    }

    await fetch(supabaseUrl + "/rest/v1/vip_subscriptions", {
      method: "POST",
      headers: sbHeaders,
      body: JSON.stringify({
        id: "sub-" + Date.now(),
        user_id: transaction.user_id,
        plan: plan,
        price: transaction.amount,
        payment_id: String(paymentResult.id),
        status: "active",
        started_at: new Date().toISOString(),
        expires_at: expiresAt.toISOString(),
        auto_renew: false,
      }),
    });

    await fetch(
      supabaseUrl + "/rest/v1/profiles?id=eq." + transaction.user_id,
      {
        method: "PATCH",
        headers: sbHeaders,
        body: JSON.stringify({ is_premium: true }),
      }
    );

    console.log("[ACTIVATE] VIP ativado!", transaction.user_id);
  }

  // 4. Se é item
  else {
    await fetch(supabaseUrl + "/rest/v1/user_inventory", {
      method: "POST",
      headers: sbHeaders,
      body: JSON.stringify({
        id: "inv-" + Date.now(),
        user_id: transaction.user_id,
        item_id: transaction.item_id,
        item_name: transaction.item_name,
        item_category: "",
        item_image: "",
        equipped: false,
        purchased_at: new Date().toISOString(),
      }),
    });

    console.log("[ACTIVATE] Item adicionado!", transaction.item_name);
  }
}