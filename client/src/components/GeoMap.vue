<template>
  <div class="app-container text-white p-2 ">
    <div class="position-relative " style="width: 100%; height: 100%;">
      <router-link to="/GeoHMI" class="position-absolute top-0 start-0 m-3" style="z-index: 9999;">
        <button class="btn btn-dark rounded-pill px-4 py-2 shadow fw-bold">
          ← Home
        </button>
      </router-link>
      <div class="position-absolute top-0 end-0 m-4  me-5" style="z-index: 1100;">
        <span class="d-inline-flex align-items-center justify-content-center rounded-circle fw-bold "
          :class="isDriving ? 'bg-primary text-white' : 'bg-danger text-white'"
          style="width: 60px; height: 60px; font-size: 2.5rem;" :title="isDriving ? 'Driving' : 'Parked'">
          {{ isDriving ? 'D' : 'P' }}
        </span>
      </div>
      <div id="map" class="map-container">
      </div>

      <!-- Route Selection Overlay -->
      <div v-if="showRouteOverlay" class="route-overlay d-flex justify-content-center align-items-center">
        <div class="bg-white text-dark p-4 rounded-4 shadow d-flex flex-column position-relative"
          style="width: 90%; max-height: 90%; min-height: 550px; overflow-y: auto;">
          <!-- Close Button (Top-Right) -->
          <button type="button" class="btn-close position-absolute" style="top: 1.5rem; right: 1.5rem; z-index: 10;"
            aria-label="Close" @click="cancelOverlay">
          </button>
          <span v-if="mode === 'exact' || mode === 'coarse'">
            <h3 class="text-center mb-2 mt-3 fs-2">WHERE TO ?</h3>
            <div class="mb-5 input-group">
              <input v-model="searchQuery" @input="filterRoutes" type="text"
                class="form-control p-3 rounded-start-pill border-end-0" placeholder="Search by postal code..." />
              <button class="btn btn-primary rounded-end-pill border-start-0" type="button" @click="handleManualSearch">
                Search
              </button>
            </div>
            <div class="card-body custom-card-border">
              <h2 class="mb-4 fs-2 mt-1">SAVED ROUTE</h2>
              <div class="poi-list-wrapper">
                <ul class="list-group mb-4 flex-grow-1">
                  <li v-if="filteredRoutes.length === 0" class="list-group-item text-center">
                    No routes found. You can still search a postal code manually above.
                  </li>
                  <li v-for="(route, index) in filteredRoutes" :key="index"
                    class="list-group-item list-group-item-action d-flex justify-content-between align-items-center fs-5"
                    @click="selectRoute(route)" style="cursor: pointer;">
                    {{ route.RouteName }}

                    <div class="d-flex align-items-center ms-auto gap-2">
                      <span class="badge bg-secondary">{{ route.fromPostal }}</span>
                      <i class="bi bi-arrow-right-circle"></i>
                      <span class="badge bg-secondary">{{ route.toPostal }}</span>
                    </div>
                  </li>
                </ul>
              </div>
            </div>
          </span>
          <!-- Route list -->
          <span v-else>
            <h3 class="text-center mb-4 mt-2 fs-1"><strong>SAVED ROUTES</strong></h3>
            <div class="card-body custom-card-border mt-5 ">
              <div class="poi-list-wrapper">
                <ul class="list-group mb-4 flex-grow-1">
                  <li v-if="filteredRoutes.length === 0" class="list-group-item text-center">
                    No routes found. You can still search a postal code manually above.
                  </li>
                  <li v-for="(route, index) in filteredRoutes" :key="index"
                    class="list-group-item list-group-item-action d-flex justify-content-between align-items-center fs-5"
                    @click="selectRoute(route)" style="cursor: pointer;">
                    {{ route.RouteName }}

                    <div class="d-flex align-items-center ms-auto gap-2">
                      <span class="badge bg-secondary">{{ route.fromPostal }}</span>
                      <i class="bi bi-arrow-right-circle"></i>
                      <span class="badge bg-secondary">{{ route.toPostal }}</span>
                    </div>
                  </li>
                </ul>
              </div>
            </div>
          </span>
        </div>
      </div>
      <!-- Bottom UI -->
      <div
        class="position-absolute start-50 bottom-0 translate-middle-x mb-2 p-0 text-dark shadow border card-top-rounded"
        style="width: 90%; overflow: hidden; background-color: rgba(255, 255, 255, 0.9); backdrop-filter: blur(4px); z-index: 10;">
        <div class="p-3 text-white" style="background-color: rgba(45, 45, 45, 0.9);">
          <div class="d-flex flex-column flex-md-row justify-content-evenly align-items-center gap-3">
            <!-- Emergency Assist -->
            <div class="d-flex flex-column align-items-center">
              <button
                :class="['btn btn-secondary rounded-5 d-flex align-items-center justify-content-center', getServiceColor('Emergency Assist')]"
                style="width: 40px; height: 40px;" @click="toggleServicePanel('Emergency Assist')">
                <i class="bi bi-bus-front-fill fs-4 text-white"></i>
              </button>
              <label class="mb-0 small text-center">Emergency Assistance</label>
            </div>
            <!-- Navigation Service -->
            <div class="d-flex flex-column align-items-center">
              <button
                :class="['btn btn-secondary rounded-5 d-flex align-items-center justify-content-center', getServiceColor('Navigation Service')]"
                style="width: 40px; height: 40px;" @click="toggleServicePanel('Navigation Service')">
                <i class="bi bi-pin-map-fill fs-4 text-white"></i>
              </button>
              <label class="mb-0 small text-center">Navigation Service</label>
            </div>
            <!-- POI Suggestions -->
            <div class="d-flex flex-column align-items-center">
              <button
                :class="['btn btn-secondary rounded-5 d-flex align-items-center justify-content-center', getServiceColor('POI Suggestions')]"
                style="width: 40px; height: 40px;" @click="toggleServicePanel('POI Suggestions')">
                <i class="bi bi-map-fill fs-4 text-white"></i>
              </button>
              <label class="mb-0 small text-center">POI Suggestions</label>
            </div>
            <!-- Weather -->
            <div class="d-flex flex-column align-items-center">
              <button
                :class="['btn btn-secondary rounded-5 d-flex align-items-center justify-content-center', getServiceColor('Weather')]"
                style="width: 40px; height: 40px;" @click="toggleServicePanel('Weather')">
                <i class="bi bi-cloud-fill fs-4 text-white"></i>
              </button>
              <label class="mb-0 small text-center">Weather Updates</label>
            </div>
            <!-- Traffic Data -->
            <div class="d-flex flex-column align-items-center">
              <button
                :class="['btn btn-secondary rounded-5 d-flex align-items-center justify-content-center', getServiceColor('Traffic Data')]"
                style="width: 40px; height: 40px;" @click="toggleServicePanel('Traffic Data')">
                <i class="bi bi-stoplights fs-4 text-white"></i>
              </button>
              <label class="mb-0 small text-center">Traffic Data</label>
            </div>
          </div>
        </div>
        <div class="p-2">
          <div class="row">
            <div class="row" v-if="mode !== 'none'">
              <div class="col-5">
                <div class="fs-4 ps-2"><strong>SINGAPORE</strong></div>

                <!-- Mode: EXACT or COARSE -->
                <div class="position-relative">
                  <div class="d-flex align-items-center gap-2 p-2">
                    <div class="circle-dot bg-danger position-relative" id="dot1"></div>
                    <button class="btn w-100 btn-outline-secondary text-black btn-sm rounded-5"
                      style="background-color: #cdcdcd;" disabled>
                      My Location
                    </button>
                  </div>
                  <div class="d-flex align-items-center gap-2 p-2">
                    <div class="circle-dot bg-primary position-relative" id="dot2"></div>
                    <button class="btn w-100 btn-outline-secondary text-black btn-sm rounded-5"
                      style="background-color: #cdcdcd;" @click="showRouteOverlay = true; activeServicePanel = null">
                      {{ selectedRoute }}
                    </button>
                  </div>
                  <div class="dotted-line-between position-absolute"></div>
                </div>
              </div>
              <div class="col-4">
                <div class="row">
                  <div class="col">
                    <h4>ROUTE:</h4>
                  </div>
                  <div class="col">
                    <h4 class="text-danger fw-bold mb-0 fs-4">
                      {{ estimatedDistance ? estimatedDistance + ' km' : '–' }}
                    </h4>
                  </div>
                </div>
                <div class="row">
                  <div class="col">
                    <h4>ETA:</h4>
                  </div>
                  <div class="col">
                    <h4 class="text-primary fw-bold mb-0 fs-4">
                      {{ estimatedDuration ? estimatedDuration + ' mins' : '–' }}
                    </h4>
                  </div>
                </div>
              </div>
              <div class="col-3 fs-4">
                <div class="d-flex justify-content-center align-items-center text-black">
                  <h4>MODE:</h4>
                </div>
                <div class="d-flex justify-content-center align-items-center text-success">
                  <h2 class="fw-bold">{{ mode }}</h2>
                </div>
              </div>
            </div>
            <div v-else class="row">
              <!-- Left Column: Location Unavailable Notice -->
              <div class="col-5">
                <div class="fs-4 ps-2"><strong><i class="bi bi-geo-alt-fill fs-5 p-1 text-secondary"></i>LOCATION
                    UNAVAILABLE</strong></div>
                <!-- Mode: EXACT or COARSE -->
                <div class="position-relative">
                  <div class="d-flex align-items-center gap-2 p-2">
                    <div class="circle-dot bg-danger position-relative" id="dot1"></div>
                    <button class="btn w-100 btn-outline-secondary text-black btn-sm rounded-5"
                      style="background-color: #cdcdcd;" disabled>
                      {{ fromPostal || '–' }}
                    </button>
                  </div>
                  <div class="d-flex align-items-center gap-2 p-2">
                    <div class="circle-dot bg-primary position-relative" id="dot2"></div>
                    <button class="btn w-100 btn-outline-secondary text-black btn-sm rounded-5"
                      style="background-color: #cdcdcd;" @click="showRouteOverlay = true" disabled>
                      {{ toPostal || '–' }}
                    </button>
                  </div>
                  <div class="dotted-line-between position-absolute"></div>
                </div>
              </div>
              <!-- Middle Column: Empty Placeholder -->
              <div class="col-4">
                <div class="fs-4 ps-2 mb-1"><strong>SAVED ROUTES</strong></div>
                <button class="btn w-100 btn-outline-secondary text-black btn-sm rounded-5"
                  style="background-color: #cdcdcd;" @click="showRouteOverlay = true; activeServicePanel = null">
                  {{ selectedRoute }}
                </button>
              </div>
              <!-- Right Column: Mode Display -->
              <div class="col-3">
                <div class="d-flex justify-content-center align-items-center text-black">
                  <h4>MODE:</h4>
                </div>
                <div class="d-flex justify-content-center align-items-center text-success">
                  <h2 class="fw-bold">{{ modeStore.mode }}</h2>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <!-- Invalid Postal Code Modal -->
      <div class="modal fade" id="invalidPostalModal" tabindex="-1" aria-labelledby="invalidPostalModalLabel"
        aria-hidden="true">
        <div class="modal-dialog modal-dialog-centered">
          <div class="modal-content text-center p-4">
            <div class="modal-body d-flex flex-column align-items-center justify-content-center">
              <h3 class="modal-title mb-3" id="invalidPostalModalLabel">Invalid Postal Code</h3>
              <p>Please enter a valid 6-digit Singapore (SG) postal code.</p>
              <button type="button" class="btn btn-secondary mt-3 w-100" data-bs-dismiss="modal">OK</button>
            </div>
          </div>
        </div>
      </div>
      <!-- Back Button -->

      <!-- Side Panel Overlay -->
      <div v-if="activeServicePanel" class="side-panel-overlay">
        <div class="side-panel-content bg-dark text-white p-4">
          <button class="btn-close btn-close-white ms-auto mb-3 fs-5 " @click="activeServicePanel = null"></button>
          <h4 class="mb-3 text-uppercase">{{ activeServicePanel }}</h4>
          <div>
            <!-- Emergency Assist block -->
            <p v-if="activeServicePanel === 'Emergency Assist'">
              <span v-if="mode === 'EXACT'">
                <span class="d-inline-block rounded-circle bg-success " style="width:10px; height:10px;"></span>
                <span class="text-white fw-semibold p-2 mb-4">Service Available.</span><br>
                <small>- Emergency assistance with accurate location.</small>
              </span>
              <span v-else>
                <i class="bi bi-exclamation-triangle-fill fs-3 text-warning p-2"></i>
                <span class="text-danger fw-semibold">Service Not Avaialble</span>
              </span>
            </p>
            <!-- Weather Error block -->



            <div v-if="activeServicePanel === 'Navigation Service'" class="text-white">
              <div class="poi-list-wrapper">
                <h5 class="mb-3 text-warning">Turn-by-Turn Directions</h5>

                <div v-if="turnByTurnSteps.length > 0">
                  <ul class="list-group" ref="stepListRef">

                    <li v-for="(step, index) in turnByTurnSteps" :key="index" class="list-group-item" :class="{
                      'bg-success text-white fw-bold': mode != 'none' && index === currentStepIndex,
                      'text-muted': index < currentStepIndex
                    }">
                      <strong>{{ step.maneuver?.modifier || 'Continue' }}</strong>
                      <br />
                      <small class="text-muted">Distance: {{ (step.distance / 1000).toFixed(2) }} km</small>
                    </li>

                  </ul>
                </div>
                <div v-else class="text-white fw-bold">
                  No route selected yet.<br />
                  Please select a destination to get directions.
                </div>
              </div>
            </div>
            <p v-if="activeServicePanel === 'POI Suggestions' && poiSuggestions.length === 0 && mode === 'exact'" class=" text-white">
              No POIs found nearby.
            </p>
            <div class="poi-list-wrapper">
              <div v-if="activeServicePanel === 'POI Suggestions' && mode === 'none'"
                class="d-flex align-items-center gap-2 text-danger">
                <i class="bi bi-exclamation-triangle-fill fs-3 text-warning"></i>
                <span class="fw-semibold">Service Not Available</span>
              </div>
              <ul v-if="activeServicePanel === 'POI Suggestions' && (mode === 'exact' || mode === 'coarse')"
                class="list-group">
                <li class="list-group-item" v-for="(poi, index) in poiSuggestions" :key="index">
                  <strong><i class="bi bi-geo-alt-fill fs-5 p-1 text-warning"></i>{{ poi.name }}</strong><br>
                  <span class="text-muted">{{ poi.type }}</span><br>
                  <span class="text-secondary">Postal: {{ poi.postal }}</span>
                </li>
              </ul>
              <!-- Visited POIs (exact mode) -->
              <div v-if="activeServicePanel === 'POI Suggestions' && mode === 'exact'" class="mt-4">
                <div class="d-flex align-items-center justify-content-between mb-2">
                  <h6 class="mb-2 text-info">Visited POIs (within {{ VISIT_RADIUS_METERS }}m)</h6>
                  <button class="btn btn-sm btn-outline-light" @click="clearVisited" :disabled="visitedPOIs.length === 0">
                    Clear
                  </button>
                </div>
                <p v-if="visitedPOIs.length === 0" class="text-muted">No visits recorded yet.</p>
                <ul v-else class="list-group">
                  <li class="list-group-item" v-for="(poi, i) in visitedPOIs" :key="poi.name + poi.postal + i">
                    <strong><i class="bi bi-geo-alt-fill fs-5 p-1 text-warning"></i>{{ poi.name }}</strong><br>
                  <span class="text-muted">{{ poi.type }}</span><br>
                  <span class="text-secondary">Postal: {{ poi.postal }}</span>
                  </li>
                </ul>
              </div>
                 <div v-if="activeServicePanel === 'POI Suggestions' && mode === 'coarse'" class="mt-4">
                <div class="d-flex align-items-center justify-content-between mb-2">
                  <h6 class="mb-2 text-info">Visited POIs (within {{ VISIT_RADIUS_METERS }}m)</h6>
                  <button class="btn btn-sm btn-outline-light" @click="clearVisited" :disabled="visitedPOIs.length === 0">
                    Clear
                  </button>
                </div>
                <p v-if="visitedPOIs.length === 0" class="text-muted">No visits recorded yet.</p>
                <ul v-else class="list-group">
                  <li class="list-group-item" v-for="(poi, i) in visitedPOIs" :key="poi.name + poi.postal + i">
                    <strong><i class="bi bi-geo-alt-fill fs-5 p-1 text-warning"></i>{{ poi.name }}</strong><br>
                  <span class="text-muted">{{ poi.type }}</span><br>
                  </li>
                </ul>
              </div>
            </div>

            <p v-if="activeServicePanel === 'Weather' && weatherData">
            <p v-if="activeServicePanel === 'Weather' && weatherData">
              <span v-if="mode === 'exact'">
                <strong>Location:</strong><br>
                <span>
                  Lat: {{ latitudeCurrent?.toFixed(5) }}, Lon: {{ longitudeCurrent?.toFixed(5) }}
                </span>
              </span>
              <span v-else>
                <strong>Location:</strong>
                {{ weatherData.location }}, {{ weatherData.region }}
              </span>
              <br>
              <strong>Temperature:</strong> {{ weatherData.temp }}°C<br>
              <strong>Condition:</strong> {{ weatherData.condition }}<br>
              <img :src="'https:' + weatherData.icon" alt="weather icon" style="width: 64px;" />
            </p>
            </p>
            <div class="d-flex align-items-center gap-2" v-if="activeServicePanel === 'Weather' && weatherError">
              <i class="bi bi-exclamation-triangle-fill fs-3 text-warning"></i>
              <span class="text-danger fw-semibold">Service Not Available</span>
            </div>
            <p v-if="activeServicePanel === 'Weather' && !weatherData && !weatherError">
              Loading weather data...
            </p>
            <div class="poi-list-wrapper">
              <p v-if="activeServicePanel === 'Traffic Data'" class="list-group">
                <li class="list-group-item" v-for="(hazard, index) in hazardsOnRoad" :key="index">
                  <strong>
                    <i class="bi bi-cone-striped fs-5 p-1 text-warning"></i>
                    {{ hazard.title }}
                  </strong><br>
                  <span>{{ hazard.category }}</span><br>
                </li>
              </p>
            </div>

          </div>
        </div>
      </div>
    </div>
  </div>

