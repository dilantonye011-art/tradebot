import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

/**
 * Envoie un email de notification à un client.
 * Ne bloque pas l'application si l'envoi échoue (erreur loguée seulement).
 */
export async function sendNotificationEmail(
  to: string,
  subject: string,
  htmlContent: string
) {
  try {
    const { data, error } = await resend.emails.send({
      from: process.env.EMAIL_FROM ?? 'onboarding@resend.dev', // ← expéditeur configurable
      to,
      subject,
      html: htmlContent,
    });

    if (error) {
      console.error('❌ Erreur envoi email Resend :', error);
      return { success: false };
    }

    console.log('✅ Email envoyé à', to, '(id:', data?.id, ')');
    return { success: true };
  } catch (err) {
    console.error('❌ Exception envoi email :', err);
    return { success: false };
  }
}
