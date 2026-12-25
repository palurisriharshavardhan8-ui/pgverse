// PGVERSE Edge Function: Razorpay Resident Rent Webhook (Signature-Verified & Idempotent)
// Deploy with: supabase functions deploy razorpay-rent-webhook
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

async function verifyRazorpaySignature(body: string, signature: string, secret: string): Promise<boolean> {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(body));
  const expected = Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  return expected === signature;
}

Deno.serve(async (req: Request) => {
  if (req.method !== 'POST') {
    return new Response('Method Not Allowed', { status: 405 });
  }

  const webhookSecret = Deno.env.get('RAZORPAY_RENT_WEBHOOK_SECRET');
  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

  if (!webhookSecret || !supabaseUrl || !serviceRoleKey) {
    return new Response(
      JSON.stringify({ error: 'Webhook secrets not configured (sandbox/mock mode)' }),
      { status: 503, headers: { 'Content-Type': 'application/json' } },
    );
  }

  const rawBody = await req.text();
  const signature = req.headers.get('x-razorpay-signature') ?? '';

  const isValid = await verifyRazorpaySignature(rawBody, signature, webhookSecret);
  if (!isValid) {
    return new Response(JSON.stringify({ error: 'Invalid webhook signature' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const payload = JSON.parse(rawBody) as { event?: string; payload?: { payment?: { entity?: { id?: string } } } };
  const eventId = req.headers.get('x-razorpay-event-id') ?? payload.payload?.payment?.entity?.id;

  if (!eventId) {
    return new Response(JSON.stringify({ error: 'Missing provider event ID' }), { status: 400 });
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey);

  // Idempotency check via unique provider_event_id
  const { error: insertError } = await supabase.from('payment_webhook_events').insert({
    provider: 'razorpay',
    provider_event_id: eventId,
    event_type: payload.event ?? 'unknown',
    payload,
    status: 'processed',
    processed_at: new Date().toISOString(),
  });

  if (insertError?.code === '23505') {
    return new Response(JSON.stringify({ status: 'duplicate_ignored' }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  if (insertError) {
    return new Response(JSON.stringify({ error: insertError.message }), { status: 500 });
  }

  return new Response(JSON.stringify({ status: 'ok', event_id: eventId }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
});
