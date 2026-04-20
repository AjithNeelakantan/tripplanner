import { addManualStay } from "./manual.js";
import { loadMockStays } from "./mock.js";

export function createStayConnectors(store) {
  return {
    loadMock() {
      store.setState((state) => ({
        ...state,
        dataMode: { ...state.dataMode, stays: "mock" },
        stays: loadMockStays(state.tripCriteria),
      }));
    },
    addManual() {
      store.setState((state) => ({
        ...state,
        dataMode: { ...state.dataMode, stays: "manual" },
        stays: [addManualStay(state), ...state.stays],
      }));
    },
  };
}
