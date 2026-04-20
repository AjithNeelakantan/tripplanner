import "@riverty/css-framework/lib/riverty.css";
import "./style.css";
import { defineCustomElements } from "@riverty/web-components/loader";
import { createStore } from "./state/store.js";
import { createRenderer } from "./app/render.js";
import { createFlightConnectors } from "./connectors/flights/index.js";
import { createStayConnectors } from "./connectors/stays/index.js";

defineCustomElements();

const app = document.querySelector("#app");

if (!app) {
  throw new Error("Root #app element not found");
}

const store = createStore();
const connectors = {
  flights: createFlightConnectors(store),
  stays: createStayConnectors(store),
};

createRenderer(app, store, connectors);