</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, nextTick, watch } from 'vue'
import maplibregl from 'maplibre-gl'
import axios from 'axios'
import * as turf from '@turf/turf';
import { useModeStore } from '../stores/modeStore'
import { storeToRefs } from 'pinia'


const isDriving = ref(false);
const setDriving = (val) => { isDriving.value = !!val; };


// IDs for the source/layer
const VISITED_DOTS_SRC_ID = 'visited-poi-dots-src';
const VISITED_DOTS_LAYER_ID = 'visited-poi-dots-layer';


import { useToast } from 'vue-toastification'
const toast = useToast();



// --- Pause near visited POIs ---
const PAUSE_RADIUS_METERS = 80;        // how close to a visited POI to trigger a pause
const PAUSE_DURATION_MS = 5000;        // 5 seconds
let pauseUntilTs = 0;                  // timestamp (ms) when we can resume
let lastPausedKey = null;              // `${name}|${postal}` to avoid repeating same POI pause
// Prevent re-trigger spam while still inside the same POI radius
const inProximityKeys = new Set();   // tracks which POIs we are currently "inside"
const VISIT_COOLDOWN_MS = 15000;     // must be this long since lastSeen to count as a *new* re-visit



// --- Visited POIs (exact mode) ---
const VISIT_RADIUS_METERS = 100; // tweak if you want
const visitedPOIs = ref([]);    // [{name,type,postal,lat,lon,firstSeen,lastSeen,timesSeen}]
const visitedKeys = new Set();  // dedupe key: `${name}|${postal}`



