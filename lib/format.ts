/** "2026-09-18" → "Sep 18, 2026" (fixed to UTC so the server and browser agree). */
export const niceDate = (d: string) => {
  const t = Date.parse(d + 'T12:00:00Z');
  return isNaN(t) ? d : new Date(t).toLocaleDateString('en-CA', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
};
