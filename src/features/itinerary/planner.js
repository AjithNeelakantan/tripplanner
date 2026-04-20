import { activityCatalog } from "../../data/mock/activities.js";
import { addDays } from "../../utils/date.js";

const slotOrder = ["morning", "afternoon", "evening"];

export function buildItinerary(state, selectedCombination, selectedStay) {
  const nights = Number(state.tripCriteria.nights || 1);
  const assignments = state.itineraryAssignments;

  return Array.from({ length: nights }, (_, index) => {
    const date = addDays(state.tripCriteria.startDate, index);
    const kind = index === 0 ? "arrival" : index === nights - 1 ? "departure" : "full";
    const nearbyActivities = activityCatalog.filter((activity) =>
      selectedStay ? activity.neighborhood !== selectedStay.neighborhood : true,
    );

    const slots = slotOrder.reduce((acc, slot, slotIndex) => {
      const assignmentId = assignments[`${date}-${slot}`];
      const assigned = activityCatalog.find((activity) => activity.id === assignmentId);

      acc[slot] = assigned || nearbyActivities[(index + slotIndex) % nearbyActivities.length] || activityCatalog[slotIndex];
      return acc;
    }, {});

    return {
      date,
      kind,
      slots,
      notes:
        kind === "arrival"
          ? "Keep this lighter and local after check-in."
          : kind === "departure"
            ? "Use a shorter block before airport transfer."
            : selectedCombination
              ? "Built around the currently selected trip combination."
              : "Draft day based on your trip window.",
    };
  });
}
