// Haversine distance in km
export function haversineKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// Simulated device GPS — returns a KL-ish default location for demo,
// or the browser geolocation if available.
export function getDeviceLocation(): Promise<{ lat: number; lng: number }> {
  return new Promise((resolve) => {
    // Simulated GPS fallback: Subang Jaya area (SS15)
    const fallback = { lat: 3.0738, lng: 101.5872 };
    if (!("geolocation" in navigator)) {
      resolve(fallback);
      return;
    }
    let resolved = false;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        resolved = true;
        resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude });
      },
      () => {
        if (!resolved) resolve(fallback);
      },
      { timeout: 4000, maximumAge: 60000 }
    );
    // hard timeout fallback
    setTimeout(() => {
      if (!resolved) resolve(fallback);
    }, 4500);
  });
}
