export function addManualStay(state) {
  const draft = state.manualStayDraft;

  return {
    id: `manual-stay-${crypto.randomUUID()}`,
    source: draft.source || "Manual import",
    deeplinkUrl: draft.deeplinkUrl || "",
    name: draft.name || "Custom family stay",
    propertyType: draft.propertyType || "studio",
    nightlyPrice: Number(draft.nightlyPrice || 0),
    totalPrice: Number(draft.totalPrice || 0),
    currency: "EUR",
    neighborhood: draft.neighborhood || "Amsterdam",
    kitchen: Boolean(draft.kitchen),
    laundry: Boolean(draft.laundry),
    wholeUnit: Boolean(draft.wholeUnit),
    guests: Number(draft.guests || 0),
    beds: Number(draft.beds || 0),
    notes: draft.notes || "Added manually for custom family-fit comparison.",
  };
}
