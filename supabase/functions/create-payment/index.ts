// ═══════════════════════════════════════════════════════════
//  BR-GEEK — Edge Function: Mercado Pago Checkout
//  Deploy: supabase functions deploy create-payment
// ═══════════════════════════════════════════════════════════

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const MP_ACCESS_TOKEN = Deno.env.get("MP_ACCESS_TOKEN")!;
const APP_URL = Deno.env.get("APP_URL") || "https://brgeek.com.br";

serve(async (req) => {
  // CORS
  if (req.method === "OPTIONS") {
    return new Response("ok", {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
      },
    });
  }

  try {
    const body = await req.json();
    const { type, itemId, itemName, amount, paymentMethod, userId, transactionId, externalReference, payerEmail } = body;

    // Cria preferência do Mercado Pago
    const preference = {
      items: [
        {
          id: itemId,
          title: itemName,
          quantity: 1,
          unit_price: amount / 100, // Converte centavos para reais
          currency_id: "BRL",
        },
      ],
      payer: {
        email: payerEmail,
      },
      external_reference: externalReference || transactionId,
      payment_methods: {
        excluded_payment_types: [],
        installments: 12,
        default_payment_method_id: paymentMethod === "pix" ? "pix" : undefined,
      },
      back_urls: {
        success: `${APP_URL}/#/shop?status=approved&external_reference=${externalReference}`,
        failure: `${APP_URL}/#/shop?status=rejected&external_reference=${externalReference}`,
        pending: `${APP_URL}/#/shop?status=pending&external_reference=${externalReference}`,
      },
      auto_return: "approved",
      notification_url: `${APP_URL}/api/webhook`,
      metadata: {
        user_id: userId,
        transaction_id: transactionId,
        item_type: type,
      },
    };

    const response = await fetch("https://api.mercadopago.com/checkout/preferences", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${MP_ACCESS_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(preference),
    });

    const data = await response.json();

    return new Response(
      JSON.stringify({
        init_point: data.init_point,
        sandbox_init_point: data.sandbox_init_point,
        preference_id: data.id,
      }),
      {
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
        },
      }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
        },
      }
    );
  }
});