/** Canonical E.164 for India-first input (10-digit mobile, 91…, +91…, 0-prefix). */
export const normalizePhoneE164 = (input: string): string => {
  const trimmed = (input ?? '').trim();
  if (!trimmed) return '';

  const digitsOnly = trimmed.replace(/\D/g, '');
  if (!digitsOnly) return '';

  // 09876543210 → +919876543210
  if (digitsOnly.length === 11 && digitsOnly.startsWith('0')) {
    return `+91${digitsOnly.slice(1)}`;
  }

  // 9876543210
  if (digitsOnly.length === 10) {
    return `+91${digitsOnly}`;
  }

  // 919876543210
  if (digitsOnly.length === 12 && digitsOnly.startsWith('91')) {
    return `+${digitsOnly}`;
  }

  if (trimmed.startsWith('+') || digitsOnly.length > 10) {
    return `+${digitsOnly}`;
  }

  return `+${digitsOnly}`;
};

/** 10-digit Indian mobile core, if parseable. */
export const getTenDigitMobile = (input: string): string | null => {
  const digits = (input ?? '').replace(/\D/g, '');
  if (digits.length === 10) return digits;
  if (digits.length === 12 && digits.startsWith('91')) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith('0')) return digits.slice(1);
  return null;
};

/** All formats that might exist in `users.phone` from older data imports. */
export const getPhoneLookupVariants = (input: string): string[] => {
  const set = new Set<string>();
  const canonical = normalizePhoneE164(input);
  const ten = getTenDigitMobile(input);
  const digits = (input ?? '').replace(/\D/g, '');

  if (canonical) set.add(canonical);
  if (ten) {
    set.add(ten);
    set.add(`91${ten}`);
    set.add(`+91${ten}`);
  }
  if (digits) {
    set.add(digits);
    set.add(`+${digits}`);
  }
  if (input?.trim()) set.add(input.trim());

  return Array.from(set).filter(Boolean);
};

/** Formats to try with Supabase Auth (E.164 first). */
export const getAuthPhoneCandidates = (input: string): string[] => {
  const ordered: string[] = [];
  const canonical = normalizePhoneE164(input);
  if (canonical) ordered.push(canonical);

  for (const v of getPhoneLookupVariants(input)) {
    if (!ordered.includes(v)) ordered.push(v);
  }

  return ordered;
};
