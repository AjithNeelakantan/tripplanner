import { addDays, createDateTime, getTakeoffBand } from "../../utils/date.js";
import { slugify } from "../../utils/format.js";

export function buildMockFlights(criteria) {
  const dateOffsets = [0, 1, 2, 3, 4];
  const outboundTimes = ["06:45", "09:15", "14:10", "18:55"];
  const inboundTimes = ["08:20", "13:10", "17:45", "20:30"];
  const basePrice = 280;

  return dateOffsets.flatMap((offset, index) => {
    const departDate = addDays(criteria.startDate, offset);
    const returnDate = addDays(departDate, criteria.nights);

    return outboundTimes.map((outboundTime, timeIndex) => {
      const inboundTime = inboundTimes[(timeIndex + index) % inboundTimes.length];
      const price = basePrice + offset * 32 + timeIndex * 26 + (timeIndex === 0 ? -24 : 0);
      const outboundDepartAt = createDateTime(departDate, outboundTime);
      const inboundDepartAt = createDateTime(returnDate, inboundTime);
      const band = getTakeoffBand(outboundDepartAt);

      return {
        id: `mock-flight-${slugify(`${departDate}-${outboundTime}-${timeIndex}`)}`,
        source: "Mock feed",
        deeplinkUrl: "https://www.skyscanner.net/",
        priceTotal: price,
        currency: "EUR",
        outboundDepartAt,
        inboundDepartAt,
        stops: timeIndex === 2 ? 1 : 0,
        durationMinutes: 80 + offset * 6 + timeIndex * 18,
        takeoffBand: band,
        notes:
          timeIndex === 0
            ? "Usually the best saver if early starts are acceptable."
            : timeIndex === 3
              ? "Later departure is easier with kids, but often loses savings."
              : "Balanced option between convenience and price.",
      };
    });
  });
}
