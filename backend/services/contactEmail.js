const RECIPIENT = 'syncronai99@gmail.com';

async function sendContactEmail(inquiry) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.CONTACT_FROM_EMAIL;

  if (!apiKey || !from) {
    const error = new Error('RESEND_API_KEY and CONTACT_FROM_EMAIL must be configured');
    error.code = 'EMAIL_CONFIGURATION_MISSING';
    throw error;
  }

  const details = [
    `Name: ${inquiry.name}`,
    `Email: ${inquiry.email}`,
    `Phone: ${inquiry.phone || 'Not provided'}`,
    `Company: ${inquiry.company || 'Not provided'}`,
    `Service: ${inquiry.service || 'Not provided'}`,
    '',
    'Message:',
    inquiry.message
  ].join('\n');

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      from,
      to: [RECIPIENT],
      reply_to: inquiry.email,
      subject: 'New Syncro AI contact form inquiry',
      text: details
    }),
    signal: AbortSignal.timeout(10000)
  });

  if (!response.ok) {
    throw new Error(`Resend returned HTTP ${response.status}`);
  }
}

module.exports = sendContactEmail;
