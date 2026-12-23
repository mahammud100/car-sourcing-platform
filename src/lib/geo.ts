export const locations = [
  { name: "London", region: "Greater London", lat: 51.5074, lng: -0.1278 },
  { name: "Manchester", region: "North West", lat: 53.4808, lng: -2.2426 },
  { name: "Birmingham", region: "West Midlands", lat: 52.4862, lng: -1.8904 },
  { name: "Leeds", region: "Yorkshire", lat: 53.8008, lng: -1.5491 },
  { name: "Glasgow", region: "Scotland", lat: 55.8642, lng: -4.2518 },
  { name: "Bristol", region: "South West", lat: 51.4545, lng: -2.5879 },
  { name: "Cardiff", region: "Wales", lat: 51.4816, lng: -3.1791 },
  { name: "Newcastle", region: "North East", lat: 54.9783, lng: -1.6178 },
  { name: "Nottingham", region: "East Midlands", lat: 52.9548, lng: -1.1581 },
  { name: "Sheffield", region: "Yorkshire", lat: 53.3811, lng: -1.4701 },
  { name: "Liverpool", region: "North West", lat: 53.4084, lng: -2.9916 },
  { name: "Edinburgh", region: "Scotland", lat: 55.9533, lng: -3.1883 },
  { name: "Southampton", region: "South East", lat: 50.9097, lng: -1.4044 },
  { name: "Leicester", region: "East Midlands", lat: 52.6369, lng: -1.1398 },
  { name: "Belfast", region: "Northern Ireland", lat: 54.5973, lng: -5.9301 },
];

export function distanceMiles(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number },
): number {
  const toRad = (value: number) => (value * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 3958.8 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

export function locationByName(name: string) {
  return locations.find((item) => item.name.toLowerCase() === name.toLowerCase());
}
