// Malaysia timezone UTC+8 helpers. All promotion expiry logic is based on Malaysia local time.

export function getMalaysiaNow(): Date {
  // Get current time in UTC+8 regardless of user's local timezone
  const now = new Date();
  const utcMs = now.getTime() + now.getTimezoneOffset() * 60000;
  return new Date(utcMs + 8 * 3600000);
}

// 0=Sun .. 6=Sat in Malaysia time
export function getMalaysiaWeekday(): number {
  return getMalaysiaNow().getDay();
}

// "HH:mm" in Malaysia time
export function getMalaysiaHHMM(): string {
  const d = getMalaysiaNow();
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

export function isPromoLiveToday(validDays: number[]): boolean {
  if (!validDays || validDays.length === 0) return false;
  const today = getMalaysiaWeekday();
  return validDays.includes(today);
}

// A promo is active for consumer feed if:
// - status === "active"
// - today's weekday is in valid_days
// - current MY time <= end_time
export function isPromoVisibleToConsumer(validDays: number[], endTime: string): boolean {
  if (!isPromoLiveToday(validDays)) return false;
  const nowHHMM = getMalaysiaHHMM();
  return nowHHMM <= endTime;
}

// For merchant dashboard "expired" tab: not live today OR past end time
export function isPromoExpired(validDays: number[], endTime: string): boolean {
  if (!isPromoLiveToday(validDays)) return true;
  const nowHHMM = getMalaysiaHHMM();
  return nowHHMM > endTime;
}
