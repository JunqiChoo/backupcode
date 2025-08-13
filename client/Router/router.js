import { createRouter, createWebHistory } from 'vue-router'


import GeoMap from "../src/components/GeoMap.vue"
import GeoHMI from "../src/components/GeoHMI.vue"


const routes = [
  
    {
        path: "/GeoMap",
        name: "GeoMap",
        component: GeoMap
    },
      {
        path: "/GeoHMI",
        name: "GeoHMI",
        component: GeoHMI
    }

]


const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router