// --- Coarse-mode visited POI circles ---
const COARSE_VISIT_RADIUS_M = 600;
const VISITED_BUF_SRC_ID = 'visited-buffers-src';
const VISITED_BUF_FILL_ID = 'visited-buffers-fill';
const VISITED_BUF_OUTLINE_ID = 'visited-buffers-outline';


// --- Coarse-mode "end of trip" visited POIs, color by recency ---
const VISITED_REC_SRC_ID = 'visited-recency-src';
const VISITED_REC_FILL_ID = 'visited-recency-fill';
const VISITED_REC_OUTLINE_ID = 'visited-recency-outline';

function buildVisitedBufferFCByRecency() {
  if (!visitedPOIs.value?.length) {
    return { type: 'FeatureCollection', features: [] };
  }

  // visitedPOIs is newest-first (you unshift in recordVisit), so:
  const n = visitedPOIs.value.length;

  const features = visitedPOIs.value.map((p, idx) => {
    // recency in [0,1]: oldest→0, newest→1
    const recency = n === 1 ? 1 : 1 - (idx / (n - 1));

    const center = [parseFloat(p.lon), parseFloat(p.lat)];
    const poly = turf.circle(center, COARSE_VISIT_RADIUS_M / 1000, {
      steps: 80,
      units: 'kilometers'
    });

    poly.properties = {
      id: `rec_${idx}`,
      name: p.name,
      postal: p.postal,
      recency // used for styling
    };
    return poly;
  });

  return { type: 'FeatureCollection', features };
}

