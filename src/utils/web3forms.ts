export const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit';
export const WEB3FORMS_ACCESS_KEY =
  process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY || 'd47e2f66-2795-43c6-8500-a4bc3d757c75';

export interface Web3FormsPayload {
  name: string;
  email: string;
  subject: string;
  message: string;
  formType?: string;
  extraFields?: Record<string, string | number | boolean | undefined | null>;
}

/**
 * Dispatches student queries, contact inquiries, applications, and non-secret
 * verification audit alerts to the configured Web3Forms mailbox directly from the browser.
 * Never throws so database workflows remain resilient even if external mail blocks/rate-limits.
 */
export async function submitWeb3Forms(
  payload: Web3FormsPayload
): Promise<{ success: boolean; message?: string }> {
  if (typeof window === 'undefined' || !WEB3FORMS_ACCESS_KEY) {
    return { success: false, message: 'Web3Forms unavailable' };
  }

  try {
    const formData = new FormData();
    formData.append('access_key', WEB3FORMS_ACCESS_KEY);
    formData.append('from_name', 'RIS NextGen LMS');
    formData.append('name', payload.name.trim() || 'RIS NextGen User');
    formData.append('email', payload.email.trim());
    formData.append('replyto', payload.email.trim());
    formData.append('subject', payload.subject.trim());
    formData.append('form_type', payload.formType || 'Portal Submission');
    formData.append('message', payload.message.trim());

    if (payload.extraFields) {
      for (const [key, val] of Object.entries(payload.extraFields)) {
        if (val !== undefined && val !== null && String(val).trim() !== '') {
          formData.append(key, String(val).trim());
        }
      }
    }

    const response = await fetch(WEB3FORMS_ENDPOINT, {
      method: 'POST',
      body: formData
    });

    const data = await response.json().catch(() => ({}));
    return {
      success: Boolean(response.ok && data?.success),
      message: data?.message
    };
  } catch {
    return { success: false, message: 'Network error delivering Web3Forms alert' };
  }
}
