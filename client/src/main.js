
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from '../Router/router.js'
import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap/dist/js/bootstrap.bundle.min.js'
import 'maplibre-gl/dist/maplibre-gl.css';
import Toast from "vue-toastification";
import 'vue-toastification/dist/index.css'


createApp(App).use(Toast).use(router).use(createPinia()).mount('#app')
