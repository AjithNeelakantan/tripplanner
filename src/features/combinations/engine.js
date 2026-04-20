import { diffDays } from "../../utils/date.js";

function scoreStayFit(stay, criteria) {
  let score = 0;
  if (stay.guests >= criteria.familyCapacity) score += 18;
  if (criteria.requireKitchen && stay.kitchen) score += 24;
  if (criteria.preferLaundry && stay.laundry) score += 12;
  if (criteria.preferWholeUnit && stay.wholeUnit) score += 12;
  if (criteria.propertyTypes.includes(stay.propertyType)) score += 14;
  if (stay.propertyType === "studio" || stay.propertyType === "aparthotel") score += 10;
  return score;
}

function scoreFlightFit(flight, criteria) {
  let score = 0;
  if (criteria.takeoffBands.includes(flight.takeoffBand)) score += 20;
  if (flight.stops <= criteria.flightMaxStops) score += 16;
  score += Math.max(0, 20 - Math.round(flight.durationMinutes / 25));
  return score;
}

function getBaselineCombination(combinations) {
  return [...combinations].sort((a, b) => b.preferenceScore - a.preferenceScore || a.totalCost - b.totalCost)[0] || null;
}

export function buildCombinationModel(state, flights, stays) {
  const combinations = flights.flatMap((flight) =>
    stays.map((stay) => {
      const flightCost = flight.priceTotal;
      const stayCost = stay.totalPrice;
      const transportCost = ["Centrum", "Museumkwartier", "Jordaan"].includes(stay.neighborhood) ? 36 : 58;
      const totalCost = flightCost + stayCost + transportCost;
      const flightScore = scoreFlightFit(flight, state.tripCriteria);
      const stayScore = scoreStayFit(stay, state.tripCriteria);
      const preferenceScore = flightScore + stayScore;
      const isKitchenMiss = state.tripCriteria.requireKitchen && !stay.kitchen;
      const isLaundryMiss = state.tripCriteria.preferLaundry && !stay.laundry;

      return {
        id: `${flight.id}__${stay.id}`,
        flightOptionId: flight.id,
        stayOptionId: stay.id,
        totalCost,
        flightCost,
        stayCost,
        transportCost,
        preferenceScore,
        score: preferenceScore - totalCost / 40,
        savedOn: [
          flight.priceTotal < 350 ? "flight dates" : "",
          stay.nightlyPrice < 175 ? "nightly rate" : "",
          transportCost <= 40 ? "local transport" : "",
        ].filter(Boolean),
        lostOn: [
          flight.takeoffBand === "evening" ? "later takeoff timing" : "",
          isKitchenMiss ? "kitchen requirement" : "",
          isLaundryMiss ? "laundry convenience" : "",
        ].filter(Boolean),
        convenienceImpact: flight.stops > 0 || transportCost > 40 ? "worse" : "better",
        amenityImpact: isKitchenMiss || isLaundryMiss ? "worse" : "better",
      };
    }),
  );

  const baseline = getBaselineCombination(combinations);
  const enriched = combinations
    .map((combination) => {
      const delta = baseline ? combination.totalCost - baseline.totalCost : 0;
      const direction = delta < 0 ? "save" : delta > 0 ? "cost_more" : "equal";

      return {
        ...combination,
        deltaFromBaseline: delta,
        direction,
        explanation: describeCombination(combination, delta),
      };
    })
    .sort((a, b) => a.totalCost - b.totalCost || b.preferenceScore - a.preferenceScore);

  return {
    combinations: enriched,
    baseline,
    totalTripNights: diffDays(state.tripCriteria.startDate, state.tripCriteria.endDate),
  };
}

function describeCombination(combination, delta) {
  const gainText =
    delta < 0
      ? `Save EUR${Math.abs(delta)} overall`
      : delta > 0
        ? `Spend EUR${delta} more overall`
        : "Cost matches your baseline";

  const savedOn = combination.savedOn.length ? `by leaning on ${combination.savedOn.join(" and ")}` : "with a balanced split";
  const lostOn = combination.lostOn.length
    ? `, but you trade away ${combination.lostOn.join(" and ")}`
    : "";

  return `${gainText} ${savedOn}${lostOn}.`;
}
