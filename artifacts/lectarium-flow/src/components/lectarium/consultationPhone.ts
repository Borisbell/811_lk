// Format validation only: this cannot establish that a number exists.
export function normalizeConsultationPhone(value: string): string | null {
  if (!/^\+?[\d\s()-]+$/.test(value.trim())) return null;
  let digits = value.replace(/\D/g, '');
  if (digits.length === 10) digits = `7${digits}`;
  if (digits.length === 11 && digits.startsWith('8')) digits = `7${digits.slice(1)}`;
  if (!/^7[3-9]\d{9}$/.test(digits)) return null;
  if (/^(\d)\1{9}$/.test(digits.slice(1))) return null;
  return `+${digits}`;
}

export function formatConsultationPhone(value: string): string {
  let digits = value.replace(/\D/g, '');
  if (!digits) return value.trim() === '+' ? '+' : '';
  // Keep unsupported country codes and excessive digits visible for validation.
  if ((value.trim().startsWith('+') && !value.trim().startsWith('+7')) || digits.length > 11) return value;
  if (digits.startsWith('8')) digits = `7${digits.slice(1)}`;
  if (!digits.startsWith('7')) digits = `7${digits}`;
  const number = digits.slice(1);
  if (!number) return '+7';
  let formatted = `+7 (${number.slice(0, 3)}`;
  if (number.length > 3) formatted += `) ${number.slice(3, 6)}`;
  if (number.length > 6) formatted += `-${number.slice(6, 8)}`;
  if (number.length > 8) formatted += `-${number.slice(8)}`;
  return formatted;
}