function upsertVisitedBuffersByRecency() {
  if (!map) return;
  const data = buildVisitedBufferFCByRecency();

  // source
  if (map.getSource(VISITED_REC_SRC_ID)) {
    map.getSource(VISITED_REC_SRC_ID).setData(data);
  } else {
    map.addSource(VISITED_REC_SRC_ID, { type: 'geojson', data });
  }

  // fill: white (old) → green (new)
  if (!map.getLayer(VISITED_REC_FILL_ID)) {
    map.addLayer({
      id: VISITED_REC_FILL_ID,
      type: 'fill',
      source: VISITED_REC_SRC_ID,
      paint: {
        'fill-color': [
          'interpolate', ['linear'], ['coalesce', ['get', 'recency'], 0],
          0, 'rgba(255,255,255,0.35)',   // oldest
          1, 'rgba(0,190,0,0.65)'        // newest
        ],
        'fill-opacity': 1.0
      }
    });
  }

  // outline also whitish → green
  if (!map.getLayer(VISITED_REC_OUTLINE_ID)) {
    map.addLayer({
      id: VISITED_REC_OUTLINE_ID,
      type: 'line',
      source: VISITED_REC_SRC_ID,
      paint: {
        'line-color': [
          'interpolate', ['linear'], ['coalesce', ['get', 'recency'], 0],
          0, 'rgba(120,120,120,0.7)',
          1, 'rgba(0,160,0,0.95)'
        ],
        'line-width': 2
      }
    });
  }
}

// Keep track so we can clear/redraw cleanly
const visitedStorageMarkers = [];

function clearVisitedStorageMarkers() {
  visitedStorageMarkers.forEach(m => m.remove());
  visitedStorageMarkers.length = 0;
}

/**
 * Read 'visitedPOIs' from localStorage and plot each as a green marker.
 * Expects each item like: { name, type, postal, lat, lon, timesSeen, ... }
 */
function plotVisitedFromStorage() {
  if (!map) return;
  clearVisitedStorageMarkers();

  const raw = localStorage.getItem('visitedPOIs');
  if (!raw) return;

  let items;
  try {
    items = JSON.parse(raw) || [];
  } catch {
    // bad JSON, nothing to plot
    return;
  }
  if (!Array.isArray(items) || items.length === 0) return;

  // (optional) dedupe very-near duplicates
  const seen = new Set();
  const bounds = new maplibregl.LngLatBounds();

  for (const p of items) {
    const lon = Number(p?.lon);
    const lat = Number(p?.lat);
    if (!Number.isFinite(lon) || !Number.isFinite(lat)) continue;

    const dedupeKey = `${lon.toFixed(5)},${lat.toFixed(5)}`;
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);

    const marker = new maplibregl.Marker({ color: '#18a558' }) // nice green
      .setLngLat([lon, lat])
      .setPopup(
        new maplibregl.Popup({ offset: 12 }).setHTML(
          `<div style="color:#000;">
            <strong>${p?.name ?? 'Visited POI'}</strong><br/>
            <small>${p?.type ?? 'POI'} • ${p?.postal ?? '-'}</small><br/>
            <small>Seen: ${p?.timesSeen ?? 1}×</small>
          </div>`
        )
      )
      .addTo(map);

    visitedStorageMarkers.push(marker);
    bounds.extend([lon, lat]);
  }

  // (optional) zoom to show them all
  if (!bounds.isEmpty()) {
    map.fitBounds(bounds, { padding: 40, duration: 800 });
  }
}



function loadVisited() {
  try {
    const raw = localStorage.getItem('visitedPOIs');
    if (raw) {
      const arr = JSON.parse(raw);
      visitedPOIs.value = Array.isArray(arr) ? arr : [];
      visitedKeys.clear();
      visitedPOIs.value.forEach(p => visitedKeys.add(`${p.name}|${p.postal}`));
    }
  } catch { }
}
function saveVisited() {
  try { localStorage.setItem('visitedPOIs', JSON.stringify(visitedPOIs.value)); } catch { }
}
function recordVisit(poi) {
  const key = `${poi.name}|${poi.postal}`;
  const nowMs = Date.now();
  const nowISO = new Date(nowMs).toISOString();
  if (!visitedKeys.has(key)) {
    visitedKeys.add(key);
    visitedPOIs.value.unshift({
      name: poi.name,
      type: poi.type || 'POI',
      postal: poi.postal || '-',
      lat: poi.lat,
      lon: poi.lon,
      firstSeen: nowISO,
      lastSeen: nowISO,
      timesSeen: 1
    });
    toast.info(`User stopped his vehicle and visited ${poi.name}`)
    // Pause on first pickup
    pauseUntilTs = nowMs + PAUSE_DURATION_MS;
    lastPausedKey = key;
    
  } else {
    const found = visitedPOIs.value.find(v => `${v.name}|${v.postal}` === key);
    if (found) {
      const prevLastSeenMs = new Date(found.lastSeen).getTime();
      // Only count as a new re-visit if cooldown has elapsed
      if (nowMs - prevLastSeenMs >= VISIT_COOLDOWN_MS) {
        toast.info(`User stopped his vehicle and visited ${poi.name}`)
        found.lastSeen = nowISO;
        found.timesSeen += 1;
        // move to top for recency
        visitedPOIs.value = [found, ...visitedPOIs.value.filter(v => v !== found)];

        // Pause on valid re-visit
        pauseUntilTs = nowMs + PAUSE_DURATION_MS;
        lastPausedKey = key;
      }
    }
  }
  
  saveVisited();
}

function clearVisited() {
  visitedPOIs.value = [];
  visitedKeys.clear();
  saveVisited();
}



//for global variable
const modeStore = useModeStore()
const { mode } = storeToRefs(modeStore)

//POI list
const poiSuggestions = ref([])
const latitudeCurrent = ref()
const longitudeCurrent = ref()
const latitudeDest = ref()
const longitudeDest = ref()
const error = ref(null)
const estimatedDistance = ref(null)
const estimatedDuration = ref(null)
// default mode

console.log("Hi im loggin from GeoMap getting the mode from modeStore", modeStore.mode)



//For mapping purpose
let map = null
let currentMarker = null
let destinationMarker = null
let carMarker = null
let animationFrameId = null

//weather
const weatherData = ref(null)
const weatherError = ref(null)

//POI suggestions
const poiMarkers = []


const currentStepIndex = ref(0);

watch(() => modeStore.mode, (newMode) => {
  console.log('Mode changed to:', newMode)
  handleModeChange(newMode) // your existing map update logic
})

