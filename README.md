# 🚌 City-Bus Live

Welcome to the **City-Bus Live** monorepo! This project is a comprehensive full-stack application designed to provide real-time bus tracking, intelligent route planning, and precise distance-based fare estimations. 

This repository contains both the modern React frontend and the robust Django REST Framework backend.

## 🌟 Key Features

*   **📍 Real-Time Tracking**: Live position updates of city buses on an interactive 3D map with smooth interpolation logic.
*   **🗺️ Smart Trip Planner**: Intelligent routing to find direct paths or one-hop transfers between any two stops in the city.
*   **💸 Distance-Based Fares**: Dynamic fare calculations calculated geographically based on ₹5/KM.
*   **📈 Live Metrics**: Instant access to bus speed, crowding status, and accurate ETAs for upcoming stops.
*   **🔐 Secure Authentication**: JWT-based user authentication system.

---

## 🏗️ Project Architecture

This is a monorepo containing two main directories:

1.  **`transport-frontend/`**: The modern, responsive UI built with React, Vite, and Mapbox GL.
2.  **`transport_backend/`**: The API and data engine built with Django 4.2+ and Django REST Framework.

---

## 💻 Tech Stack

### Frontend
- **Framework**: React 18, Vite
- **Mapping**: React Map GL (Mapbox wrapper)
- **Styling**: Vanilla CSS (Premium Dark Theme)
- **Routing & State**: React Router DOM (v6), React Hooks, Context API

### Backend
- **Framework**: Django 4.2+, Django REST Framework (DRF)
- **Authentication**: SimpleJWT
- **Database**: SQLite3 (Development)
- **Core Logic**: Haversine formula for geographic distance, real-time ETA engine

---

## 🚀 Getting Started

To run this project locally, you will need to start both the backend server and the frontend development server.

### 1. Backend Setup

**Prerequisites**: Python 3.10+

```bash
cd transport_backend

# Create and activate virtual environment
python -m venv venv
# Windows: .\venv\Scripts\activate
# Mac/Linux: source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run migrations and start server
python manage.py migrate
python manage.py runserver
```
*The API will be available at `http://127.0.0.1:8000/`*

### 2. Frontend Setup

**Prerequisites**: Node.js (v18+), npm/yarn

```bash
cd transport-frontend

# Install dependencies
npm install

# Configure Environment
# Create a .env file and add your Mapbox token:
# VITE_MAPBOX_TOKEN=your_mapbox_public_token_here

# Start development server
npm run dev
```
*The app will run at `http://localhost:5173/`*

---

## 👷 Data Management

The system data (buses, routes, stops, etc.) can be managed primarily through the built-in Django Admin panel. Note that you will need to create a superuser to access this.
```bash
cd transport_backend
python manage.py createsuperuser
```
Admin URL: `http://127.0.0.1:8000/admin/`

---

Built with ❤️ by [Anil](https://github.com/Anil-Pradhan-web)
