/**
 * Provider adapter: credentials stay on the server.
 * Configure Twilio/WhatsApp credentials and implement sendWithProvider().
 * Until configured, this safely reports "queued" rather than pretending a message was delivered.
 */
export async function sendNotification({ recipients, message, channel = 'whatsapp' }) {
  if (!Array.isArray(recipients) || recipients.length === 0) {
    return { status: 'skipped', sent: 0, detail: 'No valid recipients were selected.' };
  }
  // TODO: call Twilio Messaging / WhatsApp Cloud API here, then return provider delivery IDs.
  console.info(`[notification:${channel}] adapter not configured; ${recipients.length} recipient(s) not sent.`);
  return { status: 'not_configured', sent: 0, queued: recipients.length, detail: 'Connect a messaging provider to enable delivery.' };
}
