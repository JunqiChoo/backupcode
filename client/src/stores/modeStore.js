// stores/modeStore.js or modeStore.ts
import { defineStore } from 'pinia'

export const useModeStore = defineStore('mode', {
  state: () => ({
    mode: 'exact',  // default mode
  }),
  actions: {
    setMode(newMode) {
      this.mode = newMode
    }
  }
})
