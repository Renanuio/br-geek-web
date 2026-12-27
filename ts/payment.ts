// ═══════════════════════════════════════════
//  BR-GEEK — payment (TypeScript)
//  Convertido automaticamente de payment.js
// ═══════════════════════════════════════════
/// <reference path="./types/global.d.ts" />

// ═══════════════════════════════════════════════════════════════
//  BR-GEEK — PAYMENT SYSTEM (Mercado Pago)
//  ✅ Inputs normais (clicáveis) + Token via API direta
// ═══════════════════════════════════════════════════════════════

// @ts-check
const Payment: Record<string, any> = {
  PUBLIC_KEY: "TEST-3ab1ba1f-ebca-426b-92af-336bb81032e4",
  API_BASE: "/api",

   // ═══ INICIALIZAÇÃO ═══
  init() {
    return new Promise((resolve, reject) => {
      if ((window as any).mp) {
        resolve((window as any).mp);
        return;
      }

      if ((window as any).MercadoPago) {
        (window as any).mp = new MercadoPago(this.PUBLIC_KEY, { locale: "pt-BR" });
        resolve((window as any).mp);
        return;
      }

      console.log("[PAYMENT] Carregando SDK Mercado Pago...");
      const script = document.createElement("script");
      script.src = "https://sdk.mercadopago.com/js/v2";
      script.onload = () => {
        console.log("[PAYMENT] SDK carregado!");
        (window as any).mp = new MercadoPago(this.PUBLIC_KEY, { locale: "pt-BR" });
        resolve((window as any).mp);
      };
      script.onerror = () => {
        console.error("[PAYMENT] Erro ao carregar SDK!");
        reject(new Error("Não foi possível carregar o Mercado Pago"));
      };
      document.head.appendChild(script);
    });
  },

  // ═══════════════════════════════════════
  //  PROCESSAR PAGAMENTO
  // ═══════════════════════════════════════
  async process(params) {
    const { type, transactionId, itemId, itemName, amount, paymentMethod, plan, userId } = params;

    console.log("[PAYMENT] Processando:", type, paymentMethod, amount);

    switch (paymentMethod) {
      case "pix":
        return this.processPix(params);
      case "credit_card":
        return this.processCreditCard(params);
      case "boleto":
        return this.processBoleto(params);
      default:
        return this.processPix(params);
    }
  },

  // ═══════════════════════════════════════
  //  PIX
  // ═══════════════════════════════════════
  async processPix(params) {
    const { transactionId, itemId, itemName, amount, type, plan, userId } = params;

    App.openModal("Pagamento via PIX", `
      <div style="text-align: center;">
        <div style="width: 80px; height: 80px; border-radius: 24px; background: rgba(46,204,113,0.12); display: flex; align-items: center; justify-content: center; margin: 0 auto 20px;">
          <i class="ph ph-qr-code" style="font-size: 40px; color: #2ECC71;"></i>
        </div>
        <div style="font-size: 22px; font-weight: 900; color: #fff; margin-bottom: 8px;">Gerando PIX...</div>
        <div style="font-size: 14px; color: rgba(255,255,255,0.4); margin-bottom: 24px;">
          Aguarde, estamos criando seu código PIX
        </div>
        <div id="pix-qrcode" style="width: 200px; height: 200px; margin: 0 auto 20px; background: #fff; border-radius: 16px; display: flex; align-items: center; justify-content: center;">
          <div class="spin" style="width: 32px; height: 32px; border: 3px solid #ddd; border-top-color: #2ECC71; border-radius: 50%;"></div>
        </div>
        <div id="pix-code" style="padding: 12px; background: rgba(255,255,255,0.05); border-radius: 12px; margin-bottom: 16px; word-break: break-all; font-size: 12px; color: rgba(255,255,255,0.6);">
          Gerando código...
        </div>
        <button onclick="Payment.copyPixCode()" style="
          width: 100%; padding: 14px; border: none; border-radius: 14px;
          background: linear-gradient(135deg, #2ECC71, #27AE60);
          color: #fff; font-size: 15px; font-weight: 800; cursor: pointer;
        ">
          <i class="ph ph-copy" style="margin-right: 8px;"></i>Copiar Código PIX
        </button>
      </div>
    `);

    try {
      const response = await fetch(this.API_BASE + "/create-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Transaction-Id": transactionId },
        body: JSON.stringify({
          type, plan, itemId, itemName, amount,
          paymentMethod: "pix", userId, transactionId,
        }),
      });

      const data = await response.json();

      if (data.qr_code) {
        this._pixCode = data.qr_code;

        const qrEl = document.getElementById("pix-qrcode");
        if (qrEl && data.qr_code_base64) {
          qrEl.innerHTML = `<img src="data:image/png;base64,${data.qr_code_base64}" style="width:100%;height:100%;object-fit:contain;padding:10px;">`;
        }

        const codeEl = document.getElementById("pix-code");
        if (codeEl) codeEl.textContent = data.qr_code;

        this.startPolling(transactionId, type, plan);
      }

    } catch (e) {
      console.error("[PAYMENT] Erro PIX:", e);
      App.toast("error", "Erro", "Não foi possível gerar o PIX");
    }
  },

  // ═══════════════════════════════════════
  //  CARTÃO DE CRÉDITO (INPUTS NORMAIS!)
  // ═══════════════════════════════════════
 async processCreditCard(params) {
    const { transactionId, itemId, itemName, amount, type, plan, userId } = params;

    // ═══ SALVA OS PARÂMETROS PRO FORM ═══
    this._currentTransactionId = transactionId;
    this._currentItemId = itemId;
    this._currentItemName = itemName;
    this._currentAmount = amount;
    this._currentType = type;
    this._currentPlan = plan;
    this._currentUserId = userId;

    App.openModal("Pagamento com Cartão", `
      <style>
        .cc-group { margin-bottom: 18px; }
        .cc-label {
          font-size: 11px;
          font-weight: 700;
          color: rgba(255,255,255,0.4);
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin-bottom: 8px;
          display: block;
        }
        .cc-input {
          width: 100%;
          padding: 16px 18px;
          background: rgba(255,255,255,0.06);
          border: 2px solid rgba(255,255,255,0.1);
          border-radius: 14px;
          color: #fff;
          font-size: 16px;
          font-family: var(--font-display);
          font-weight: 600;
          outline: none;
          box-sizing: border-box;
          cursor: text;
          transition: all 0.25s ease;
          -webkit-appearance: none;
          appearance: none;
        }
        .cc-input:focus {
          border-color: #FF5C4D;
          background: rgba(255,92,77,0.05);
          box-shadow: 0 0 0 4px rgba(255,92,77,0.1);
        }
        .cc-input::placeholder {
          color: rgba(255,255,255,0.15);
          font-weight: 400;
        }
        .cc-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 14px;
        }
        .cc-pay-btn {
          width: 100%;
          padding: 20px;
          border: none;
          border-radius: 16px;
          background: linear-gradient(135deg, #FF5C4D, #E04030);
          color: #fff;
          font-size: 17px;
          font-weight: 800;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          transition: all 0.3s;
          box-shadow: 0 8px 32px rgba(255,92,77,0.3);
          margin-top: 24px;
        }
        .cc-pay-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 14px 44px rgba(255,92,77,0.4);
          background: linear-gradient(135deg, #FF7A6B, #FF5C4D);
        }
        .cc-pay-btn:active { transform: translateY(0); }
        .cc-pay-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
          transform: none;
        }
        .cc-total {
          padding: 20px;
          background: linear-gradient(135deg, rgba(255,92,77,0.08), rgba(255,92,77,0.02));
          border: 1px solid rgba(255,92,77,0.12);
          border-radius: 16px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-top: 8px;
        }
        .cc-card-visual {
          background: linear-gradient(135deg, #1a1a2e, #16213e);
          border: 1px solid rgba(255,255,255,0.06);
          border-radius: 20px;
          padding: 24px;
          margin-bottom: 24px;
          position: relative;
          overflow: hidden;
        }
        .cc-card-visual::before {
          content: '';
          position: absolute;
          top: -50%;
          right: -50%;
          width: 200px;
          height: 200px;
          background: radial-gradient(circle, rgba(255,92,77,0.1), transparent);
          border-radius: 50%;
        }
      </style>

      <div>
        <!-- Header -->
        <div style="display: flex; align-items: center; gap: 14px; margin-bottom: 24px;">
          <div style="width: 52px; height: 52px; border-radius: 16px; background: linear-gradient(135deg, rgba(59,130,246,0.15), rgba(59,130,246,0.05)); display: flex; align-items: center; justify-content: center;">
            <i class="ph ph-credit-card" style="font-size: 26px; color: #3B82F6;"></i>
          </div>
          <div>
            <div style="font-size: 20px; font-weight: 900; color: #fff;">Dados do Cartão</div>
            <div style="font-size: 12px; color: rgba(255,255,255,0.35); display: flex; align-items: center; gap: 6px; margin-top: 2px;">
              <i class="ph ph-shield-check" style="font-size: 14px; color: #2ECC71;"></i>
              Pagamento 100% seguro via Mercado Pago
            </div>
          </div>
        </div>

        <!-- Card visual -->
        <div class="cc-card-visual">
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 30px;">
            <div style="width: 42px; height: 32px; border-radius: 8px; background: linear-gradient(135deg, #FFD700, #FFA500); opacity: 0.8;"></div>
            <i class="ph ph-contactless-payment" style="font-size: 24px; color: rgba(255,255,255,0.15);"></i>
          </div>
          <div id="cc-display-number" style="font-size: 22px; font-weight: 700; color: rgba(255,255,255,0.6); letter-spacing: 3px; margin-bottom: 20px; font-family: var(--font-mono);">
            •••• •••• •••• ••••
          </div>
          <div style="display: flex; justify-content: space-between; align-items: flex-end;">
            <div>
              <div style="font-size: 9px; color: rgba(255,255,255,0.2); text-transform: uppercase; letter-spacing: 1px; margin-bottom: 4px;">Titular</div>
              <div id="cc-display-name" style="font-size: 13px; color: rgba(255,255,255,0.5); font-weight: 700; text-transform: uppercase;">SEU NOME</div>
            </div>
            <div style="text-align: right;">
              <div style="font-size: 9px; color: rgba(255,255,255,0.2); text-transform: uppercase; letter-spacing: 1px; margin-bottom: 4px;">Validade</div>
              <div id="cc-display-exp" style="font-size: 13px; color: rgba(255,255,255,0.5); font-weight: 700;">MM/AA</div>
            </div>
          </div>
        </div>

        <!-- Formulário com INPUTS NORMAIS -->
        <form id="form-checkout" onsubmit="event.preventDefault(); Payment.submitCardForm();">

          <!-- Número do Cartão -->
          <div class="cc-group">
            <label class="cc-label">Número do Cartão</label>
            <input class="cc-input" id="cc-number" placeholder="0000 0000 0000 0000"
              maxlength="19" inputmode="numeric" autocomplete="cc-number"
              oninput="Payment.formatCardNumber(this)">
          </div>

          <!-- Validade + CVV -->
          <div class="cc-row">
            <div class="cc-group">
              <label class="cc-label">Validade</label>
              <input class="cc-input" id="cc-exp" placeholder="MM/AA"
                maxlength="5" inputmode="numeric" autocomplete="cc-exp"
                oninput="Payment.formatExpiry(this)">
            </div>
            <div class="cc-group">
              <label class="cc-label">CVV</label>
              <input class="cc-input" id="cc-cvv" placeholder="123"
                maxlength="4" inputmode="numeric" autocomplete="cc-csc"
                oninput="this.value = this.value.replace(/\\D/g, '')">
            </div>
          </div>

          <!-- Nome no Cartão -->
          <div class="cc-group">
            <label class="cc-label">Nome no Cartão</label>
            <input class="cc-input" id="cc-name" placeholder="Como está no cartão"
              autocomplete="cc-name" oninput="Payment.updateCardDisplay()">
          </div>

          <!-- CPF do Titular -->
          <div class="cc-group">
            <label class="cc-label">CPF do Titular</label>
            <input class="cc-input" id="cc-cpf" placeholder="000.000.000-00"
              maxlength="14" inputmode="numeric" autocomplete="off"
              oninput="this.value = this.value.replace(/\\D/g, '').replace(/(\\d{3})(\\d)/, '$1.$2').replace(/(\\d{3})(\\d)/, '$1.$2').replace(/(\\d{3})(\\d{1,2})$/, '$1-$2')">
          </div>

          <!-- E-mail -->
          <div class="cc-group">
            <label class="cc-label">E-mail</label>
            <input class="cc-input" id="cc-email" type="email" placeholder="seu@email.com"
              autocomplete="email">
          </div>

          <!-- Total -->
          <div class="cc-total">
            <div>
              <div style="font-size: 12px; color: rgba(255,255,255,0.35); margin-bottom: 4px; text-transform: uppercase; letter-spacing: 0.5px;">Total a pagar</div>
              <div style="font-size: 32px; font-weight: 900; color: #FF5C4D;">
                R$ ${(amount / 100).toFixed(2).replace(".", ",")}
              </div>
            </div>
            <div style="width: 60px; height: 60px; border-radius: 20px; background: rgba(255,92,77,0.1); display: flex; align-items: center; justify-content: center;">
              <i class="ph ph-currency-circle-dollar" style="font-size: 30px; color: #FF5C4D;"></i>
            </div>
          </div>

          <!-- Botão Pagar -->
          <button type="submit" id="btn-pay-card" class="cc-pay-btn">
            <i class="ph ph-lock-key" style="font-size: 22px;"></i>
            Pagar R$ ${(amount / 100).toFixed(2).replace(".", ",")}
          </button>
        </form>

        <!-- Rodapé -->
        <div style="text-align: center; margin-top: 16px; font-size: 11px; color: rgba(255,255,255,0.15); display: flex; align-items: center; justify-content: center; gap: 8px;">
          <i class="ph ph-lock" style="font-size: 13px;"></i>
          Seus dados são criptografados e processados pelo Mercado Pago
        </div>
      </div>
    `);
  },

  // ═══ FORMATAÇÃO DO CARTÃO ═══

  formatCardNumber(input) {
    let v = input.value.replace(/\D/g, "");
    v = v.substring(0, 16);
    // Adiciona espaços a cada 4 dígitos
    v = v.replace(/(\d{4})(?=\d)/g, "$1 ");
    (input as HTMLInputElement).value = v;
    this.updateCardDisplay();
  },

  formatExpiry(input) {
    let v = input.value.replace(/\D/g, "");
    v = v.substring(0, 4);
    if (v.length >= 2) {
      v = v.substring(0, 2) + "/" + v.substring(2);
    }
    (input as HTMLInputElement).value = v;
    this.updateCardDisplay();
  },

  updateCardDisplay() {
    const number = document.getElementById("cc-number")?.value || "";
    const name = document.getElementById("cc-name")?.value || "";
    const exp = document.getElementById("cc-exp")?.value || "";

    const displayNumber = document.getElementById("cc-display-number");
    const displayName = document.getElementById("cc-display-name");
    const displayExp = document.getElementById("cc-display-exp");

    if (displayNumber) {
      // Mostra os últimos 4 dígitos
      const clean = number.replace(/\s/g, "");
      let display = "";
      for (let i = 0; i < 16; i++) {
        if (i < clean.length) {
          display += clean[i];
        } else {
          display += "•";
        }
        if ((i + 1) % 4 === 0 && i < 15) display += " ";
      }
      displayNumber.textContent = display;
    }

    if (displayName) {
      displayName.textContent = name ? name.toUpperCase() : "SEU NOME";
    }

    if (displayExp) {
      displayExp.textContent = exp || "MM/AA";
    }
  },

  // ═══════════════════════════════════════
  //  SUBMITE DO CARTÃO (token via API direta)
  // ═══════════════════════════════════════
   async submitCardForm() {
    const btn = document.getElementById("btn-pay-card");

    const cardNumber = document.getElementById("cc-number")?.value?.replace(/\s/g, "");
    const cardExp = document.getElementById("cc-exp")?.value || "";
    const cardCvv = document.getElementById("cc-cvv")?.value || "";
    const cardName = document.getElementById("cc-name")?.value || "";
    const cardCpf = document.getElementById("cc-cpf")?.value?.replace(/\D/g, "") || "";
    const cardEmail = document.getElementById("cc-email")?.value || "";

    // Validações
    if (!cardNumber || cardNumber.length < 15) {
      App.toast("warning", "Número inválido", "Digite o número completo do cartão");
      return;
    }
    if (!cardExp || cardExp.length < 5) {
      App.toast("warning", "Validade inválida", "Digite MM/AA");
      return;
    }
    if (!cardCvv || cardCvv.length < 3) {
      App.toast("warning", "CVV inválido", "Digite o código de segurança");
      return;
    }
    if (!cardName || cardName.trim().length < 3) {
      App.toast("warning", "Nome inválido", "Digite o nome como está no cartão");
      return;
    }
    if (!cardCpf || cardCpf.length !== 11) {
      App.toast("warning", "CPF inválido", "Digite o CPF completo");
      return;
    }
    if (!cardEmail || !cardEmail.includes("@")) {
      App.toast("warning", "E-mail inválido", "Digite um e-mail válido");
      return;
    }

    const [expMonth, expYear] = cardExp.split("/");
    const fullYear = expYear.length === 2 ? "20" + expYear : expYear;

    if (btn) {
      btn.innerHTML = '<div style="width:22px;height:22px;border:2.5px solid rgba(255,255,255,0.3);border-top-color:#fff;border-radius:50%;animation:spin 0.8s linear infinite;"></div> Gerando token seguro...';
      (btn as HTMLButtonElement).disabled = true;
    }

       try {
      console.log("[PAYMENT] Criando token via SDK...");

      // ═══ ESPERA O SDK CARREGAR ═══
      if (!(window as any).mp) {
        btn && (btn.innerHTML = '<div style="width:22px;height:22px;border:2.5px solid rgba(255,255,255,0.3);border-top-color:#fff;border-radius:50%;animation:spin 0.8s linear infinite;"></div> Carregando sistema seguro...');
        await this.init();
      }

      if (!(window as any).mp) {
        throw new Error("Mercado Pago não carregou. Verifique sua conexão.");
      }

      console.log("[PAYMENT] SDK pronto, criando token...");

      // ═══ USA O SDK DO MERCADO PAGO ═══
      const cardToken = await (window as any).mp.createCardToken({
        cardNumber: cardNumber,
        cardholderName: cardName,
        cardExpirationMonth: expMonth,
        cardExpirationYear: fullYear,
        securityCode: cardCvv,
        identificationType: "CPF",
        identificationNumber: cardCpf,
      });

      console.log("[PAYMENT] Token:", cardToken.id);

      if (btn) {
        btn.innerHTML = '<div style="width:22px;height:22px;border:2.5px solid rgba(255,255,255,0.3);border-top-color:#fff;border-radius:50%;animation:spin 0.8s linear infinite;"></div> Processando pagamento...';
      }

      // Envia pro backend
      await this.submitCardPayment(cardToken.id, {
        transactionId: this._currentTransactionId,
        itemId: this._currentItemId,
        itemName: this._currentItemName,
        amount: this._currentAmount,
        type: this._currentType,
        plan: this._currentPlan,
        userId: this._currentUserId,
        payerEmail: cardEmail,
        cpf: cardCpf,
        paymentMethodId: cardToken.first_six_digits
          ? this.detectCardBrand(cardToken.first_six_digits)
          : "master",
      });

    } catch (e) {
      console.error("[PAYMENT] Erro token:", e);
      App.toast("error", "Erro no cartão", e.message || "Verifique os dados do cartão");
      if (btn) {
        btn.innerHTML = '<i class="ph ph-warning-circle" style="font-size: 22px;"></i> Tentar novamente';
        (btn as HTMLButtonElement).disabled = false;
      }
    }
  },

  // ═══ DETECTA BANDEIRA DO CARTÃO ═══
  detectCardBrand(firstSix) {
    const num = parseInt(firstSix);
    if (num >= 400000 && num <= 499999) return "visa";
    if (num >= 510000 && num <= 559999) return "master";
    if (num >= 340000 && num <= 379999) return "amex";
    if (num >= 300000 && num <= 305999) return "diners";
    if (num >= 601100 && num <= 659999) return "elo";
    return "master";
  },

  // ═══════════════════════════════════════
  //  ENVIA PAGAMENTO PRO BACKEND
  // ═══════════════════════════════════════
  async submitCardPayment(cardToken, params) {
    const { transactionId, itemId, itemName, amount, type, plan, userId, payerEmail, cpf, paymentMethodId } = params;

    try {
      const response = await fetch(this.API_BASE + "/create-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Transaction-Id": transactionId },
        body: JSON.stringify({
          type, plan, itemId, itemName, amount,
          paymentMethod: "credit_card",
          cardToken: cardToken,
          userId, transactionId,
          payerEmail: payerEmail,
          cpf: cpf,
          paymentMethodId: paymentMethodId,
        }),
      });

         const data = await response.json();
      console.log("[PAYMENT] Response completa:", data);

      // ═══ SALVA O PAYMENT ID DO MERCADO PAGO ═══
      const mpPaymentId = data.id || null;

      if (data.status === "approved") {
        console.log("[PAYMENT] ✅ Cartão APROVADO!");
        App.toast("success", "Pagamento aprovado!", "Seu item foi liberado!");
        App.closeModal();
        this.onPaymentApproved(transactionId, type, plan, itemId);

      } else if (data.status === "pending" || data.status === "in_process" || data.status === "in_mediation") {
        App.toast("info", "Pagamento em análise", "Você será notificado quando aprovar");
        this.startPolling(mpPaymentId || transactionId, type, plan);

      } else if (data.status === "rejected") {
        App.toast("error", "Pagamento recusado", data.status_detail || "Tente outro cartão");
        const btn = document.getElementById("btn-pay-card");
        if (btn) {
          btn.innerHTML = '<i class="ph ph-warning-circle" style="font-size: 22px;"></i> Tentar novamente';
          (btn as HTMLButtonElement).disabled = false;
        }

      } else {
        console.error("[PAYMENT] Status inesperado:", data);
        App.toast("warning", "Erro", data.error || data.status_detail || "Tente novamente");
        const btn = document.getElementById("btn-pay-card");
        if (btn) {
          btn.innerHTML = '<i class="ph ph-lock-key" style="font-size: 22px;"></i> Tentar novamente';
          (btn as HTMLButtonElement).disabled = false;
        }
      }

    } catch (e) {
      console.error("[PAYMENT] Erro submit:", e);
      App.toast("error", "Erro", "Não foi possível processar o pagamento");
      const btn = document.getElementById("btn-pay-card");
      if (btn) {
        btn.innerHTML = `<i class="ph ph-warning-circle" style="font-size: 22px;"></i> Tentar novamente`;
        (btn as HTMLButtonElement).disabled = false;
      }
    }
  },

  // ═══════════════════════════════════════
  //  BOLETO
  // ═══════════════════════════════════════
  async processBoleto(params) {
    const { transactionId, itemId, itemName, amount, type, plan, userId } = params;

    App.openModal("Boleto Bancário", `
      <div style="text-align: center;">
        <div style="width: 80px; height: 80px; border-radius: 24px; background: rgba(245,158,11,0.12); display: flex; align-items: center; justify-content: center; margin: 0 auto 20px;">
          <i class="ph ph-barcode" style="font-size: 40px; color: #F59E0B;"></i>
        </div>
        <div style="font-size: 22px; font-weight: 900; color: #fff; margin-bottom: 8px;">Gerando Boleto...</div>
        <div style="font-size: 14px; color: rgba(255,255,255,0.4); margin-bottom: 24px;">
          O boleto será gerado em instantes
        </div>
        <div id="boleto-result"></div>
      </div>
    `);

    try {
      const response = await fetch(this.API_BASE + "/create-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Transaction-Id": transactionId },
        body: JSON.stringify({
          type, plan, itemId, itemName, amount,
          paymentMethod: "boleto", userId, transactionId,
        }),
      });

      const data = await response.json();

      if (data.transaction_details && data.transaction_details.external_resource_url) {
        const el = document.getElementById("boleto-result");
        if (el) {
          el.innerHTML = `
            <a href="${data.transaction_details.external_resource_url}" target="_blank" style="
              display: inline-flex; align-items: center; gap: 10px;
              padding: 16px 32px; border-radius: 14px;
              background: linear-gradient(135deg, #F59E0B, #D97706);
              color: #fff; font-size: 16px; font-weight: 800; text-decoration: none;
            ">
              <i class="ph ph-download-simple" style="font-size: 22px;"></i>
              Abrir Boleto
            </a>
            <div style="font-size: 12px; color: rgba(255,255,255,0.3); margin-top: 16px;">
              Aprovação em até 2 dias úteis
            </div>
          `;
        }
        this.startPolling(transactionId, type, plan);
      }

    } catch (e) {
      console.error("[PAYMENT] Erro boleto:", e);
      App.toast("error", "Erro", "Não foi possível gerar o boleto");
    }
  },

  // ═══════════════════════════════════════
  //  POLLING
  // ═══════════════════════════════════════
     startPolling(paymentRef, type, plan) {
    let attempts = 0;
    const maxAttempts = 30;
    console.log("[PAYMENT] Polling iniciado:", paymentRef);

    const interval = setInterval(async () => {
      attempts++;
      if (attempts > maxAttempts) {
        clearInterval(interval);
        App.toast("warning", "Tempo esgotado", "Verifique o status do pagamento no Mercado Pago");
        return;
      }

      try {
        const response = await fetch(this.API_BASE + "/check-payment/" + paymentRef);
        const data = await response.json();

        console.log("[PAYMENT] Poll #" + attempts + ":", data.status, data.message || "");

        if (data.status === "approved") {
          clearInterval(interval);
          console.log("[PAYMENT] ✅ APROVADO!");
          App.toast("success", "Pagamento aprovado!", "");
          this.onPaymentApproved(paymentRef, type, plan);
        } else if (data.status === "rejected") {
          clearInterval(interval);
          console.log("[PAYMENT] ❌ RECUSADO:", data.status_detail);
          App.toast("error", "Pagamento recusado", data.status_detail || "Tente outro cartão");
        } else if (data.status === "cancelled") {
          clearInterval(interval);
          App.toast("error", "Pagamento cancelado", "");
        }

      } catch (e) {
        console.log("[PAYMENT] Poll erro:", e.message);
      }
    }, 5000);
  },

  // ═══════════════════════════════════════
  //  PAGAMENTO APROVADO
  // ═══════════════════════════════════════
  onPaymentApproved(transactionId, type, plan, itemId) {
    console.log("[PAYMENT] ✅ APROVADO!", transactionId);

    if (type === "vip") {
      // @ts-check
const prices: Record<string, any> = { monthly: 899, yearly: 14999 };
      ShopPage.completeVipPurchase(plan, prices[plan] || 899, transactionId);
    } else {
      ShopPage.completePurchase(itemId, transactionId);
    }
  },

  // ═══════════════════════════════════════
  //  COPIAR PIX
  // ═══════════════════════════════════════
  copyPixCode() {
    if (this._pixCode) {
      navigator.clipboard.writeText(this._pixCode);
      App.toast("success", "Copiado!", "Código PIX copiado!");
    }
  },
};