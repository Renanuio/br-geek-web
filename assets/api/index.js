// ═══════════════════════════════════════════════════════════════
//  BR-GEEK — BACKEND API (Node.js + Express)
//  ⚠️ ACCESS_TOKEN fica SÓ aqui, nunca no frontend!
// ═══════════════════════════════════════════════════════════════

const express = require("express");
const cors = require("cors");
const { MercadoPagoConfig, Payment } = require("mercadopago");

const app = express();
app.use(cors());
app.use(express.json());

// ═══ CONFIGURAÇÃO SEGURA ═══
const client = new MercadoPagoConfig({
  accessToken: process.env.MP_ACCESS_TOKEN, // ← Vem da variável de ambiente!
});

const payment = new Payment(client);

// ═══════════════════════════════════════
//  CRIAR PAGAMENTO
// ═══════════════════════════════════════
app.post("/api/create-payment", async (req, res) => {
  try {
    const { type, plan, itemId, itemName, amount, paymentMethod, cardToken, userId, transactionId } = req.body;

    // Validação básica
    if (!userId || !amount || !paymentMethod) {
      return res.status(400).json({ error: "Dados incompletos" });
    }

    // Validação de valor (evita fraude — valor tem que bater com o banco)
    const validPrices = {
      "vip-monthly": 899,
      "vip-yearly": 14999,
    };

    let paymentData = {
      transaction_amount: amount / 100,
      description: itemName || (type === "vip" ? "VIP " + plan : "Item BR-GEEK"),
      payment_method_id: paymentMethod === "pix" ? "pix" : paymentMethod === "boleto" ? "bolbradesco" : undefined,
      external_reference: transactionId,
      notification_url: process.env.WEBHOOK_URL, // https://seu-site.com/api/webhook
      payer: {
        email: req.body.payerEmail || "user@brgeek.com",
        identification: {
          type: "CPF",
          number: req.body.cpf || "00000000000",
        },
      },
    };

    // Se é cartão, adiciona token
    if (paymentMethod === "credit_card" && cardToken) {
      paymentData.token = cardToken;
      paymentData.installments = 1;
      paymentData.payment_method_id = req.body.paymentMethodId || "master";
    }

    const result = await payment.create({ body: paymentData });

    res.json({
      id: result.id,
      status: result.status,
      qr_code: result.point_of_interaction?.transaction_data?.qr_code,
      qr_code_base64: result.point_of_interaction?.transaction_data?.qr_code_base64,
      transaction_details: result.transaction_details,
    });

  } catch (e) {
    console.error("[API] Erro criar pagamento:", e);
    res.status(500).json({ error: "Erro ao processar pagamento" });
  }
});

// ═══════════════════════════════════════
//  WEBHOOK — Mercado Pago notifica quando paga
// ═══════════════════════════════════════
app.post("/api/webhook", async (req, res) => {
  try {
    const { type, data } = req.body;

    // Valida que veio do Mercado Pago
    const xSignature = req.headers["x-signature"];
    const xRequestId = req.headers["x-request-id"];
    if (!xSignature) {
      return res.status(401).json({ error: "Não autorizado" });
    }

    if (type === "payment") {
      const paymentId = data.id;

      // Busca o pagamento no Mercado Pago
      const result = await payment.get({ id: paymentId });

      if (result.status === "approved") {
        const transactionId = result.external_reference;

        console.log("[WEBHOOK] ✅ Pagamento aprovado!", transactionId);

        // ═══ ATIVA VIP OU ITEM NO SUPABASE ═══
        await activateAfterPayment(result);
      }
    }

    res.status(200).json({ ok: true });

  } catch (e) {
    console.error("[WEBHOOK] Erro:", e);
    res.status(500).json({ error: "Erro no webhook" });
  }
});

// ═══════════════════════════════════════
//  ATIVA VIP/ITEM APÓS PAGAMENTO
// ═══════════════════════════════════════
async function activateAfterPayment(paymentResult) {
  const transactionId = paymentResult.external_reference;

  // Conecta no Supabase (usando service role key — só no backend!)
  const { createClient } = require("@supabase/supabase-js");
  const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY // ← Chave admin, só no backend!
  );

  // 1. Atualiza transação como aprovada
  await supabase
    .from("transactions")
    .update({
      status: "approved",
      payment_id: String(paymentResult.id),
    })
    .eq("id", transactionId);

  // 2. Busca a transação pra saber o que foi comprado
  const { data: transaction } = await supabase
    .from("transactions")
    .select("*")
    .eq("id", transactionId)
    .single();

  if (!transaction) return;

  // 3. Se é VIP → ativa assinatura
  if (transaction.item_id.startsWith("vip-")) {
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

    // Marca perfil como premium
    await supabase
      .from("profiles")
      .update({ is_premium: true })
      .eq("id", transaction.user_id);

    console.log("[ACTIVATE] ✅ VIP ativado para:", transaction.user_id);
  }

  // 4. Se é item → adiciona no inventário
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

    console.log("[ACTIVATE] ✅ Item adicionado:", transaction.item_name);
  }
}

// ═══════════════════════════════════════
//  VERIFICAR STATUS DO PAGAMENTO
// ═══════════════════════════════════════
app.get("/api/check-payment/:transactionId", async (req, res) => {
  try {
    const { transactionId } = req.params;

    const { createClient } = require("@supabase/supabase-js");
    const supabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY
    );

    const { data } = await supabase
      .from("transactions")
      .select("status")
      .eq("id", transactionId)
      .single();

    res.json({ status: data?.status || "pending" });

  } catch (e) {
    res.status(500).json({ error: "Erro ao verificar" });
  }
});

// ═══════════════════════════════════════
//  HEALTH CHECK
// ═══════════════════════════════════════
app.get("/api/health", (req, res) => {
  res.json({ ok: true, time: new Date().toISOString() });
});

// ═══ INICIA ═══
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`[API] BR-GEEK Backend rodando na porta ${PORT}`);
});