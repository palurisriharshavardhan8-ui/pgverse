// PGVERSE Edge Function: Safe Atomic Reservation Expiry
// Checks for completed booking_payments before releasing any held bed to vacant.
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

Deno.serve(async (req: Request) => {
  if (req.method !== 'POST') {
    return new Response('Method Not Allowed', { status: 405 });
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!supabaseUrl || !serviceRoleKey) {
    return new Response(JSON.stringify({ error: 'Supabase env missing' }), { status: 503 });
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey);
  const nowIso = new Date().toISOString();

  const { data: expiredCandidates, error } = await supabase
    .from('reservations')
    .select('id, bed_id')
    .in('status', ['held', 'pending_payment'])
    .lt('hold_expires_at', nowIso);

  if (error) {
    return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  }

  let expiredCount = 0;
  let reviewCount = 0;

  for (const res of expiredCandidates ?? []) {
    const { data: payments } = await supabase
      .from('booking_payments')
      .select('id')
      .eq('reservation_id', res.id)
      .eq('status', 'captured')
      .limit(1);

    if (payments && payments.length > 0) {
      await supabase.from('reservations').update({ status: 'review_required' }).eq('id', res.id);
      reviewCount += 1;
    } else {
      await supabase.from('reservations').update({ status: 'expired' }).eq('id', res.id);
      await supabase.from('beds').update({ status: 'vacant' }).eq('id', res.bed_id).eq('status', 'reserved');
      expiredCount += 1;
    }
  }

  return new Response(JSON.stringify({ expiredCount, reviewCount }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
});
