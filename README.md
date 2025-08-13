# 🗺️ Vue Map Viewer – Mapping Libraries Exploration

## 📌 Project Overview

This project was built to **experiment with different JavaScript mapping libraries** and explore their suitability for modern web applications and in-vehicle dashboards (HMI). The goal is to compare usability, features, and performance across libraries.

### Libraries Tested

- **Leaflet.js** – A lightweight, raster-based mapping library that's simple and fast.
- **MapLibre GL JS** – An open-source, token-free alternative to Mapbox GL JS with support for vector tiles and 3D-like map rendering.

---



## Screen capture

![Libre JS](./LibreJS.png)
![Libre JS Exact Location](./LibreExact.png)
![Libre JS Obfuscated Location](./LibreOB.png)

![Leaflet JS](./LeafletJS.png)
![Leaflet JS Exact Location](./LeafletExact.png)
![Leaflet JS Obfuscated Location](./LeafletOB.png)

## Features

- **Exact Location Search**  
  Enter a postal code to retrieve and display the precise geographic coordinates on the map using a backend API.

- **Obfuscated Location Mode**  
  To protect user privacy, the app also allows searching for a **fuzzed/obfuscated area**, displaying a nearby location offset from the original by a small random distance.

- **Dynamic Map Centering**  
  The map recenters and updates markers based on the search mode (exact vs obfuscated).

- **Responsive Layout**  
  Built using Vue 3 and Bootstrap classes for a clean, responsive interface.

---

## Technologies Used

- Vue 3 + Vite
- MapLibre GL JS
- Leaflet.js (previous version/component)
- Bootstrap 5 (for styling)
- Axios (to query a postal code API)

---

