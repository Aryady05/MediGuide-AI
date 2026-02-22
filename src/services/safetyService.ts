export const EMERGENCY_KEYWORDS = [
  'chest pain',
  'difficulty breathing',
  'shortness of breath',
  'severe bleeding',
  'loss of consciousness',
  'seizure',
  'stroke',
  'suicide',
  'self-harm',
  'cannot breathe',
  'heart attack',
  'unconscious'
];

export function checkEmergency(text: string): boolean {
  const lowerText = text.toLowerCase();
  return EMERGENCY_KEYWORDS.some(keyword => lowerText.includes(keyword));
}
