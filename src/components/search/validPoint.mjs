export function validPoint(point) {
  const lat = Array.isArray(point) ? point[0] : point?.lat;
  const lng = Array.isArray(point) ? point[1] : point?.lng;
  return [lat, lng].every(value =>
    (typeof value === 'number' || (typeof value === 'string' && value.trim() !== '')) &&
    Number.isFinite(Number(value))
  ) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180;
}
