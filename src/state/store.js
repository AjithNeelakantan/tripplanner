const STORAGE_KEY = "travel-planner-v1";

function createDefaultTripCriteria() {
  return {
    origin: "London",
    destination: "Amsterdam",
    startDate: "2025-04-08",
    endDate: "2025-04-15",
    nights: 5,
    adults: 2,
    children: 2,
    budget: 2200,
    flightMaxStops: 1,
    takeoffBands: ["morning", "afternoon"],
    propertyTypes: ["studio", "aparthotel", "hotel"],
    requireKitchen: true,
    preferLaundry: true,
    preferWholeUnit: true,
    familyCapacity: 4,
  };
}

function createDefaultManualFlight() {
  return {
    source: "Manual import",
    deeplinkUrl: "",
    priceTotal: "420",
    outboundDate: "2025-04-09",
    outboundTime: "09:20",
    inboundDate: "2025-04-14",
    inboundTime: "18:10",
    stops: "0",
    durationMinutes: "95",
    notes: "",
  };
}

function createDefaultManualStay() {
  return {
    source: "Manual import",
    deeplinkUrl: "",
    name: "",
    propertyType: "studio",
    nightlyPrice: "185",
    totalPrice: "925",
    neighborhood: "De Pijp",
    kitchen: true,
    laundry: true,
    wholeUnit: true,
    guests: "4",
    beds: "2",
    notes: "",
  };
}

function createDefaultState() {
  return {
    tripCriteria: createDefaultTripCriteria(),
    dataMode: {
      flights: "mock",
      stays: "mock",
    },
    flights: [],
    stays: [],
    manualFlightDraft: createDefaultManualFlight(),
    manualStayDraft: createDefaultManualStay(),
    filters: {
      takeoffBand: "all",
      propertyType: "all",
    },
    shortlists: {
      flights: [],
      stays: [],
    },
    selectedCombinationId: "",
    notes: {
      flights: "Use live APIs later through a backend proxy. Phase 1 keeps import and mock modes first-class.",
      stays: "Family-fit filters are applied after import, so you can bring in candidates from any source.",
    },
    itineraryAssignments: {},
  };
}

function loadState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createDefaultState();
    }

    return {
      ...createDefaultState(),
      ...JSON.parse(raw),
    };
  } catch {
    return createDefaultState();
  }
}

function persistState(state) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function createStore() {
  let state = loadState();
  const listeners = new Set();

  function notify() {
    persistState(state);
    listeners.forEach((listener) => listener(state));
  }

  return {
    getState() {
      return state;
    },
    setState(updater) {
      state = typeof updater === "function" ? updater(state) : updater;
      notify();
    },
    subscribe(listener) {
      listeners.add(listener);
      listener(state);

      return () => {
        listeners.delete(listener);
      };
    },
    reset() {
      state = createDefaultState();
      notify();
    },
  };
}
