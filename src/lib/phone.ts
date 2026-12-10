/** Returns 01XXXXXXXXX or null. Accepts +8801…, 8801…, 01… with spaces or dashes. */
export function normalizeBdPhone(raw: string) {
  const d = raw.replace(/\D/g, "");
  const m = d.match(/^(?:88)?(01[3-9]\d{8})$/);
  return m ? m[1] : null;
}