const fetchPOIsFromOverpass = async (lat, lon) => {
  //POTENTIAL POINTS THAT MIGHT NEED TO CHANGE
  const radius = 600 // in meters
  const query = `
    [out:json];
    (
      node["amenity"](around:${radius},${lat},${lon});
      node["shop"](around:${radius},${lat},${lon});
      node["tourism"](around:${radius},${lat},${lon});
      node["amenity"="restaurant"](around:${radius},${lat},${lon});
      node["healthcare"="hospital"](around:${radius},${lat},${lon});
    );
    out body;
  `
  try {
    const response = await axios.post('https://overpass-api.de/api/interpreter', query, {
      headers: { 'Content-Type': 'text/plain' }
    })
    const seen = new Set()

    const elements = response.data.elements
      .filter(el => el.tags?.name && el.tags['addr:postcode'])
      .map(el => ({
        name: el.tags.name,
        type: el.tags.amenity || el.tags.shop || el.tags.tourism || 'POI',
        postal: el.tags['addr:postcode'],
        lat: el.lat,
        lon: el.lon
      }))
      .filter(el => {
        const key = `${el.lat.toFixed(5)}-${el.lon.toFixed(5)}`
        if (seen.has(key)) return false
        seen.add(key)
        return true
      })
      .slice(0, 10)
    poiSuggestions.value = elements
    // 🧽 Remove old markers
    poiMarkers.forEach(marker => marker.remove())
    for (const poi of elements) {
      try {
        const resp = await axios(`http://localhost:3000/api/getData/${poi.postal}`)
        const temp = resp.data?.results?.[0] // adjust if your API response structure differs
        if (temp?.LATITUDE && temp?.LONGITUDE) {
          const marker = new maplibregl.Marker({ color: 'yellow' })
            .setLngLat([temp.LONGITUDE, temp.LATITUDE])
            .setPopup(new maplibregl.Popup({ offset: 25 }).setHTML(`<div style="color: black;"><i class="bi bi-geo-alt-fill fs-4 p-1 text-warning"></i class="fs-3">${poi.name}</div>`))
            .addTo(map)
          poiMarkers.push(marker)
        }
      } catch (markerErr) {
        console.warn(`Failed to place POI marker for ${poi.name}:`, markerErr.message)
      }
    }
  } catch (err) {
    console.error('Overpass API error:', err.message)
  }
}
const stepListRef = ref(null);

watch(currentStepIndex, async () => {
  await nextTick();
  const list = stepListRef.value;
  if (list && list.children[currentStepIndex.value]) {
    list.children[currentStepIndex.value].scrollIntoView({ behavior: "smooth", block: "center" });
  }
});


const hazardsOnRoad = ref([
  {
    category: "Accident",
    title: "Car brokedown on TPE",
    lang: 1.362359,
    long: 103.959179,
  },
  {
    category: "Construction",
    title: "Roadworks near PIE Exit 36",
    lang: 1.345601,
    long: 103.962845,
  },
  {
    category: "Flood",
    title: "Flooding reported along Bukit Timah Road",
    lang: 1.327802,
    long: 103.807735,
  },
  {
    category: "Accident",
    title: "3-vehicle collision on CTE",
    lang: 1.373209,
    long: 103.848450,
  },
  {
    category: "Obstruction",
    title: "Fallen tree at Upper Thomson Road",
    lang: 1.377154,
    long: 103.832937,
  },
  {
    category: "Construction",
    title: "Lane closure due to MRT works on Upper Serangoon Rd",
    lang: 1.354320,
    long: 103.878911,
  },
  {
    category: "Heavy Traffic",
    title: "Congestion near Jurong East Interchange",
    lang: 1.333211,
    long: 103.743727,
  },
  {
    category: "Debris",
    title: "Metal debris spotted on AYE Exit 13",
    lang: 1.293408,
    long: 103.778200,
  },
  {
    category: "Accident",
    title: "Bike skidded near Punggol Central",
    lang: 1.403004,
    long: 103.907017,
  },
  {
    category: "Flood",
    title: "Minor flooding near Kallang Bahru",
    lang: 1.314019,
    long: 103.865670,
  },
  {
    category: "Road Closure",
    title: "Full closure at Nicoll Highway (Event)",
    lang: 1.296342,
    long: 103.863821,
  }
])


const getServiceColor = (serviceName) => {
  const modeVal = mode.value.toUpperCase()
  const colorMap = {
    EXACT: {
      'Emergency Assist': 'bg-success',
      'Navigation Service': 'bg-success',
      'POI Suggestions': 'bg-success',
      'Weather': 'bg-success',
      'Traffic Data': 'bg-success'
    },
    COARSE: {
      'Emergency Assist': 'bg-danger',
      'Navigation Service': 'bg-warning',
      'POI Suggestions': 'bg-warning',
      'Weather': 'bg-warning',
      'Traffic Data': 'bg-success'
    },
    NONE: {
      'Emergency Assist': 'bg-danger',
      'Navigation Service': 'bg-warning',
      'POI Suggestions': 'bg-danger',
      'Weather': 'bg-danger',
      'Traffic Data': 'bg-success'
    }
  }
  return colorMap[modeVal]?.[serviceName] || 'bg-secondary'
}


const activeServicePanel = ref(null)
const toggleServicePanel = (panelName) => {
  if (activeServicePanel.value === panelName) {
    activeServicePanel.value = null
  } else {
    activeServicePanel.value = panelName
    if (panelName === 'Weather') fetchWeather()
  }
}

const fetchWeather = async () => {
  weatherData.value = null
  weatherError.value = null
  const apiKey = 'd514b316e18244c1a3221558253107' // Replace with your WeatherAPI key
  let query = ''

  if (mode.value === 'exact') {
    // Use precise coordinates
    if (!latitudeCurrent.value || !longitudeCurrent.value) {
      weatherError.value = 'Exact location not available.'
      return
    }
    query = `${latitudeCurrent.value},${longitudeCurrent.value}`
  } else if (mode.value === 'coarse') {
    // Use a fixed regional name (e.g., Singapore)
    query = 'Singapore'
  } else {
    // NONE mode
    weatherError.value = 'Weather data not available in this mode.'
    return
  }

  try {
    const response = await axios.get(`https://api.weatherapi.com/v1/current.json`, {
      params: {
        key: apiKey,
        q: query
      }
    })
    const data = response.data
    weatherData.value = {
      location: data.location.name,
      region: data.location.region,
      country: data.location.country,
      temp: data.current.temp_c,
      condition: data.current.condition.text,
      icon: data.current.condition.icon
    }
  } catch (error) {
    console.error('WeatherAPI error:', error)
    weatherError.value = 'Failed to fetch weather data.'
  }
}

