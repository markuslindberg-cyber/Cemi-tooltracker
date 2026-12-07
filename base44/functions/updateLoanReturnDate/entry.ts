import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';
import { escapeHtml } from '../../shared/emailSafe.ts';

// Directly update the return date on an approved loan (no approval needed)
// Used for setting an EARLIER return date
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { loan_request_id, new_return_date, comment } = await req.json();

    const loanRequest = await base44.entities.LoanRequest.get(loan_request_id);
    if (!loanRequest) return Response.json({ error: 'Loan request not found' }, { status: 404 });

    // Rollkontroll: tilldelad person, admin eller ägare
    const isAssigned = user.email === loanRequest.assigned_to_email;
    const isRequester = user.email === loanRequest.requested_by_email;
    if (!isAssigned && !isRequester && !['admin', 'ägare'].includes(user.role)) {
      return Response.json({ error: 'Forbidden: Ingen behörighet att ändra detta datum' }, { status: 403 });
    }

    await base44.asServiceRole.entities.LoanRequest.update(loan_request_id, {
      default_return_date: new_return_date,
      requester_comment: comment || loanRequest.requester_comment || ''
    });

    // Notify approver about the earlier return date
    await base44.integrations.Core.SendEmail({
      to: loanRequest.approver_email,
      subject: `Ändrat återlämningsdatum: ${loanRequest.tool_names.join(', ')}`,
      body: `Hej ${escapeHtml(loanRequest.approver_name)},<br><br>Återlämningsdatumet för lånade maskiner har ändrats:<br><br>Maskiner: ${escapeHtml(loanRequest.tool_names.join(', '))}<br>Nytt återlämningsdatum: ${escapeHtml(new_return_date)}<br>Ändrat av: ${escapeHtml(user.full_name)}<br><br>Kommentar: ${escapeHtml(comment || 'Ingen kommentar')}`
    });

    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});