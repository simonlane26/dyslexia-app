export interface DsaEnquiryEmailInput {
  name: string;
  email: string;
  role: string | null;
  institution: string | null;
  message: string | null;
}

const ROLE_LABELS: Record<string, string> = {
  student: 'Student',
  assessor: 'Needs assessor',
  disability_service: 'University disability service',
  parent_guardian: 'Parent/guardian',
  other: 'Other',
};

function roleLabel(role: string | null): string {
  return role ? (ROLE_LABELS[role] ?? role) : 'Not specified';
}

// Sent to DyslexiaWrite — a plain notification, not a marketing template,
// since this is a one-off enquiry that gets a manual reply (and eventually
// an invoice) from a person, not an automated flow.
export function buildDsaEnquiryNotification({ name, email, role, institution, message }: DsaEnquiryEmailInput) {
  const subject = `DSA licence enquiry — ${name}`;

  const text = [
    `Name: ${name}`,
    `Email: ${email}`,
    `Role: ${roleLabel(role)}`,
    `Institution/assessor: ${institution || 'Not specified'}`,
    '',
    'Message:',
    message || '(none)',
  ].join('\n');

  const html = `
  <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; color: #2C2C2A;">
    <p style="font-size: 15px; font-weight: 700; color: #2F7A6B; margin: 0 0 16px;">New DSA licence enquiry</p>
    <table style="font-size: 14px; line-height: 1.6; border-collapse: collapse;">
      <tr><td style="padding: 4px 12px 4px 0; color: #6B6558;">Name</td><td>${escapeHtml(name)}</td></tr>
      <tr><td style="padding: 4px 12px 4px 0; color: #6B6558;">Email</td><td><a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a></td></tr>
      <tr><td style="padding: 4px 12px 4px 0; color: #6B6558;">Role</td><td>${escapeHtml(roleLabel(role))}</td></tr>
      <tr><td style="padding: 4px 12px 4px 0; color: #6B6558;">Institution/assessor</td><td>${escapeHtml(institution || 'Not specified')}</td></tr>
    </table>
    <p style="font-size: 14px; line-height: 1.6; margin: 16px 0 0; white-space: pre-wrap;">${escapeHtml(message || '(no message)')}</p>
  </div>`;

  return { subject, text, html };
}

// Sent to the enquirer — sets expectations: a person will reply, and an
// invoice follows manually rather than an instant checkout.
export function buildDsaEnquiryConfirmation({ name }: { name: string }) {
  const firstName = name.split(' ')[0] || name;
  const subject = 'We’ve got your DSA licence enquiry';

  const text = [
    `Hi ${firstName},`,
    '',
    'Thanks for your interest in a DyslexiaWrite DSA licence.',
    '',
    'We’ll be in touch shortly — usually within 1–2 working days — to confirm the details and send an invoice. There’s nothing else to do on your end right now.',
    '',
    'If you have any documents from your needs assessment you’d like to share in the meantime, just reply to this email.',
    '',
    '— DyslexiaWrite',
  ].join('\n');

  const html = `
  <div style="font-family: Atkinson Hyperlegible, Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 32px 20px; color: #2C2C2A;">
    <p style="font-size: 15px; font-weight: 600; color: #2F7A6B; margin: 0 0 20px;">DyslexiaWrite</p>
    <p style="font-size: 17px; line-height: 1.6; margin: 0 0 20px;">Hi ${escapeHtml(firstName)},</p>
    <p style="font-size: 15px; line-height: 1.6; margin: 0 0 20px;">Thanks for your interest in a DyslexiaWrite DSA licence.</p>
    <p style="font-size: 15px; line-height: 1.6; margin: 0 0 20px;">
      We'll be in touch shortly — usually within 1–2 working days — to confirm the details and send an invoice.
      There's nothing else to do on your end right now.
    </p>
    <p style="font-size: 14px; line-height: 1.6; color: #6B6558; background: #F4EEDE; border-radius: 12px; padding: 14px 16px; margin: 0 0 20px;">
      If you have any documents from your needs assessment you'd like to share in the meantime, just reply to this email.
    </p>
    <p style="font-size: 12px; color: #888780; margin: 28px 0 0;">DyslexiaWrite Ltd · dyslexiawrite.com</p>
  </div>`;

  return { subject, text, html };
}

function escapeHtml(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string));
}
