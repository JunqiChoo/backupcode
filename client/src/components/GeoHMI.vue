<template>
  <div class="app-container text-white p-0">
      
    <div>
      <!-- Card Block -->
      <div class="card w-100 border-0" style="background-color: #1A1A1A;">
        <div class="card-body p-4">
          <h1 class="text-center fs-1 text-white">GeoGuard</h1>
          <div class="card-body rounded-4 p-2" style="background-color: #2D2D2D;">
            <div class="card-body rounded-4 p-1" style="background-color: #ffffff;">
              <div class="d-flex align-items-center justify-content-between text-white p-2 rounded-3"
                style="background-color: #6b6b6b;">
                <h2 class="fs-3 mb-0" :style="{ borderLeft: '6px solid #ff4208', paddingLeft: '12px' }">
                  {{ modeHeadingText }}
                </h2>
                <div class="bg-success text-white fw-bold px-3 py-1 rounded-3 fs-5">
                  ACTIVE
                </div>
              </div>
              <div class="container mt-2 mb-2 mb-2 p-1 ">
                <h5 class="text-black">
                  GeoGuard enhances your drive with real-time location features. Based on your privacy settings,
                  the service adjusts its functionality to protect your data while keeping key features available.
                </h5>
              </div>
            </div>
            <div class="container mt-3">
              <div class="row">
                <div class="col-4">
                  <h2 class="fs-5 ms-4 mt-1 text-white">Please select your GPS sharing-mode:</h2>
                </div>
                <div class="col-8">
                  <div class="row p-1">
                    <div class="col mb-2" v-for="mode in ['exact', 'coarse', 'none']" :key="mode">
                      <div class="position-relative">
                        <button type="button" class="btn w-100 py-2 px-3 position-relative rounded-5 text-white"
                          @click="confirmMode(mode)" :class="{ 'selected-mode': hoveredMode === mode }"
                          :style="{ backgroundColor: hoveredMode === mode ? '#2db928' : '#6b6b6b' }">
                          <div class="gps-button-text fs-3">
                            {{ mode.charAt(0).toUpperCase() + mode.slice(1) }}
                          </div>
                          <i class="bi bi-info-circle text-white fs-3 position-absolute top-50 end-0 translate-middle-y me-3"
                            @click.stop="showInfo(mode)"></i>
                        </button>
                        <div v-if="activeInfoMode === mode" class="mode-info-overlay">
                          {{ modePhrases[mode] }}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div v-if="showConfirm" class="modal-overlay">
              <div class="modal-content text-center">
                <h4 class="text-dark mb-3">Confirm Mode Change</h4>
                <p class="text-dark">Are you sure you want to switch map to <strong>{{ pendingMode }}</strong> mode?</p>
                <div class="d-flex justify-content-center gap-3 mt-3">
                  <button class="btn btn-success px-4" @click="applyMode">Yes</button>
                  <button class="btn btn-secondary px-4" @click="cancelMode">Cancel</button>
                </div>
              </div>
            </div>

            <div class="card-body custom-card-border">
              <div class="container m-2" v-for="(feature, index) in features" :key="index">
                <div class="row">
                  <div class="col-4">
                    <div class="row">
                      <div class="col-2">
                        <i :class="feature.icon + ' fs-2'"></i>
                      </div>
                      <div class="col-10">
                        <button type="button" class="btn w-100 text-white text-center"
                          :class="{ selected: toggledLabels[index] }"
                          style="background-color: #6b6b6b; height: 70px; white-space: normal; line-height: 1.2; font-size: 1rem; padding: 6px 10px;"
                          @click="toggleFeatureLabel(index)">
                          {{ toggledLabels[index] ? feature.message : feature.label }}
                        </button>
                      </div>
                    </div>
                  </div>
                  <div class="col-8">
                    <div class="row">
                      <div v-for="(mode, modeIndex) in ['exact', 'coarse', 'none']" :key="modeIndex"
                        class="col d-flex align-items-center justify-content-center position-relative">
                        <button @click="selectMode(index, mode)"
                          :class="'btn rounded-circle d-flex align-items-center justify-content-center ' + feature.modes[mode].btn"
                          style="width: 50px; height: 50px;">
                          <i :class="feature.modes[mode].icon + ' fs-4'"></i>
                        </button>
                        <div v-if="selectedModes[index] === mode" :class="['custom-overlay', feature.modes[mode].btn]">
                          {{ feature.modes[mode].text }}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useModeStore } from '../stores/modeStore'
