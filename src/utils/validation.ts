const DOMAIN_TYPO_SUGGESTIONS: Record<string, string> = {
  'gamil.com': 'gmail.com',
  'gmial.com': 'gmail.com',
  'gmaill.com': 'gmail.com',
  'gmal.com': 'gmail.com',
  'gmail.co': 'gmail.com',
  'gmail.con': 'gmail.com',
  'gmail.cm': 'gmail.com',
  'gnail.com': 'gmail.com',
  'gmai.com': 'gmail.com',
  'outlok.com': 'outlook.com',
  'hotmal.com': 'hotmail.com',
  'yaho.com': 'yahoo.com',
  'yahooo.com': 'yahoo.com'
};

const DISPOSABLE_DOMAINS = new Set([
  'mailinator.com',
  'tempmail.com',
  'temp-mail.org',
  '10minutemail.com',
  '10minutemail.net',
  'guerrillamail.com',
  'sharklasers.com',
  'yopmail.com',
  'trashmail.com',
  'throwawaymail.com',
  'fakeinbox.com',
  'getnada.com',
  'dispostable.com',
  'maildrop.cc',
  'mohmal.com'
]);

const EMAIL_RE = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/;

export function validateClientEmail(raw: string): {
  valid: boolean;
  isGoogleMail?: boolean;
  suggestion?: string;
  error?: string;
} {
  const email = raw.trim().toLowerCase();
  if (!email) return { valid: false, error: 'Email address is required.' };
  if (!EMAIL_RE.test(email)) {
    return { valid: false, error: 'Enter a valid email format (example: name@gmail.com).' };
  }
  const [local, domain] = email.split('@');
  if (!domain || !domain.includes('.') || domain.endsWith('.invalid')) {
    return { valid: false, error: 'Enter a valid email domain (e.g., gmail.com).' };
  }
  const suggestionDomain = DOMAIN_TYPO_SUGGESTIONS[domain];
  if (suggestionDomain) {
    return {
      valid: false,
      suggestion: `${local}@${suggestionDomain}`,
      error: `Did you mean ${local}@${suggestionDomain}?`
    };
  }
  if (DISPOSABLE_DOMAINS.has(domain)) {
    return {
      valid: false,
      error: 'Disposable email addresses are not allowed. Use a valid Gmail or active email ID.'
    };
  }
  return {
    valid: true,
    isGoogleMail: domain === 'gmail.com' || domain === 'googlemail.com'
  };
}
