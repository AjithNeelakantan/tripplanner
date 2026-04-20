import { createDateTime, getTakeoffBand } from "../../utils/date.js";

export function addManualFlight(state) {
  const draft = state.manualFlightDraft;
  const outboundDepartAt = createDateTime(draft.outboundDate, draft.outboundTime);
  const inboundDepartAt = createDateTime(draft.inboundDate, draft.inboundTime);

  return {
    id: `manual-flight-${crypto.randomUUID()}`,
    source: draft.source || "Manual import",
    deeplinkUrl: draft.deeplinkUrl || "",
    priceTotal: Number(draft.priceTotal || 0),
    currency: "EUR",
    outboundDepartAt,
    inboundDepartAt,
    stops: Number(draft.stops || 0),
    durationMinutes: Number(draft.durationMinutes || 0),
    takeoffBand: getTakeoffBand(outboundDepartAt),
    notes: draft.notes || "Added manually for cross-site comparison.",
  };
}
