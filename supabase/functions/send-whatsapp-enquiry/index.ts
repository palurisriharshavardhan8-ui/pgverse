// PGVERSE Edge Function: WhatsApp Business Cloud API Enquiry Notifier
// Deploy with: supabase functions deploy send-whatsapp-enquiry
// Secrets: WHATSAPP_ACCESS_TOKEN, WHATSAPP_PHONE_NUMBER_ID

Deno.serve(async (req: Request) => {
  if (req.method !== 'POST') {
    return new Response('Method Not Allowed', { status: 405 });
  }

  const accessToken = Deno.env.get('WHATSAPP_ACCESS_TOKEN');
  const phoneNumberId = Deno.env.get('WHATSAPP_PHONE_NUMBER_ID');

  if (!accessToken || !phoneNumberId) {
    return new Response(
      JSON.stringify({
        mode: 'sandbox_mock',
        error: 'WHATSAPP_ACCESS_TOKEN / WHATSAPP_PHONE_NUMBER_ID not configured; use wa.me handoff.',
      }),
      { status: 503, headers: { 'Content-Type': 'application/json' } },
    );
  }

  const body = (await req.json()) as {
    to_e164?: string;
    message_text?: string;
  };

  if (!body.to_e164 || !body.message_text) {
    return new Response(JSON.stringify({ error: 'to_e164 and message_text are required' }), {
      status: 400,
    });
  }

  const response = await fetch(
    `https://graph.facebook.com/v20.0/${phoneNumberId}/messages`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: body.to_e164.replace(/\D/g, ''),
        type: 'text',
        text: { body: body.message_text },
      }),
    },
  );

  const result = await response.json();
  return new Response(JSON.stringify(result), {
    status: response.ok ? 200 : 502,
    headers: { 'Content-Type': 'application/json' },
  });
});