import { useRouter } from 'vue-router'


const hoveredMode = ref(null)
const pendingMode = ref(null)
const showConfirm = ref(false)
const activeInfoMode = ref(null)
const infoTimeout = ref(null)

//for the global variable




const router = useRouter()

import { storeToRefs } from 'pinia'
const modeStore = useModeStore()
const { mode } = storeToRefs(modeStore)

console.log(modeStore.mode)




const modeHeadingText = computed(() => {
  if (hoveredMode.value === 'exact') return 'EXACT MODE'
  if (hoveredMode.value === 'coarse') return 'COARSE MODE'
  if (hoveredMode.value === 'none') return 'NONE MODE'
  return 'Modes'
})

function confirmMode(mode) {
  pendingMode.value = mode
  showConfirm.value = true
}



function applyMode() {
  hoveredMode.value = pendingMode.value
  modeStore.setMode(hoveredMode.value) //setting the mode to what the user choose 
  mode.value = modeStore.mode
  console.log('Mode updated by PINIA:', hoveredMode.value)
  console.log(modeStore.mode)
  showConfirm.value = false
  pendingMode.value = null
  router.push("/GeoMap");
}

function cancelMode() {
  showConfirm.value = false
  pendingMode.value = null
}

function showInfo(mode) {
  activeInfoMode.value = mode
  clearTimeout(infoTimeout.value)
  infoTimeout.value = setTimeout(() => {
    activeInfoMode.value = null
  }, 3000)
}

const modePhrases = {
  exact: 'Your precise GPS location is shared.',
  coarse: 'An approximate area (e.g. 1km radius) is shared.',
  none: 'No location data is shared.',
}

const selectedModes = ref([])
const overlayTimeouts = ref({})
const toggledLabels = ref([])

function selectMode(featureIndex, mode) {
  selectedModes.value = selectedModes.value.map(() => null)

  Object.keys(overlayTimeouts.value).forEach((key) => {
    clearTimeout(overlayTimeouts.value[key])
  })

  selectedModes.value[featureIndex] = mode
  overlayTimeouts.value[featureIndex] = setTimeout(() => {
    selectedModes.value[featureIndex] = null
    overlayTimeouts.value[featureIndex] = null
  }, 3000)
}

function toggleFeatureLabel(index) {
  const wasToggled = toggledLabels.value[index]
  toggledLabels.value = toggledLabels.value.map(() => false)
  if (!wasToggled) {
    toggledLabels.value[index] = true
  }
}

