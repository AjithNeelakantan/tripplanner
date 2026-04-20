export function addDays(dateString, offset) {
  const date = new Date(dateString);
  date.setDate(date.getDate() + offset);
  return date.toISOString().slice(0, 10);
}

export function diffDays(startDate, endDate) {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const day = 24 * 60 * 60 * 1000;
  return Math.max(1, Math.round((end - start) / day));
}

export function getTakeoffBand(dateTime) {
  const hour = new Date(dateTime).getHours();

  if (hour < 8) return "early";
  if (hour < 12) return "morning";
  if (hour < 17) return "afternoon";
  return "evening";
}

export function createDateTime(date, time) {
  return `${date}T${time}:00`;
}