const moveCarAlongRoute = async (coordinates) => {

  if (animationFrameId) cancelAnimationFrame(animationFrameId);
  if (carMarker) carMarker.remove();

  const totalPoints = coordinates.length;
  let progress = 0;
  const speed = 0.003;

  const img = document.createElement('img');
  img.src = '/car.png';
  img.style.width = '35px';
  img.style.height = '35px';
  img.style.objectFit = 'contain';

  img.onload = () => {

    const markerEl = document.createElement('div');
    markerEl.appendChild(img);

    // Remove red marker (start)
    if (currentMarker) {
      currentMarker.remove();
      currentMarker = null;
    }
    // Create car marker
    carMarker = new maplibregl.Marker({
      element: markerEl,
      anchor: 'center'
    })
      .setLngLat(coordinates[0])
      .addTo(map);

    if (mode.value === 'exact'||mode.value === 'coarse') {
      startPOIPolling();
    }

    const animate = async () => {
      const index = Math.floor(progress);
      const t = progress - index;

      if (index < totalPoints - 1) {
        const start = coordinates[index];
        const end = coordinates[index + 1];

        const lng = start[0] + (end[0] - start[0]) * t;
        const lat = start[1] + (end[1] - start[1]) * t;

        carMarker.setLngLat([lng, lat]);
        //for map to follow the car 

        map.setCenter([lng, lat]);  // Center map on the car
        map.setZoom(15);            // Optional: Set desired zoom level

        // mark as driving
        setDriving(true);

        // ✅ 3a) If currently paused, just wait (don’t advance progress)
        if (Date.now() < pauseUntilTs) {
          animationFrameId = requestAnimationFrame(animate);
          setDriving(false); // 🚗 Mark as parked during pause
           
          return;
        }

        try {
          if (visitedPOIs.value?.length) {
            const carPoint = turf.point([lng, lat]);
            const RECENT_WINDOW_MS = 2 * 60 * 1000; // consider 'recent' last 2 minutes
            let shouldPause = false;

            for (const v of visitedPOIs.value) {
              const key = `${v.name}|${v.postal}`;
              const d = turf.distance(carPoint, turf.point([parseFloat(v.lon), parseFloat(v.lat)]), { units: 'meters' });
              const recent = (Date.now() - new Date(v.lastSeen).getTime()) <= RECENT_WINDOW_MS;
             
              if (d <= PAUSE_RADIUS_METERS && recent && key !== lastPausedKey) {
                pauseUntilTs = Date.now() + PAUSE_DURATION_MS; // pause now
                lastPausedKey = key;
                shouldPause = true;// avoid repeat pause for same POI approach
                break;
              }

              // Reset lastPausedKey if we've moved far away from that POI (optional, prevents sticky state)
              if (key === lastPausedKey && d > PAUSE_RADIUS_METERS * 1.8) {
                lastPausedKey = null;
              }
            }

            if (shouldPause) {
              setDriving(false);
              animationFrameId = requestAnimationFrame(animate);
              return; // do not advance progress while paused this frame


            } else {
              setDriving(true);
            }
          }
        } catch (e) {
          // swallow any proximity calc errors so animation continues
          console.warn('Pause proximity check failed:', e?.message || e);
        }
        // After: carMarker.setLngLat([lng, lat]);
        if ((mode.value === 'exact' || mode.value === 'coarse') && poiSuggestions.value?.length) {
          const car = turf.point([lng, lat]);
          for (const poi of poiSuggestions.value) {
            if (poi.lat != null && poi.lon != null) {
              const d = turf.distance(car, turf.point([poi.lon, poi.lat]), { units: 'meters' });
              if (d <= VISIT_RADIUS_METERS) {
                recordVisit(poi);
              }
            }
          }
        }
        progress += speed;
        const carPos = turf.point([lng, lat])

        const stepPoint = turf.point(turnByTurnSteps.value[0]?.maneuver?.location || [0, 0]);
        const dist = turf.distance(carPos, stepPoint, { units: 'meters' });

        if (dist < 35 && turnByTurnSteps.value.length > 0) {
          console.log("Reached step:", turnByTurnSteps.value[0]);
          turnByTurnSteps.value.shift();
        }



        const updatedCoords = [[lng, lat], ...coordinates.slice(index + 1)];
        if (map.getSource('route-line')) {
          map.getSource('route-line').setData({
            type: 'Feature',
            geometry: {
              type: 'LineString',
              coordinates: updatedCoords
            }
          });
        }

        animationFrameId = requestAnimationFrame(animate);
      } else {
        const finalPos = coordinates[coordinates.length - 1];

        // Remove car marker
        if (carMarker) {
          carMarker.remove();
          carMarker = null;
        }
        if (destinationMarker) {
          destinationMarker.remove();
          destinationMarker = null;
        }
        // Remove route visuals
        if (map.getLayer('route-line-layer')) map.removeLayer('route-line-layer');
        if (map.getSource('route-line')) map.removeSource('route-line');

        // Stop POI polling
        if (poiInterval) {
          clearInterval(poiInterval);
          poiInterval = null;
        }
        // Update destination coordinates to current coordinates (simulation)
        latitudeCurrent.value = latitudeDest.value
        longitudeCurrent.value = longitudeDest.value

        //reset all the conditions to default so user can pick new locations again
        selectedRoute.value = "Where To?"
        estimatedDistance.value = null;
        estimatedDuration.value = null;
        fromPostal.value = null
        toPostal.value = null
        //Plot the new currentMarker using current end destination position
        currentMarker = new maplibregl.Marker({ color: 'red' })
          .setLngLat([longitudeCurrent.value, latitudeCurrent.value])
          .addTo(map);
        //close the side panel before zooming
        activeServicePanel.value = null;
        //zoom in to show that user have reached the destination
        setTimeout(() => {
          map.fitBounds(
            [
              [103.6, 1.23],  // Southwest coordinates
              [104.05, 1.47]  // Northeast coordinates
            ],
            {
              padding: 40,   // padding around the map
              duration: 2000 // animation in ms
            }
          );
        }, 1000);
        setDriving(false);
        setTimeout(() => {
          if (mode.value === 'coarse') {
            upsertVisitedBuffersByRecency();
          } if (mode.value === "exact") {
            plotVisitedFromStorage();
          }

        }, 2500)
      }
    };

    //i want to color the circle based on the latest visited is more

    animationFrameId = requestAnimationFrame(animate);
  };
};

let poiInterval = null
const startPOIPolling = () => {
  if (poiInterval) clearInterval(poiInterval)
  poiInterval = setInterval(() => {
    if (!carMarker) return
    const lngLat = carMarker.getLngLat()
    fetchPOIsFromOverpass(lngLat.lat, lngLat.lng)
  }, 5000)

}



// Fake POIs for route 608549 -> 460006 (use in coarse mode)
const STATIC_POIS = [
  { id: 'poi_1', name: 'Checkpoint 1', lon: 103.7430, lat: 1.3330, radius: 120 }, // near Jurong East
  { id: 'poi_2', name: 'Checkpoint 2', lon: 103.7900, lat: 1.3330, radius: 120 }, // Clementi/Buona Vista-ish
  { id: 'poi_3', name: 'Checkpoint 3', lon: 103.8350, lat: 1.3320, radius: 120 }, // Orchard/central corridor-ish
  { id: 'poi_4', name: 'Checkpoint 4', lon: 103.8700, lat: 1.3310, radius: 120 }, // towards KPE/PIE corridor-ish
  { id: 'poi_5', name: 'Checkpoint 5', lon: 103.9050, lat: 1.3280, radius: 120 }, // Geylang/Payalebar-ish
  { id: 'poi_6', name: 'Checkpoint 6', lon: 103.9320, lat: 1.3240, radius: 120 }  // near Bedok (460006)
];


const showRouteOverlay = ref(false)
const selectedRoute = ref("Where To?")

//temporary storage for the routes and postal information might replcae with backend data
const availableRoutes = ref([
  { RouteName: "Commute", fromPostal: 339780, toPostal: 819643 },
  //{ RouteName: "Home",fromPostal:608549, toPostal: 460033 },
  // { RouteName: "Office",fromPostal:608549, toPostal: 828608 }
])

//For route overlay seacrh query
const searchQuery = ref("")
const filteredRoutes = ref([...availableRoutes.value])

const filterRoutes = () => {
  const query = searchQuery.value.trim().toLowerCase()
  if (query === "") {
    filteredRoutes.value = [...availableRoutes.value]
  } else {
    filteredRoutes.value = availableRoutes.value.filter(route =>
      route.toPostal.toString().includes(query) ||
      route.RouteName.toLowerCase().includes(query)
    )
  }
}

