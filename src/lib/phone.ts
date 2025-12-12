export function normalizePhone(input: string): string {
  // Minimal normalization for assessment:
  // - trim
  // - remove spaces, dashes, parentheses
  // - keep leading +
  const trimmed = input.trim();
  const normalized = trimmed.replace(/[()\s-]/g, '');
  return normalized;
}

