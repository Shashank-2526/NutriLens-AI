const DEVANAGARI_REGEX = /[\u0900-\u097F]/;
const KANNADA_REGEX = /[\u0C80-\u0CFF]/;

export function detectLanguage(text = '', fallback = 'en') {
  if (!text || typeof text !== 'string') return fallback;
  if (KANNADA_REGEX.test(text)) return 'kn';
  if (DEVANAGARI_REGEX.test(text)) return 'hi';

  const lower = text.toLowerCase();
  const knHints = ['tindidde', 'oota', 'hege', 'kannada', 'eshtu', 'calories eshtu', 'balehannu', 'avalakki'];
  const hiHints = ['khaya', 'khana', 'nashta', 'hindi', 'kya', 'kitna', 'kitni', 'batao'];

  if (knHints.some((w) => lower.includes(w))) return 'kn';
  if (hiHints.some((w) => lower.includes(w))) return 'hi';

  return fallback || 'en';
}

export function getLanguageName(code) {
  switch (code) {
    case 'hi':
      return 'Hindi';
    case 'kn':
      return 'Kannada';
    default:
      return 'English';
  }
}
