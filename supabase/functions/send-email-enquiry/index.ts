// PGVERSE Edge Function: Transactional Email Enquiry Notifier (Resend adapter)
// Deploy with: supabase functions deploy send-email-enquiry
// Secrets: RESEND_API_KEY, PGVERSE_FROM_EMAIL

Deno.serve(async (req: Request) => {
  if (req.method !== 'POST') {
    return new Response('Method Not Allowed', { status: 405 });
  }

  const resendApiKey = Deno.env.get('RESEND_API_KEY');
  const fromEmail = Deno.env.get('PGVERSE_FROM_EMAIL') ?? 'enquiries@pgverse.in';

  if (!resendApiKey) {
    return new Response(
      JSON.stringify({
        mode: 'sandbox_mock',
        error: 'RESEND_API_KEY not configured; use mailto: handoff.',
      }),
      { status: 503, headers: { 'Content-Type': 'application/json' } },
    );
  }

  const body = (await req.json()) as {
    to?: string;
    subject?: string;
    text?: string;
  };

  if (!body.to || !body.subject || !body.text) {
    return new Response(JSON.stringify({ error: 'to, subject, and text are required' }), {
      status: 400,
    });
  }

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${resendApiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: fromEmail,
      to: [body.to],
      subject: body.subject,
      text: body.text,
    }),
  });

  const result = await response.json();
  return new Response(JSON.stringify(result), {
    status: response.ok ? 200 : 502,
    headers: { 'Content-Type': 'application/json' },
  });
});