const cancelOverlay = () => {
  searchQuery.value = ''
  filteredRoutes.value = [...availableRoutes.value]
  showRouteOverlay.value = false

  nextTick(() => {
    const overlay = document.querySelector('.route-overlay')
    if (overlay) overlay.scrollTop = 0
  })
}

watch(showRouteOverlay, (newVal) => {
  if (newVal) {
    searchQuery.value = ''
    filteredRoutes.value = [...availableRoutes.value]
  }
})

const handleManualSearch = () => {
  const query = searchQuery.value.trim()
  if (!query) return

  const found = availableRoutes.value.find(route =>
    route.toPostal.toString() === query
  )

  if (found) {
    selectRoute(found)
  } else if (/^\d{6}$/.test(query)) {
    selectedRoute.value = `${query}`
    showRouteOverlay.value = false
    logSelectedPostal(query)  // already assumes current position → toPostal
  } else {
    const modal = new bootstrap.Modal(document.getElementById('invalidPostalModal'))
    modal.show()
  }
}
const selectRoute = async (route) => {
  selectedRoute.value = route.RouteName
  fromPostal.value = route.fromPostal
  toPostal.value = route.toPostal
  showRouteOverlay.value = false

  if (mode.value === 'exact' || mode.value === 'coarse') {
    logSelectedPostal(route.toPostal)
  } else if (mode.value === 'none') {
    logFromToRoute(route)
  }
}

const fromPostal = ref(null)
const toPostal = ref(null)


const logFromToRoute = async (route) => {
  // Cleanup old route layers/markers
  if (carMarker) carMarker.remove();
  if (map.getLayer('route-line-layer')) map.removeLayer('route-line-layer');
  if (map.getSource('route-line')) map.removeSource('route-line');
  if (currentMarker) currentMarker.remove();
  if (destinationMarker) destinationMarker.remove();

  estimatedDistance.value = null;
  estimatedDuration.value = null;

  try {
    const [fromRes, toRes] = await Promise.all([
      axios(`http://localhost:3000/api/getData/${route.fromPostal}`),
      axios(`http://localhost:3000/api/getData/${route.toPostal}`)
    ]);

    const from = fromRes.data?.results?.[0];
    const to = toRes.data?.results?.[0];




    if (!from || !to) {
      console.warn('Invalid route points');
      return;
    }

    const fromLatLng = [parseFloat(from.LONGITUDE), parseFloat(from.LATITUDE)];
    const toLatLng = [parseFloat(to.LONGITUDE), parseFloat(to.LATITUDE)];

    // Add markers
    currentMarker = new maplibregl.Marker({ color: 'red' })
      .setLngLat(fromLatLng)
      .addTo(map);

    destinationMarker = new maplibregl.Marker({ color: 'blue' })
      .setLngLat(toLatLng)
      .addTo(map);

    // Get route
    const { geometry, distance, duration, steps } = await getRoute(fromLatLng, toLatLng);

    turnByTurnSteps.value = steps
    estimatedDistance.value = (distance / 1000).toFixed(1);
    estimatedDuration.value = Math.round(duration / 60);

    map.addSource('route-line', {
      type: 'geojson',
      data: { type: 'Feature', geometry }
    });

    map.addLayer({
      id: 'route-line-layer',
      type: 'line',
      source: 'route-line',
      layout: { 'line-cap': 'round', 'line-join': 'round' },
      paint: {
        'line-color': '#007AFF',
        'line-width': 6,
        'line-opacity': 0.8
      }
    });

    // Zoom to bounds
    const bounds = [
      [Math.min(fromLatLng[0], toLatLng[0]), Math.min(fromLatLng[1], toLatLng[1])],
      [Math.max(fromLatLng[0], toLatLng[0]), Math.max(fromLatLng[1], toLatLng[1])]
    ];

    await fitBoundsWithPromise(map, bounds, {
      padding: { bottom: 290, top: 60, left: 120, right: 60 },
      duration: 2000
    });


  } catch (err) {
    console.error("Error fetching route for NONE mode:", err.message);
  }
};


const logSelectedPostal = async (postalCode) => {
  if (carMarker) carMarker.remove()
  if (map.getLayer('route-line-layer')) map.removeLayer('route-line-layer')
  if (map.getSource('route-line')) map.removeSource('route-line')
  estimatedDistance.value = null
  estimatedDuration.value = null

  try {
    const response = await axios(`http://localhost:3000/api/getData/${postalCode}`)
    const data = response.data

    if (data.found > 0 && data.results.length > 0) {
      const { LATITUDE, LONGITUDE } = data.results[0]
      latitudeDest.value = parseFloat(LATITUDE)
      longitudeDest.value = parseFloat(LONGITUDE)

      if (destinationMarker) destinationMarker.remove()
      destinationMarker = new maplibregl.Marker({ color: 'blue' })
        .setLngLat([longitudeDest.value, latitudeDest.value])
        .addTo(map)

      await flyToWithPromise(map, {
        center: [longitudeDest.value, latitudeDest.value],
        zoom: 17
      })




      const bounds = [
        [Math.min(longitudeDest.value, longitudeCurrent.value), Math.min(latitudeDest.value, latitudeCurrent.value)],
        [Math.max(longitudeDest.value, longitudeCurrent.value), Math.max(latitudeDest.value, latitudeCurrent.value)]
      ]

      await fitBoundsWithPromise(map, bounds, {
        padding: { bottom: 290, top: 60, left: 120, right: 60 },
        duration: 2000
      })



      const start = [longitudeCurrent.value, latitudeCurrent.value]
      const end = [longitudeDest.value, latitudeDest.value]
      const { geometry, distance, duration, steps } = await getRoute(start, end)
      turnByTurnSteps.value = steps

      estimatedDistance.value = (distance / 1000).toFixed(1)
      estimatedDuration.value = Math.round(duration / 60)

      map.addSource('route-line', {
        type: 'geojson',
        data: { type: 'Feature', geometry }
      })

      map.addLayer({
        id: 'route-line-layer',
        type: 'line',
        source: 'route-line',
        layout: { 'line-cap': 'round', 'line-join': 'round' },
        paint: {
          'line-color': '#007AFF',
          'line-width': 6,
          'line-opacity': 0.8
        }
      })


      if (mode.value === 'exact' || mode.value === 'coarse') {
        toggleServicePanel('POI Suggestions')
      }
      // here the car will move along the route
      if (geometry && geometry.coordinates.length > 0) {
        map.flyTo({
          center: [longitudeCurrent.value, latitudeCurrent.value],
          zoom: 15,
          speed: 1.2,    // Default is 1.2; lower is slower
          curve: 1.42,   // Optional for zoom curve
          essential: true // required for accessibility
        });
        setTimeout(() => {
          moveCarAlongRoute(geometry.coordinates)
        }, 1000);

      }
      //everything is loaded then you open up the panel to show POI ONly for Exact and Coarse


    } else {
      console.warn("No results found.")
    }
  } catch (err) {
    console.error("Error fetching coordinates:", err.message)
  }
}

const resetMap = () => {
  if (map) {
    map.remove(); // Destroys the map instance completely
    map = null;
  }

  map = new maplibregl.Map({
    container: 'map', // Must be the same container ID
    style: 'http://localhost:8080/styles/basic-preview/style.json',
    center: [longitudeCurrent.value, latitudeCurrent.value],
    zoom: 13
  });

  map.addControl(new maplibregl.NavigationControl(), 'top-right');

  map.on('load', () => {
    map.resize();
    document.getElementById('map').classList.add('ready');

    // 🟡 Re-fetch and re-add POIs
    if (mode.value === "exact") {
      fetchPOIsFromOverpass(latitudeCurrent.value, longitudeCurrent.value);
    }


    handleModeChange(mode.value);

  });
};