const features = [
  {
    label: 'Emergency Assistance',
    message: 'Share your location with emergency responders for faster help.',
    icon: 'bi bi-bus-front-fill text-white',
    modes: {
      exact: { btn: 'btn-success', icon: 'bi bi-check-lg', text: 'Emergency assistance with accurate location.' },
      coarse: { btn: 'btn-danger', icon: 'bi bi-x-lg', text: 'Not available.' },
      none: { btn: 'btn-danger', icon: 'bi bi-x-lg', text: 'Not available.' },
    }
  },
  {
    label: 'Navigation Service',
    message: 'Guides you with directions and route planning.',
    icon: 'bi bi-pin-map-fill text-white',
    modes: {
      exact: { btn: 'btn-success', icon: 'bi bi-check-lg', text: 'Real-time navigation with dynamic rerouting, live traffic updates and congestion alerts.' },
      coarse: { btn: 'btn-warning', icon: 'bi bi-dash-lg', text: 'Navigation and rerouting may be less accurate.' },
      none: { btn: 'btn-warning', icon: 'bi bi-dash-lg', text: 'Offline maps with saved routes only.' },
    }
  },
  {
    label: 'POI Suggestions',
    message: 'Recommends nearby places like restaurants, gas stations, and more.',
    icon: 'bi bi-map text-white',
    modes: {
      exact: { btn: 'btn-success', icon: 'bi bi-check-lg', text: 'Suggestions optimized to your route.' },
      coarse: { btn: 'btn-warning', icon: 'bi bi-dash-lg', text: 'General suggestions based on approximate area.' },
      none: { btn: 'btn-danger', icon: 'bi bi-x-lg', text: 'Not available.' },
    }
  },
  {
    label: 'Weather Updates',
    message: 'Delivers local weather forecast based on your location.',
    icon: 'bi bi-cloud-fill text-white',
    modes: {
      exact: { btn: 'btn-success', icon: 'bi bi-check-lg', text: 'Local weather forecasts for your current location.' },
      coarse: { btn: 'btn-warning', icon: 'bi bi-dash-lg', text: 'Regional weather updates.' },
      none: { btn: 'btn-danger', icon: 'bi bi-x-lg', text: 'Not available.' },
    }
  },
  {
    label: 'Traffic Data',
    message: 'Provides live traffic conditions to help avoid delays.',
    icon: 'bi bi-stoplights text-white',
    modes: {
      exact: { btn: 'btn-success', icon: 'bi bi-check-lg', text: 'Accurate traffic updates via radio communication.' },
      coarse: { btn: 'btn-success', icon: 'bi bi-check-lg', text: 'Accurate traffic updates via radio communication.' },
      none: { btn: 'btn-success', icon: 'bi bi-check-lg', text: 'Accurate traffic updates via radio communication.' },
    }
  },
]

selectedModes.value = Array(features.length).fill(null)
toggledLabels.value = Array(features.length).fill(false)

onMounted(() => {
  //connect the to the adversary
  
  document.body.style.backgroundColor = '#ffffff'
  //Set EXACT mode as the DEFAULT
    console.log('Initial mode on startup:', modeStore.mode)
      if (modeStore.mode) {
    hoveredMode.value = modeStore.mode
  } else {
    hoveredMode.value = 'exact'  // fallback default
    modeStore.setMode('exact')
  }

})



</script>

<style>
.app-container {
  width: 1280px;
  height: 800px;
  margin: 0 auto;
  background-color: #2d2d2d;
  display: grid;
  position: relative;
}

.selected-mode {
  background-color: #2db928 !important;
  color: white !important;
}

.custom-card-border {
  border: 3px solid #1A1A1A;
  border-radius: 50px;
  padding: 1rem;
  background-color: #cdcdcd;
}

.gps-button-text {
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  height: 3.5rem;
  overflow: hidden;
  font-size: 1rem;
  padding: 0 2.5rem 0 0.5rem;
  white-space: normal;
  line-height: 1.2;
}

.selected {
  background-color: #969696 !important;
  border-color: #969696 !important;
  color: #ffffff !important;
}

.custom-overlay {
  position: absolute;
  bottom: -5px;
  left: 0;
  width: 90%;
  height: 71px;
  padding: 8px 12px;
  border-radius: 8px;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.2);
  z-index: 999;
  text-align: center;
  font-weight: 600;
  white-space: normal;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  line-height: 1.2;
}

.custom-overlay.btn-success {
  background-color: #198754;
  color: white;
}

.custom-overlay.btn-warning {
  background-color: #ffc107;
  color: black;
}

.custom-overlay.btn-danger {
  background-color: #dc3545;
  color: white;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  filter: none !important;
  backdrop-filter: none !important;
}

.modal-content {
  background-color: #ffffff !important;
  color: #000000;
  padding: 2rem;
  border-radius: 16px;
  max-width: 400px;
  width: 90%;
  z-index: 10000;
  opacity: 1 !important;
  filter: none !important;
  backdrop-filter: none !important;
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.4);
}

.mode-info-overlay {
  position: absolute;
  bottom: -3.2rem;
  left: 50%;
  transform: translateX(-50%);
  background-color: #ffffff;
  color: #000000;
  width: 260px;
  height: 70px;
  padding: 10px 12px;
  border-radius: 10px;
  font-size: 1.25rem;
  text-align: center;
  word-wrap: break-word;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 9999;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
}
</style>
