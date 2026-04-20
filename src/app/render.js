import { buildCombinationModel } from "../features/combinations/engine.js";
import { buildItinerary } from "../features/itinerary/planner.js";
import { formatCurrency, formatDate, formatDateTime, formatDuration } from "../utils/format.js";

function getVisibleFlights(state) {
  return state.flights.filter((flight) =>
    state.filters.takeoffBand === "all" ? true : flight.takeoffBand === state.filters.takeoffBand,
  );
}

function getVisibleStays(state) {
  return state.stays.filter((stay) => (state.filters.propertyType === "all" ? true : stay.propertyType === state.filters.propertyType));
}

function getSelectedCombination(enrichedState) {
  return (
    enrichedState.combinations.find((combination) => combination.id === enrichedState.state.selectedCombinationId) ||
    enrichedState.combinations[0] ||
    null
  );
}

function summarizeSavings(delta) {
  if (delta < 0) return `Save ${formatCurrency(Math.abs(delta))}`;
  if (delta > 0) return `Costs ${formatCurrency(delta)} more`;
  return "Matches baseline";
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function renderSummary(enrichedState) {
  const { state, combinations, baseline, selectedCombination, visibleFlights, visibleStays } = enrichedState;
  const best = combinations[0];
  const activeTotal = selectedCombination?.totalCost || 0;

  return `
    <section class="hero">
      <div class="hero-top">
        <div>
          <p class="hero-kicker">Personal travel planning layer</p>
          <h1>See where your Amsterdam trip really saves.</h1>
          <p class="hero-copy">
            Bring flights and stays from any source, apply family-fit filters, and let the combination engine show
            whether a cheap component actually lowers your total trip cost.
          </p>
        </div>
        <div class="trip-pill">
          <span>Seed trip</span>
          <strong>${escapeHtml(state.tripCriteria.origin)} to ${escapeHtml(state.tripCriteria.destination)}</strong>
          <div class="option-meta">${formatDate(state.tripCriteria.startDate)} to ${formatDate(state.tripCriteria.endDate)} · ${
            state.tripCriteria.adults
          } adults · ${state.tripCriteria.children} children</div>
        </div>
      </div>
      <div class="hero-metrics">
        <div class="metric">
          <span>Best saver</span>
          <strong>${best ? formatCurrency(best.totalCost) : "Add options"}</strong>
          <small>${best ? summarizeSavings(best.deltaFromBaseline) : "Load flights and stays to compute trip combinations."}</small>
        </div>
        <div class="metric">
          <span>Baseline trip</span>
          <strong>${baseline ? formatCurrency(baseline.totalCost) : "Pending"}</strong>
          <small>Reference combination that best matches your family and timing preferences.</small>
        </div>
        <div class="metric">
          <span>Active combination</span>
          <strong>${selectedCombination ? formatCurrency(activeTotal) : "Choose one"}</strong>
          <small>${selectedCombination ? selectedCombination.explanation : "Pick a combination to shape the itinerary."}</small>
        </div>
        <div class="metric">
          <span>Coverage</span>
          <strong>${visibleFlights.length} flights · ${visibleStays.length} stays</strong>
          <small>Mix mock feeds with manual imports now, then wire in live APIs later.</small>
        </div>
      </div>
      <nav class="planner-nav">
        <a class="nav-link" href="#setup">Trip setup</a>
        <a class="nav-link" href="#flights">Flights</a>
        <a class="nav-link" href="#stays">Stay</a>
        <a class="nav-link" href="#combinations">Combinations</a>
        <a class="nav-link" href="#itinerary">Itinerary</a>
      </nav>
    </section>
  `;
}

function renderSidebar(enrichedState) {
  const { state, baseline, selectedCombination, selectedFlight, selectedStay } = enrichedState;

  return `
    <aside class="sidebar">
      <div class="summary-card">
        <div class="panel-label">Current strategy</div>
        <strong>${selectedCombination ? summarizeSavings(selectedCombination.deltaFromBaseline) : "Start by loading data"}</strong>
        <small>${selectedCombination ? selectedCombination.explanation : "Phase 1 supports mock and manual input without scraping."}</small>
      </div>
      <div class="source-card">
        <div>
          <div class="panel-label">Data modes</div>
          <h3>Multi-source by design</h3>
        </div>
        <div class="tiny-stack">
          <div class="option-meta">Flights: ${escapeHtml(state.dataMode.flights)}</div>
          <div class="option-meta">Stays: ${escapeHtml(state.dataMode.stays)}</div>
        </div>
        <div class="footer-note">Later, connect live providers behind a backend proxy without changing the UI model.</div>
      </div>
      <div class="source-card">
        <div>
          <div class="panel-label">Baseline trip</div>
          <h3>${baseline ? formatCurrency(baseline.totalCost) : "Pending"}</h3>
        </div>
        <div class="option-meta">${
          baseline
            ? "Best matching reference across timing, family fit, and convenience."
            : "Need at least one flight and one stay option."
        }</div>
      </div>
      <div class="source-card">
        <div class="panel-label">Selected pair</div>
        ${
          selectedFlight && selectedStay
            ? `
              <strong>${escapeHtml(selectedFlight.source)} flight</strong>
              <div class="option-meta">${formatDateTime(selectedFlight.outboundDepartAt)} · ${
                selectedFlight.takeoffBand
              } takeoff</div>
              <strong>${escapeHtml(selectedStay.name)}</strong>
              <div class="option-meta">${escapeHtml(selectedStay.neighborhood)} · ${
                selectedStay.propertyType
              }</div>
            `
            : `<div class="empty-state">Choose a trip combination to pin the rest of the planner.</div>`
        }
      </div>
      <div class="source-card">
        <div class="panel-label">Why this phase works</div>
        <div class="option-meta">Import or mock options now. Keep the high-value part, which is the savings logic and family-fit filtering, independent from provider access.</div>
      </div>
    </aside>
  `;
}

function renderTripSetup(state) {
  return `
    <section class="panel" id="setup">
      <div class="panel-head">
        <div>
          <div class="panel-label">1. Shared trip setup</div>
          <h2>Define the trip once</h2>
          <p class="panel-copy">Every connector and every savings comparison uses the same trip criteria.</p>
        </div>
        <div class="panel-actions">
          <button class="button-ghost" data-action="reset-app">Reset planner</button>
        </div>
      </div>
      <div class="field-grid">
        <div class="field">
          <label for="origin">Origin</label>
          <input id="origin" name="origin" value="${escapeHtml(state.tripCriteria.origin)}" data-scope="tripCriteria" />
        </div>
        <div class="field">
          <label for="destination">Destination</label>
          <input id="destination" name="destination" value="${escapeHtml(state.tripCriteria.destination)}" data-scope="tripCriteria" />
        </div>
        <div class="field">
          <label for="startDate">Earliest departure</label>
          <input id="startDate" type="date" name="startDate" value="${escapeHtml(state.tripCriteria.startDate)}" data-scope="tripCriteria" />
        </div>
        <div class="field">
          <label for="endDate">Latest return</label>
          <input id="endDate" type="date" name="endDate" value="${escapeHtml(state.tripCriteria.endDate)}" data-scope="tripCriteria" />
        </div>
      </div>
      <div class="field-grid-3 section-block">
        <div class="field">
          <label for="nights">Trip nights</label>
          <input id="nights" type="number" min="1" name="nights" value="${state.tripCriteria.nights}" data-scope="tripCriteria" />
        </div>
        <div class="field">
          <label for="adults">Adults</label>
          <input id="adults" type="number" min="1" name="adults" value="${state.tripCriteria.adults}" data-scope="tripCriteria" />
        </div>
        <div class="field">
          <label for="children">Children</label>
          <input id="children" type="number" min="0" name="children" value="${state.tripCriteria.children}" data-scope="tripCriteria" />
        </div>
        <div class="field">
          <label for="budget">Target budget (EUR)</label>
          <input id="budget" type="number" min="0" name="budget" value="${state.tripCriteria.budget}" data-scope="tripCriteria" />
        </div>
        <div class="field">
          <label for="flightMaxStops">Max flight stops</label>
          <input id="flightMaxStops" type="number" min="0" max="2" name="flightMaxStops" value="${state.tripCriteria.flightMaxStops}" data-scope="tripCriteria" />
        </div>
        <div class="field">
          <label for="familyCapacity">Family capacity</label>
          <input id="familyCapacity" type="number" min="1" name="familyCapacity" value="${state.tripCriteria.familyCapacity}" data-scope="tripCriteria" />
        </div>
      </div>
      <div class="section-block stack">
        <div class="section-caption">Preferred takeoff windows</div>
        <div class="check-row">
          ${["early", "morning", "afternoon", "evening"]
            .map(
              (band) => `
                <label>
                  <input type="checkbox" ${state.tripCriteria.takeoffBands.includes(band) ? "checked" : ""} data-action="toggle-band" data-value="${band}" />
                  ${band}
                </label>
              `,
            )
            .join("")}
        </div>
      </div>
      <div class="section-block stack">
        <div class="section-caption">Stay preferences</div>
        <div class="check-row">
          <label><input type="checkbox" ${state.tripCriteria.requireKitchen ? "checked" : ""} data-action="toggle-trip-bool" data-name="requireKitchen" /> Require kitchen</label>
          <label><input type="checkbox" ${state.tripCriteria.preferLaundry ? "checked" : ""} data-action="toggle-trip-bool" data-name="preferLaundry" /> Prefer laundry</label>
          <label><input type="checkbox" ${state.tripCriteria.preferWholeUnit ? "checked" : ""} data-action="toggle-trip-bool" data-name="preferWholeUnit" /> Prefer whole unit</label>
        </div>
      </div>
    </section>
  `;
}

function renderFlights(enrichedState) {
  const { state, visibleFlights } = enrichedState;
  const calendarCells = visibleFlights.slice(0, 8);

  return `
    <section class="panel" id="flights">
      <div class="panel-head">
        <div>
          <div class="panel-label">2. Flights</div>
          <h2>Flexible flights with takeoff filters</h2>
          <p class="panel-copy">Phase 1 lets you load mock flight sets or add cross-site finds manually. The comparison layer stays stable when you later connect live APIs.</p>
        </div>
        <div class="panel-actions">
          <button class="button" data-action="load-mock-flights">Load mock flights</button>
          <button class="button-ghost" data-action="clear-flights">Clear flights</button>
        </div>
      </div>
      <div class="split-grid">
        <div class="stack">
          <div class="source-card">
            <div class="panel-label">Takeoff filter</div>
            <div class="panel-actions">
              ${["all", "early", "morning", "afternoon", "evening"]
                .map(
                  (band) => `
                    <button class="chip-button ${state.filters.takeoffBand === band ? "active" : ""}" data-action="set-flight-filter" data-value="${band}">
                      ${band}
                    </button>
                  `,
                )
                .join("")}
            </div>
          </div>
          <div class="source-card">
            <div class="panel-label">Price calendar snapshot</div>
            <div class="price-calendar">
              ${
                calendarCells.length
                  ? calendarCells
                      .map(
                        (flight, index) => `
                          <div class="calendar-cell ${index === 0 ? "highlight" : ""}">
                            <small>${formatDate(flight.outboundDepartAt)}</small>
                            <strong>${formatCurrency(flight.priceTotal)}</strong>
                            <div class="option-meta">${flight.takeoffBand} takeoff · ${flight.stops === 0 ? "nonstop" : `${flight.stops} stop`}</div>
                            <small>${flight.notes}</small>
                          </div>
                        `,
                      )
                      .join("")
                  : `<div class="empty-state">No flights yet. Load mock data or add manual options.</div>`
              }
            </div>
          </div>
          <div class="source-card">
            <div class="panel-label">Manual flight import</div>
            <div class="field-grid">
              <div class="field">
                <label>Source label</label>
                <input name="source" value="${escapeHtml(state.manualFlightDraft.source)}" data-scope="manualFlightDraft" />
              </div>
              <div class="field">
                <label>Deep link URL</label>
                <input name="deeplinkUrl" value="${escapeHtml(state.manualFlightDraft.deeplinkUrl)}" data-scope="manualFlightDraft" />
              </div>
              <div class="field">
                <label>Total price</label>
                <input type="number" min="0" name="priceTotal" value="${escapeHtml(state.manualFlightDraft.priceTotal)}" data-scope="manualFlightDraft" />
              </div>
              <div class="field">
                <label>Stops</label>
                <input type="number" min="0" max="2" name="stops" value="${escapeHtml(state.manualFlightDraft.stops)}" data-scope="manualFlightDraft" />
              </div>
              <div class="field">
                <label>Outbound date</label>
                <input type="date" name="outboundDate" value="${escapeHtml(state.manualFlightDraft.outboundDate)}" data-scope="manualFlightDraft" />
              </div>
              <div class="field">
                <label>Outbound time</label>
                <input type="time" name="outboundTime" value="${escapeHtml(state.manualFlightDraft.outboundTime)}" data-scope="manualFlightDraft" />
              </div>
              <div class="field">
                <label>Inbound date</label>
                <input type="date" name="inboundDate" value="${escapeHtml(state.manualFlightDraft.inboundDate)}" data-scope="manualFlightDraft" />
              </div>
              <div class="field">
                <label>Inbound time</label>
                <input type="time" name="inboundTime" value="${escapeHtml(state.manualFlightDraft.inboundTime)}" data-scope="manualFlightDraft" />
              </div>
              <div class="field">
                <label>Duration minutes</label>
                <input type="number" min="0" name="durationMinutes" value="${escapeHtml(state.manualFlightDraft.durationMinutes)}" data-scope="manualFlightDraft" />
              </div>
              <div class="field">
                <label>Notes</label>
                <input name="notes" value="${escapeHtml(state.manualFlightDraft.notes)}" data-scope="manualFlightDraft" />
              </div>
            </div>
            <div class="panel-actions">
              <button class="button-secondary" data-action="add-manual-flight">Add flight option</button>
            </div>
          </div>
        </div>
        <div class="stack">
          <div class="source-card">
            <div class="panel-label">Visible results</div>
            <div class="results-grid">
              ${
                visibleFlights.length
                  ? visibleFlights
                      .map(
                        (flight) => `
                          <article class="option-card">
                            <div class="option-top">
                              <div class="option-title">
                                <strong>${formatCurrency(flight.priceTotal)} · ${escapeHtml(flight.source)}</strong>
                                <div class="option-meta">${formatDateTime(flight.outboundDepartAt)} out · ${formatDateTime(
                                  flight.inboundDepartAt,
                                )} back</div>
                              </div>
                              <div class="combo-facts">
                                <span class="cost-badge">${flight.takeoffBand}</span>
                                <span class="fact">${flight.stops === 0 ? "nonstop" : `${flight.stops} stop`}</span>
                                <span class="fact">${formatDuration(flight.durationMinutes)}</span>
                              </div>
                            </div>
                            <div class="option-meta">${flight.notes}</div>
                            <div class="option-actions">
                              <button class="button-ghost" data-action="toggle-flight-shortlist" data-id="${flight.id}">${
                                state.shortlists.flights.includes(flight.id) ? "Remove shortlist" : "Shortlist"
                              }</button>
                              ${
                                flight.deeplinkUrl
                                  ? `<a class="button-ghost" href="${escapeHtml(flight.deeplinkUrl)}" target="_blank" rel="noreferrer">Open source</a>`
                                  : ""
                              }
                            </div>
                          </article>
                        `,
                      )
                      .join("")
                  : `<div class="empty-state">No flights match this filter.</div>`
              }
            </div>
          </div>
        </div>
      </div>
    </section>
  `;
}

function renderStays(enrichedState) {
  const { state, visibleStays } = enrichedState;

  return `
    <section class="panel" id="stays">
      <div class="panel-head">
        <div>
          <div class="panel-label">3. Stay</div>
          <h2>Family-fit stays with kitchen and laundry logic</h2>
          <p class="panel-copy">Studio apartments are first-class, but hotels and aparthotels stay visible when they can still compete on total trip value.</p>
        </div>
        <div class="panel-actions">
          <button class="button" data-action="load-mock-stays">Load mock stays</button>
          <button class="button-ghost" data-action="clear-stays">Clear stays</button>
        </div>
      </div>
      <div class="split-grid">
        <div class="stack">
          <div class="source-card">
            <div class="panel-label">Property filter</div>
            <div class="panel-actions">
              ${["all", "studio", "aparthotel", "hotel"]
                .map(
                  (value) => `
                    <button class="chip-button ${state.filters.propertyType === value ? "active" : ""}" data-action="set-stay-filter" data-value="${value}">
                      ${value}
                    </button>
                  `,
                )
                .join("")}
            </div>
          </div>
          <div class="source-card">
            <div class="panel-label">Manual stay import</div>
            <div class="field-grid">
              <div class="field">
                <label>Source label</label>
                <input name="source" value="${escapeHtml(state.manualStayDraft.source)}" data-scope="manualStayDraft" />
              </div>
              <div class="field">
                <label>Deep link URL</label>
                <input name="deeplinkUrl" value="${escapeHtml(state.manualStayDraft.deeplinkUrl)}" data-scope="manualStayDraft" />
              </div>
              <div class="field">
                <label>Name</label>
                <input name="name" value="${escapeHtml(state.manualStayDraft.name)}" data-scope="manualStayDraft" />
              </div>
              <div class="field">
                <label>Property type</label>
                <select name="propertyType" data-scope="manualStayDraft">
                  ${["studio", "aparthotel", "hotel"]
                    .map(
                      (type) => `<option value="${type}" ${state.manualStayDraft.propertyType === type ? "selected" : ""}>${type}</option>`,
                    )
                    .join("")}
                </select>
              </div>
              <div class="field">
                <label>Nightly price</label>
                <input type="number" min="0" name="nightlyPrice" value="${escapeHtml(state.manualStayDraft.nightlyPrice)}" data-scope="manualStayDraft" />
              </div>
              <div class="field">
                <label>Total price</label>
                <input type="number" min="0" name="totalPrice" value="${escapeHtml(state.manualStayDraft.totalPrice)}" data-scope="manualStayDraft" />
              </div>
              <div class="field">
                <label>Neighborhood</label>
                <input name="neighborhood" value="${escapeHtml(state.manualStayDraft.neighborhood)}" data-scope="manualStayDraft" />
              </div>
              <div class="field">
                <label>Guests</label>
                <input type="number" min="1" name="guests" value="${escapeHtml(state.manualStayDraft.guests)}" data-scope="manualStayDraft" />
              </div>
              <div class="field">
                <label>Beds</label>
                <input type="number" min="1" name="beds" value="${escapeHtml(state.manualStayDraft.beds)}" data-scope="manualStayDraft" />
              </div>
              <div class="field">
                <label>Notes</label>
                <input name="notes" value="${escapeHtml(state.manualStayDraft.notes)}" data-scope="manualStayDraft" />
              </div>
            </div>
            <div class="check-row">
              <label><input type="checkbox" ${state.manualStayDraft.kitchen ? "checked" : ""} data-action="toggle-manual-stay-bool" data-name="kitchen" /> Kitchen</label>
              <label><input type="checkbox" ${state.manualStayDraft.laundry ? "checked" : ""} data-action="toggle-manual-stay-bool" data-name="laundry" /> Laundry</label>
              <label><input type="checkbox" ${state.manualStayDraft.wholeUnit ? "checked" : ""} data-action="toggle-manual-stay-bool" data-name="wholeUnit" /> Whole unit</label>
            </div>
            <div class="panel-actions">
              <button class="button-secondary" data-action="add-manual-stay">Add stay option</button>
            </div>
          </div>
        </div>
        <div class="stack">
          <div class="source-card">
            <div class="panel-label">Visible results</div>
            <div class="results-grid">
              ${
                visibleStays.length
                  ? visibleStays
                      .map(
                        (stay) => `
                          <article class="option-card">
                            <div class="option-top">
                              <div class="option-title">
                                <strong>${escapeHtml(stay.name)}</strong>
                                <div class="option-meta">${escapeHtml(stay.neighborhood)} · ${escapeHtml(stay.propertyType)}</div>
                              </div>
                              <div class="combo-facts">
                                <span class="cost-badge">${formatCurrency(stay.totalPrice)}</span>
                                <span class="fact">${stay.guests} guests</span>
                                <span class="fact">${stay.beds} beds</span>
                              </div>
                            </div>
                            <div class="option-facts">
                              <span class="fact">${stay.kitchen ? "Kitchen" : "No kitchen"}</span>
                              <span class="fact">${stay.laundry ? "Laundry" : "No laundry"}</span>
                              <span class="fact">${stay.wholeUnit ? "Whole unit" : "Shared setup"}</span>
                            </div>
                            <div class="option-meta">${stay.notes}</div>
                            <div class="option-actions">
                              <button class="button-ghost" data-action="toggle-stay-shortlist" data-id="${stay.id}">${
                                state.shortlists.stays.includes(stay.id) ? "Remove shortlist" : "Shortlist"
                              }</button>
                              ${
                                stay.deeplinkUrl
                                  ? `<a class="button-ghost" href="${escapeHtml(stay.deeplinkUrl)}" target="_blank" rel="noreferrer">Open source</a>`
                                  : ""
                              }
                            </div>
                          </article>
                        `,
                      )
                      .join("")
                  : `<div class="empty-state">No stays match this filter.</div>`
              }
            </div>
          </div>
        </div>
      </div>
    </section>
  `;
}

function renderCombinations(enrichedState) {
  const { combinations, baseline, selectedCombination, selectedFlight, selectedStay } = enrichedState;

  return `
    <section class="panel panel-dark" id="combinations">
      <div class="panel-head">
        <div>
          <div class="panel-label">4. Combinations</div>
          <h2>The trip tradeoff engine</h2>
          <p class="panel-copy">This is the decision layer you wanted: it shows where savings survive across flights and stays, and where they dissolve.</p>
        </div>
      </div>
      <div class="comparison-strip">
        <div class="strip-card">
          <div class="mini-label">Reference baseline</div>
          <strong>${baseline ? formatCurrency(baseline.totalCost) : "Pending"}</strong>
          <div class="legend">Best matching trip across convenience and family fit.</div>
        </div>
        <div class="strip-card">
          <div class="mini-label">Current pick</div>
          <strong>${selectedCombination ? formatCurrency(selectedCombination.totalCost) : "Pending"}</strong>
          <div class="legend">${selectedCombination ? summarizeSavings(selectedCombination.deltaFromBaseline) : "Select a combination below."}</div>
        </div>
        <div class="strip-card">
          <div class="mini-label">Trade explanation</div>
          <strong>${selectedCombination ? escapeHtml(selectedCombination.explanation) : "Load data to start."}</strong>
        </div>
      </div>
      <div class="combination-grid">
        ${
          combinations.length
            ? combinations.slice(0, 10).map((combination, index) => {
                const isSelected = selectedCombination?.id === combination.id;
                const saveClass =
                  combination.direction === "save" ? "positive" : combination.direction === "cost_more" ? "negative" : "neutral";
                const flight = enrichedState.flightMap.get(combination.flightOptionId);
                const stay = enrichedState.stayMap.get(combination.stayOptionId);

                return `
                  <article class="combination-card ${index === 0 ? "primary" : ""} ${isSelected ? "selected" : ""}">
                    <div class="combination-top">
                      <div class="option-title">
                        <strong>${formatCurrency(combination.totalCost)} total trip</strong>
                        <div class="option-meta">${escapeHtml(combination.explanation)}</div>
                      </div>
                      <span class="save-badge ${saveClass}">${summarizeSavings(combination.deltaFromBaseline)}</span>
                    </div>
                    <div class="combo-facts">
                      <span class="fact">Flight ${formatCurrency(combination.flightCost)}</span>
                      <span class="fact">Stay ${formatCurrency(combination.stayCost)}</span>
                      <span class="fact">Local transport ${formatCurrency(combination.transportCost)}</span>
                      <span class="fact">${combination.convenienceImpact} convenience</span>
                      <span class="fact">${combination.amenityImpact} amenities</span>
                    </div>
                    <div class="mini-grid">
                      <div class="strip-card">
                        <div class="mini-label">Flight side</div>
                        <strong>${flight ? formatDateTime(flight.outboundDepartAt) : "Flight missing"}</strong>
                        <div class="legend">${flight ? `${flight.takeoffBand} takeoff · ${flight.stops === 0 ? "nonstop" : `${flight.stops} stop`}` : ""}</div>
                      </div>
                      <div class="strip-card">
                        <div class="mini-label">Stay side</div>
                        <strong>${stay ? escapeHtml(stay.name) : "Stay missing"}</strong>
                        <div class="legend">${stay ? `${stay.neighborhood} · ${stay.propertyType}` : ""}</div>
                      </div>
                      <div class="strip-card">
                        <div class="mini-label">Trade summary</div>
                        <strong>${combination.savedOn.length ? `Save on ${combination.savedOn.join(", ")}` : "Balanced trade"}</strong>
                        <div class="legend">${combination.lostOn.length ? `Lose on ${combination.lostOn.join(", ")}` : "No major compromise called out."}</div>
                      </div>
                    </div>
                    <div class="option-actions">
                      <button class="button" data-action="select-combination" data-id="${combination.id}">${isSelected ? "Selected" : "Use this trip"}</button>
                    </div>
                  </article>
                `;
              }).join("")
            : `<div class="empty-state">Need at least one flight and one stay to compute trip combinations.</div>`
        }
      </div>
      ${
        selectedFlight && selectedStay
          ? `
            <div class="notice">
              <strong>Selected source links:</strong> ${selectedFlight.deeplinkUrl ? `<a href="${escapeHtml(selectedFlight.deeplinkUrl)}" target="_blank" rel="noreferrer">Flight source</a>` : "No flight link"} ·
              ${selectedStay.deeplinkUrl ? `<a href="${escapeHtml(selectedStay.deeplinkUrl)}" target="_blank" rel="noreferrer">Stay source</a>` : "No stay link"}
            </div>
          `
          : ""
      }
    </section>
  `;
}

function renderItinerary(enrichedState) {
  const { itinerary, selectedStay } = enrichedState;

  return `
    <section class="panel" id="itinerary">
      <div class="panel-head">
        <div>
          <div class="panel-label">5. Itinerary</div>
          <h2>Day plan shaped by the chosen trip</h2>
          <p class="panel-copy">The planner generates day shells now, then you can refine activities later when live data is added.</p>
        </div>
      </div>
      <div class="notice">
        <strong>Stay context:</strong> ${selectedStay ? `${escapeHtml(selectedStay.name)} in ${escapeHtml(selectedStay.neighborhood)}` : "Choose a combination to anchor itinerary context."}
      </div>
      <div class="itinerary-grid">
        ${
          itinerary.length
            ? itinerary
                .map(
                  (day) => `
                    <article class="day-card">
                      <div class="day-top">
                        <div>
                          <div class="panel-label">${day.kind}</div>
                          <h3>${formatDate(day.date)}</h3>
                        </div>
                        <span class="fit-badge ${day.kind === "full" ? "good" : "warn"}">${day.notes}</span>
                      </div>
                      <div class="slots-grid">
                        ${["morning", "afternoon", "evening"]
                          .map((slot) => {
                            const activity = day.slots[slot];
                            return `
                              <div class="slot">
                                <h4>${slot}</h4>
                                <strong>${escapeHtml(activity.name)}</strong>
                                <div class="option-meta">${escapeHtml(activity.neighborhood)} · ${activity.indoorOutdoor}</div>
                                <div class="save-note">${escapeHtml(activity.notes)}</div>
                              </div>
                            `;
                          })
                          .join("")}
                      </div>
                    </article>
                  `,
                )
                .join("")
            : `<div class="empty-state">Pick a trip combination to generate the itinerary.</div>`
        }
      </div>
    </section>
  `;
}

function deriveState(state) {
  const visibleFlights = getVisibleFlights(state);
  const visibleStays = getVisibleStays(state);
  const flightMap = new Map(state.flights.map((flight) => [flight.id, flight]));
  const stayMap = new Map(state.stays.map((stay) => [stay.id, stay]));
  const { combinations, baseline } = buildCombinationModel(state, visibleFlights, visibleStays);
  const enrichedState = {
    state,
    visibleFlights,
    visibleStays,
    combinations,
    baseline,
    flightMap,
    stayMap,
  };
  const selectedCombination = getSelectedCombination(enrichedState);
  const selectedFlight = selectedCombination ? flightMap.get(selectedCombination.flightOptionId) : null;
  const selectedStay = selectedCombination ? stayMap.get(selectedCombination.stayOptionId) : null;
  const itinerary = buildItinerary(state, selectedCombination, selectedStay);

  return {
    ...enrichedState,
    selectedCombination,
    selectedFlight,
    selectedStay,
    itinerary,
  };
}

export function createRenderer(root, store, connectors) {
  function render(state) {
    const enrichedState = deriveState(state);

    root.innerHTML = `
      <div class="app-shell">
        <div class="planner-shell">
          ${renderSummary(enrichedState)}
          <div class="main-grid">
            ${renderSidebar(enrichedState)}
            <main class="content">
              ${renderTripSetup(state)}
              ${renderFlights(enrichedState)}
              ${renderStays(enrichedState)}
              ${renderCombinations(enrichedState)}
              ${renderItinerary(enrichedState)}
            </main>
          </div>
        </div>
      </div>
    `;
  }

  function patch(scope, name, value) {
    store.setState((state) => ({
      ...state,
      [scope]: {
        ...state[scope],
        [name]: value,
      },
    }));
  }

  root.addEventListener("input", (event) => {
    const target = event.target;

    if (!(target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement)) {
      return;
    }

    const scope = target.dataset.scope;
    if (!scope) {
      return;
    }

    const isNumber = target.type === "number";
    const value = isNumber ? Number(target.value || 0) : target.value;
    patch(scope, target.name, value);
  });

  root.addEventListener("click", (event) => {
    const target = event.target.closest("[data-action]");

    if (!(target instanceof HTMLElement)) {
      return;
    }

    const action = target.dataset.action;

    switch (action) {
      case "load-mock-flights":
        connectors.flights.loadMock();
        break;
      case "load-mock-stays":
        connectors.stays.loadMock();
        break;
      case "add-manual-flight":
        connectors.flights.addManual();
        break;
      case "add-manual-stay":
        connectors.stays.addManual();
        break;
      case "clear-flights":
        store.setState((state) => ({ ...state, flights: [], shortlists: { ...state.shortlists, flights: [] } }));
        break;
      case "clear-stays":
        store.setState((state) => ({ ...state, stays: [], shortlists: { ...state.shortlists, stays: [] } }));
        break;
      case "set-flight-filter":
        store.setState((state) => ({ ...state, filters: { ...state.filters, takeoffBand: target.dataset.value || "all" } }));
        break;
      case "set-stay-filter":
        store.setState((state) => ({ ...state, filters: { ...state.filters, propertyType: target.dataset.value || "all" } }));
        break;
      case "toggle-band":
        store.setState((state) => {
          const value = target.dataset.value || "";
          const bands = state.tripCriteria.takeoffBands.includes(value)
            ? state.tripCriteria.takeoffBands.filter((band) => band !== value)
            : [...state.tripCriteria.takeoffBands, value];

          return {
            ...state,
            tripCriteria: {
              ...state.tripCriteria,
              takeoffBands: bands.length ? bands : ["morning"],
            },
          };
        });
        break;
      case "toggle-trip-bool":
        store.setState((state) => ({
          ...state,
          tripCriteria: {
            ...state.tripCriteria,
            [target.dataset.name]: !(state.tripCriteria[target.dataset.name] || false),
          },
        }));
        break;
      case "toggle-manual-stay-bool":
        store.setState((state) => ({
          ...state,
          manualStayDraft: {
            ...state.manualStayDraft,
            [target.dataset.name]: !state.manualStayDraft[target.dataset.name],
          },
        }));
        break;
      case "toggle-flight-shortlist":
        store.setState((state) => ({
          ...state,
          shortlists: {
            ...state.shortlists,
            flights: state.shortlists.flights.includes(target.dataset.id)
              ? state.shortlists.flights.filter((id) => id !== target.dataset.id)
              : [...state.shortlists.flights, target.dataset.id],
          },
        }));
        break;
      case "toggle-stay-shortlist":
        store.setState((state) => ({
          ...state,
          shortlists: {
            ...state.shortlists,
            stays: state.shortlists.stays.includes(target.dataset.id)
              ? state.shortlists.stays.filter((id) => id !== target.dataset.id)
              : [...state.shortlists.stays, target.dataset.id],
          },
        }));
        break;
      case "select-combination":
        store.setState((state) => ({ ...state, selectedCombinationId: target.dataset.id || "" }));
        break;
      case "reset-app":
        store.reset();
        break;
      default:
        break;
    }
  });

  store.subscribe(render);
}
