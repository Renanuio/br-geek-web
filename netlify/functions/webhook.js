// ═══════════════════════════════════════════════════════════════
//  BR-GEEK — Netlify Function: Webhook Mercado Pago
//  Quando o cliente paga, o Mercado Pago chama essa função
//  e ativamos o VIP/item automaticamente!
// ═══════════════════════════════════════════════════════════════

const { MercadoPagoConfig, Payment } = require("mercadopago");
const { createClient } = require("@supabase/supabase-js");

const client = new MercadoPagoConfig({
  accessToken: process.env.MP_ACCESS_TOKEN,
});

const payment = new Payment(client);

exports.handler = async (event) => {
  try {
    const body = JSON.parse(event.body || "{}");
    const { type, data } = body;

    console.log("[WEBHOOK] Recebido:", type, data?.id);

    // Só processa notificações de pagamento
    if (type !== "payment") {
      return { statusCode: 200, body: JSON.stringify({ ok: true }) };
    }

    const paymentId = data?.id;
    if (!paymentId) {
      return { statusCode: 400, body: JSON.stringify({ error: "ID não fornecido" }) };
    }

    // Busca o pagamento no Mercado Pago
    const result = await payment.get({ id: paymentId });

    console.log("[WEBHOOK] Pagamento:", result.id, result.status);

    if (result.status === "approved") {
      await activateAfterPayment(result);
    }

    return { statusCode: 200, body: JSON.stringify({ ok: true }) };

  } catch (e) {
    console.error("[WEBHOOK] Erro:", e);
    return { statusCode: 500, body: JSON.stringify({ error: "Erro no webhook" }) };
  }
};

// ═══ ATIVA VIP/ITEM APÓS PAGAMENTO ═══
async function activateAfterPayment(paymentResult) {
  const transactionId = paymentResult.external_reference;

  const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
  );

  // 1. Atualiza transação
  await supabase
    .from("transactions")
    .update({ status: "approved", payment_id: String(paymentResult.id) })
    .eq("id", transactionId);

  // 2. Busca a transação
  const { data: transaction } = await supabase
    .from("transactions")
    .select("*")
    .eq("id", transactionId)
    .single();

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

    await supabase.from("vip_subscriptions").insert({
      id: "sub-" + Date.now(),
      user_id: transaction.user_id,
      plan: plan,
      price: transaction.amount,
      payment_id: String(paymentResult.id),
      status: "active",
      started_at: new Date().toISOString(),
      expires_at: expiresAt.toISOString(),
      auto_renew: false,
    });

    await supabase
      .from("profiles")
      .update({ is_premium: true })
      .eq("id", transaction.user_id);

    console.log("[ACTIVATE] ✅ VIP ativado!", transaction.user_id);
  }

  // 4. Se é item
  else {
    await supabase.from("user_inventory").insert({
      id: "inv-" + Date.now(),
      user_id: transaction.user_id,
      item_id: transaction.item_id,
      item_name: transaction.item_name,
      item_category: "",
      item_image: "",
      equipped: false,
      purchased_at: new Date().toISOString(),
    });

    console.log("[ACTIVATE] ✅ Item adicionado!", transaction.item_name);
  }
}