# 🗺️ City-Bus Live - Frontend

The modern, responsive frontend for City-Bus Live, built with **React** and **Vite**. It features a high-performance map interface powered by Mapbox GL to track buses in real-time across the city.

## ⚡ Tech Stack

- **Core**: React 18
- **Build Tool**: Vite
- **Mapping**: React Map GL (Mapbox wrapper)
- **Styling**: Vanilla CSS (Premium Dark Theme)
- **Routing**: React Router DOM (v6)
- **State Management**: React Hooks + Context API
- **Feedback**: React Toastify (Custom implementation)

## 📂 Project Structure

```
transport-frontend/
├── src/
│   ├── api/           # API integration (Auth, Tracking, Routes)
│   ├── components/    # Reusable UI components (MapView, Navigation, BusHeader)
│   ├── pages/         # Application pages (Landing, Dashboard, Routes, Planner)
│   ├── utils/         # Helpers (Toast, Logger)
│   └── App.jsx        # Main application entry & Routing
```

## 🚀 Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn

### Installation

1. **Navigate to the frontend directory:**
   ```bash
   cd transport-frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure Environment:**
   Create a `.env` file in the `transport-frontend` directory.
   ```env
   VITE_MAPBOX_TOKEN=your_mapbox_public_token_here
   ```

4. **Start Development Server:**
   ```bash
   npm run dev
   ```
   The app will run at `http://localhost:5173/`.

## 🌟 Key Features

### 📍 Intelligent Map & Tracking
- **Real-time Movement**: Smooth 3D bus interpolation on the map.
- **Route Visualization**: Dynamic polylines showing exact bus paths.
- **Live Metrics**: Real-time speed, crowding status, and ETA for every stop.

### 🗺️ Smart Trip Planner
- **Point A to B**: Find direct routes or one-hop transfers between any two stops.
- **Fare Estimation**: Realistic ₹5/KM distance-based fare calculation.
- **Transfer Logic**: Intelligent suggestions for transfer points between different routes.

### 🔐 User Experience
- **Premium Landing Page**: Sleek entry point with modern animations and SEO-friendly structure.
- **Secure Auth**: Token-based login and registration for personalizing the experience.
- **Deduplicated Data**: Optimized rendering with unique key management.

## 📦 Build for Production

To create an optimized production build:
```bash
npm run build
```
The output will be in the `dist/` folder, ready for deployment.

## 🎨 Customizing

- **Global Styles**: Edit `src/index.css` for design tokens (colors, typography).
- **Page Styles**: Individual CSS files in `src/pages/` (e.g., `Routes.css` for theme isolation).
- **Map Config**: Managed in `src/components/MapView.jsx`.

---
Built with ❤️ by [Anil](https://github.com/Anil-Pradhan-web)
