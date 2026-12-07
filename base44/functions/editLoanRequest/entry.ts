import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

// Redigera ett lån (återlämningsdatum, låntagare, destination, kommentar).
// Ersätter direkt uppdatering från klienten så att LoanRequest bara kan ändras via servern.
// Status kan INTE ändras här.
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { loan_request_id, ...changes } = await req.json();
    if (!loan_request_id) return Response.json({ error: 'loan_request_id krävs' }, { status: 400 });

    const loan = await base44.asServiceRole.entities.LoanRequest.get(loan_request_id).catch(() => null);
    if (!loan) return Response.json({ error: 'Låneförfrågan hittades inte' }, { status: 404 });

    // Samma personer som kan öppna "Redigera lån" i appen
    const isAdmin = ['admin', 'ägare', 'admin_lokalvård'].includes(user.role);
    const isApprover = loan.approver_email === user.email;
    const isDestManager = loan.destination_location_manager_email === user.email;
    if (!isAdmin && !isApprover && !isDestManager) {
      return Response.json({ error: 'Forbidden: Ingen behörighet att redigera detta lån' }, { status: 403 });
    }

    const ALLOWED_FIELDS = [
      'default_return_date',
      'assigned_to_email',
      'assigned_to_name',
      'destination_location_id',
      'destination_location_name',
      'approver_comment',
    ];
    const update = {};
    for (const key of ALLOWED_FIELDS) {
      if (key in changes) update[key] = changes[key];
    }
    if (Object.keys(update).length === 0) {
      return Response.json({ error: 'Inga ändringar' }, { status: 400 });
    }

    const updated = await base44.asServiceRole.entities.LoanRequest.update(loan_request_id, update);
    return Response.json({ success: true, loanRequest: updated });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});
