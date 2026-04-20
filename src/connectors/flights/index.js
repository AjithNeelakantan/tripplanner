import { addManualFlight } from "./manual.js";
import { loadMockFlights } from "./mock.js";

export function createFlightConnectors(store) {
  return {
    loadMock() {
      store.setState((state) => ({
        ...state,
        dataMode: { ...state.dataMode, flights: "mock" },
        flights: loadMockFlights(state.tripCriteria),
      }));
    },
    addManual() {
      store.setState((state) => ({
        ...state,
        dataMode: { ...state.dataMode, flights: "manual" },
        flights: [addManualFlight(state), ...state.flights],
      }));
    },
  };
}
