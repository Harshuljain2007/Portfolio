import { CONTACT_NOTIFICATION_EMAIL } from '@/src/lib/constants';
import { clampString, isValidEmail } from '@/src/lib/validation';
import type { ContactMessageInput } from '@/src/types/portfolio';

export interface EmailForwardResult {
  delivered: boolean;
  needsActivation: boolean;
  errorMessage?: string;
}

const REQUEST_TIMEOUT_MS = 12000;

export function resolveNotificationEmail(profileContactEmail?: string): string {
  const candidate = (profileContactEmail ?? '').trim();
  return isValidEmail(candidate) ? candidate : CONTACT_NOTIFICATION_EMAIL;
}

/**
 * Forwards a validated contact inquiry to Gmail via FormSubmit's CORS AJAX endpoint.
 * Works on both AI Studio and static hosting (GitHub Pages) with zero passwords or secrets.
 * The recipient clicks a one-time confirmation link sent by FormSubmit on the first inquiry.
 */
export async function sendContactEmailNotification(
  input: ContactMessageInput,
  recipientEmail?: string
): Promise<EmailForwardResult> {
  const targetEmail = resolveNotificationEmail(recipientEmail);
  const endpoint = `https://formsubmit.co/ajax/${encodeURIComponent(targetEmail)}`;

  const senderName = clampString(input.senderName, 100);
  const senderEmail = clampString(input.senderEmail, 180);
  const subject = clampString(input.subject, 160);
  const message = clampString(input.message, 3000);

  if (!isValidEmail(senderEmail) || !isValidEmail(targetEmail)) {
    return {
      delivered: false,
      needsActivation: false,
      errorMessage: 'Invalid email address.',
    };
  }

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      referrerPolicy: 'origin-when-cross-origin',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        name: senderName,
        email: senderEmail,
        subject,
        message,
        _subject: `Portfolio Inquiry: ${subject}`,
        _replyto: senderEmail,
        _template: 'table',
        _captcha: 'false',
        _url: typeof window !== 'undefined' ? window.location.href : '',
        _honey: '',
      }),
      signal: controller.signal,
    });

    const data = (await response.json().catch(() => null)) as {
      success?: boolean | string;
      message?: string;
    } | null;

    const succeeded =
      response.ok && (data?.success === true || data?.success === 'true');

    if (succeeded) {
      return { delivered: true, needsActivation: false };
    }

    const msg = typeof data?.message === 'string' ? data.message : '';
    const lower = msg.toLowerCase();
    if (lower.includes('activat') || lower.includes('confirm')) {
      return {
        delivered: false,
        needsActivation: true,
        errorMessage: msg,
      };
    }

    if (lower.includes('web server')) {
      return {
        delivered: false,
        needsActivation: false,
        errorMessage: 'FormSubmit could not verify the site referrer URL. Try from the live GitHub Pages URL or a fresh tab.',
      };
    }

    return {
      delivered: false,
      needsActivation: false,
      errorMessage:
        msg ||
        `Email forwarding service returned HTTP ${response.status}.`,
    };
  } catch (error) {
    const isTimeout = error instanceof DOMException && error.name === 'AbortError';
    return {
      delivered: false,
      needsActivation: false,
      errorMessage: isTimeout
        ? 'Email forwarding timed out.'
        : error instanceof Error
          ? error.message
          : 'Network error while forwarding email.',
    };
  } finally {
    window.clearTimeout(timeoutId);
  }
}
