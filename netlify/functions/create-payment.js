// ═══════════════════════════════════════════════════════════════
//  BR-GEEK — Netlify Function: Criar Pagamento
//  ACCESS_TOKEN fica seguro aqui (variável de ambiente)
// ═══════════════════════════════════════════════════════════════

const { MercadoPagoConfig, Payment } = require("mercadopago");

const client = new MercadoPagoConfig({
  accessToken: process.env.MP_ACCESS_TOKEN,
});

const payment = new Payment(client);

// ═══ PREÇOS VÁLIDOS (proteção contra fraude) ═══
const VALID_PRICES = {
  "vip-monthly": 899,
  "vip-yearly": 14999,
};

exports.handler = async (event) => {
  // Só aceita POST
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: JSON.stringify({ error: "Método não permitido" }) };
  }

  // CORS headers
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type, X-Transaction-Id",
    "Content-Type": "application/json",
  };

  try {
    const body = JSON.parse(event.body);
    const { type, plan, itemId, itemName, amount, paymentMethod, cardToken, userId, transactionId, payerEmail, cpf } = body;

    // ═══ VALIDAÇÕES DE SEGURANÇA ═══

    if (!userId || !transactionId || !paymentMethod) {
      return { statusCode: 400, headers, body: JSON.stringify({ error: "Dados incompletos" }) };
    }

    if (!amount || amount <= 0 || amount > 1000000) {
      return { statusCode: 400, headers, body: JSON.stringify({ error: "Valor inválido" }) };
    }

    // Valida preço se for VIP
    if (type === "vip") {
      const expectedPrice = VALID_PRICES["vip-" + plan];
      if (expectedPrice && amount !== expectedPrice) {
        return { statusCode: 400, headers, body: JSON.stringify({ error: "Preço não confere" }) };
      }
    }

    console.log("[API] Criando pagamento:", transactionId, paymentMethod, amount);

    // ═══ MONTO O PAGAMENTO ═══
    let paymentData = {
      transaction_amount: amount / 100,
      description: itemName || (type === "vip" ? "BR-GEEK VIP " + plan : "Item BR-GEEK"),
      external_reference: transactionId,
      notification_url: process.env.URL + "/.netlify/functions/webhook",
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
      paymentData.installments = 1;
      paymentData.payment_method_id = body.paymentMethodId || "master";
    }

    else {
      return { statusCode: 400, headers, body: JSON.stringify({ error: "Método de pagamento inválido" }) };
    }

    // ═══ CRIA O PAGAMENTO NO MERCADO PAGO ═══
    const result = await payment.create({ body: paymentData });

    console.log("[API] Pagamento criado:", result.id, result.status);

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        id: result.id,
        status: result.status,
        qr_code: result.point_of_interaction?.transaction_data?.qr_code || null,
        qr_code_base64: result.point_of_interaction?.transaction_data?.qr_code_base64 || null,
        transaction_details: result.transaction_details || null,
      }),
    };

  } catch (e) {
    console.error("[API] Erro:", e);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: "Erro ao processar pagamento: " + e.message }),
    };
  }
};