const handleModeChange = (mode) => {
  // 🧽 Stop POI polling and remove yellow markers
  // before adding new stuff:
          // live proximity
 // recency view

  setDriving(false);
  if (poiInterval) {
    clearInterval(poiInterval);
    poiInterval = null;

  }
  selectedRoute.value = "Where To?"
  estimatedDistance.value = null;
  estimatedDuration.value = null;
  fromPostal.value = null
  toPostal.value = null
  turnByTurnSteps.value = []


  // Clear existing circle
  //if (map.getLayer('coarse-radius-layer')) map.removeLayer('coarse-radius-layer');
  //if (map.getSource('coarse-radius')) map.removeSource('coarse-radius');
  applyTrafficHazards();

  if (mode === 'exact' || mode === 'coarse') {
    currentMarker = new maplibregl.Marker({ color: 'red' })
      .setLngLat([longitudeCurrent.value, latitudeCurrent.value])
      .addTo(map);
  }


  // Optional: handle NONE
  if (mode === 'none') {
    // No marker or circle shown

  }
};


const turnByTurnSteps = ref([])


const getRoute = async (start, end) => {
  const url = `https://router.project-osrm.org/route/v1/driving/${start[0]},${start[1]};${end[0]},${end[1]}?geometries=geojson&steps=true`
  const response = await axios.get(url)
  const route = response.data.routes[0]
  return {
    geometry: route.geometry,
    distance: route.distance,
    duration: route.duration,
    steps: route.legs[0].steps // ← important
  }
}


const flyToWithPromise = (map, options) => new Promise(resolve => {
  const onMoveEnd = () => {
    map.off('moveend', onMoveEnd)
    resolve()
  }
  map.on('moveend', onMoveEnd)
  map.flyTo(options)
})

const fitBoundsWithPromise = (map, bounds, options = {}) => new Promise(resolve => {
  const onMoveEnd = () => {
    map.off('moveend', onMoveEnd)
    resolve()
  }
  map.on('moveend', onMoveEnd)
  map.fitBounds(bounds, options)
})

const applyTrafficHazards = async () => {
  hazardsOnRoad.value.forEach((hazard) => {
    const coneIcon = document.createElement('div');
    coneIcon.innerHTML = `<i class="bi bi-cone-striped fs-2"></i>`;
    coneIcon.style.fontSize = '24px';
    coneIcon.style.color = 'orange';

    // ✅ Use absolute instead of relative
    coneIcon.style.position = 'absolute';
    coneIcon.style.transform = 'translate(-50%, -100%)';

    new maplibregl.Marker({
      element: coneIcon,
      anchor: 'bottom'  // ✅ important for correct positioning
    })
      .setLngLat([hazard.long, hazard.lang])
      .setPopup(
        new maplibregl.Popup({ offset: 25 }).setHTML(`
        <div style="color: black;">
          <i class="bi bi-cone-striped text-warning me-1"></i>
          <strong>${hazard.category}</strong><br/>
          ${hazard.title}
        </div>
      `)
      )
      .addTo(map);
  });
  map.flyTo({
    center: [longitudeCurrent.value, latitudeCurrent.value],
    zoom: 16,
    speed: 1.2,    // Default is 1.2; lower is slower
    curve: 1.42,   // Optional for zoom curve
    essential: true // required for accessibility
  });

}



onMounted(async () => {

  loadVisited();

  // Modal event listener
  document.body.style.backgroundColor = '#ffffff';
  const invalidModalEl = document.getElementById('invalidPostalModal');
  if (invalidModalEl) {
    invalidModalEl.addEventListener('hidden.bs.modal', () => {
      searchQuery.value = '';
      filteredRoutes.value = [...availableRoutes.value];
    });
  }

  // Geolocation and map setup
  latitudeCurrent.value = 1.3506;
  longitudeCurrent.value = 103.8724;

  map = new maplibregl.Map({
    container: 'map',
    style: 'http://localhost:8080/styles/basic-preview/style.json',
    center: [longitudeCurrent.value, latitudeCurrent.value],
    zoom: 15
  });
  map.addControl(new maplibregl.NavigationControl(), 'top-right');

  map.on('load', () => {
    map.resize();
    document.getElementById('map').classList.add('ready');
    // Call once map is ready
    if (mode === "exact"||mode === "coarse") {
      fetchPOIsFromOverpass(latitudeCurrent.value, longitudeCurrent.value);
    }

    handleModeChange(modeStore.mode);
    //ADDING TRAFFIC DATA (CONES) ONTO THE MAP 
    applyTrafficHazards();

  });

});


onBeforeUnmount(() => {
  if (map) map.remove();
  if (poiInterval) clearInterval(poiInterval);

})
</script>


<style scoped>
.app-container {
  width: 1280px;
  height: 800px;
  margin: 0 auto;
  background-color: #ffffff;
  position: relative;
  overflow: hidden;
}

.map-container {
  width: 100%;
  height: 100%;
  position: absolute;
  top: 0;
  left: 0;
  opacity: 0;
  transition: opacity 0.3s ease-in-out;
  z-index: 1;
}

.map-container.ready {
  opacity: 1;
}

.card-top-rounded {
  border-top-left-radius: 2rem;
  border-top-right-radius: 2rem;
  border-bottom-left-radius: 0;
  border-bottom-right-radius: 0;
}

.circle-dot {
  width: 15px;
  height: 15px;
  border-radius: 50%;
}

.dotted-line-between {
  width: 8px;
  height: 22px;
  background-image: linear-gradient(to bottom, black 30%, transparent 30%);
  background-size: 2px 8px;
  background-repeat: repeat-y;
  left: 13px;
  top: 38px;
  z-index: 1;
}

.route-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.65);
  z-index: 999;
  display: flex;
  backdrop-filter: blur(1px);
  border-radius: 0rem;
  overflow: hidden;
}

.modal-body {
  text-align: center;
  font-size: 1rem;
}

.custom-card-border {
  border-radius: 20px;
  padding: 1rem;
  background-color: #cdcdcd;
}

.side-panel-overlay {
  position: absolute;
  top: 4rem;
  left: 0.5rem;
  width: 320px;
  height: 59%;
  z-index: 999;
  backdrop-filter: blur(4px);
  animation: slideIn 0.3s ease forwards;
}

.side-panel-content {
  width: 100%;
  height: 100%;
  overflow: hidden;
  border-top-right-radius: 1rem;
  border-bottom-right-radius: 1rem;
  border-top-left-radius: 1rem;
  border-bottom-left-radius: 1rem;
}

@keyframes slideIn {
  from {
    transform: translateX(-100%);
    opacity: 0.6;
  }

  to {
    transform: translateX(0);
    opacity: 1;
  }
}

.poi-list-wrapper {
  max-height: 330px;
  overflow-y: auto;
  -ms-overflow-style: none;
  scrollbar-width: none;
}

.poi-list-wrapper::-webkit-scrollbar {
  display: none;
}
</style>
