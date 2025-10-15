import fetch from 'node-fetch';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const { amount_cents, customer_name, customer_email, order_id } = req.body;

  try {
    const body = {
      amount: amount_cents,
      payment_method: "pix",
      pix: {
        expires_in: 3600
      },
      customer: {
        name: customer_name,
        email: customer_email
      },
      metadata: {
        order_id
      }
    };

    const resp = await fetch('https://api.pagar.me/core/v5/transactions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.PAGARME_API_KEY}`
      },
      body: JSON.stringify(body)
    });

    const data = await resp.json();

    if (!resp.ok) {
      console.error('Pagar.me error', data);
      return res.status(500).json({ error: 'Erro criando cobrança PIX', details: data });
    }

    const pixInfo = data?.pix || {};
    const qrCodeUrl = pixInfo?.qr_code_url || (pixInfo?.qr_codes && pixInfo.qr_codes[0]?.download_url);
    const payload = pixInfo?.qrcode || pixInfo?.qrcode_payload || (pixInfo?.qr_codes && pixInfo.qr_codes[0]?.content);

    return res.status(200).json({ 
      transaction_id: data.id,
      qrCodeUrl,
      payload,
      raw: data
    });

  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Erro no servidor' });
  }
      }
