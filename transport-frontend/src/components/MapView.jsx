import { useEffect, useState, useRef, useCallback, memo } from "react";
import Map, { Marker, Popup, Source, Layer } from "react-map-gl";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";
import "./MapView.css";
import { moveBus, getBusETA } from "../api/tracking";
import createLogger from "../utils/logger";

// Mapbox access token - MUST be set in .env file
const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN;
const logger = createLogger("MapView");
const hasMapboxToken = Boolean(MAPBOX_TOKEN);

if (!hasMapboxToken) {
  logger.error("MAPBOX TOKEN MISSING! Please add VITE_MAPBOX_TOKEN to your .env file");
}

mapboxgl.accessToken = MAPBOX_TOKEN;

/* ================= MEMOIZED COMPONENTS ================= */

// Memoized Stop Marker
const StopMarker = memo(({ stop, index, isSelected, onClick }) => {
  return (
    <Marker longitude={stop.lng} latitude={stop.lat} anchor="center">
      <div
        onClick={(e) => { e.stopPropagation(); onClick(stop, index); }}
        style={{ cursor: "pointer" }}
      >
        <div
          style={{
            width: "14px",
            height: "14px",
            background: "#fbbf24", // Yellow dot as requested
            borderRadius: "50%",
            border: "2px solid white",
            boxShadow: "0 2px 6px rgba(0,0,0,0.4)",
            transition: "transform 0.2s ease"
          }}
          className="stop-marker-icon"
          onMouseEnter={(e) => e.currentTarget.style.transform = "scale(1.2)"}
          onMouseLeave={(e) => e.currentTarget.style.transform = "scale(1)"}
        />
      </div>
    </Marker>
  );
});

// Memoized Bus Marker (Premium Design)
const BusMarker = memo(({ bus, onPopupClick, busNoDisplay }) => {
  return (
    <Marker longitude={bus.lng} latitude={bus.lat} anchor="center">
      <div
        onClick={(e) => { e.stopPropagation(); onPopupClick(bus.id); }}
        style={{ cursor: "pointer", position: "relative", display: "flex", flexDirection: "column", alignItems: "center" }}
      >
        {/* Floating Label (Bus Number) - Stays Upright */}
        <div style={{
          background: "#1e3a8a",
          color: "#fbbf24",
          padding: "2px 8px",
          borderRadius: "12px",
          fontSize: "11px",
          fontWeight: "800",
          boxShadow: "0 2px 4px rgba(0,0,0,0.3)",
          marginBottom: "4px",
          border: "1px solid rgba(255,255,255,0.3)",
          zIndex: 10,
          whiteSpace: "nowrap"
        }}>
          {bus.bus_number || bus.bus_no || busNoDisplay}
        </div>

        {/* Rotatable Bus Body (Top-Down View) */}
        <div style={{
          transition: "transform 0.3s linear", // Smooth rotation
          transform: `rotate(${bus.bearing || 0}deg)`,
          filter: "drop-shadow(0 6px 12px rgba(0,0,0,0.4))", // 3D Shadow
        }}>
          {/* Detailed Vector Bus Icon */}
          <svg width="48" height="48" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
            {/* Bus Chassis */}
            <rect x="30" y="10" width="40" height="80" rx="12" fill="#2563eb" stroke="white" strokeWidth="4" />
            {/* Windshield */}
            <path d="M34 16H66V28H34V16Z" fill="#93c5fd" />
            {/* Rear Window */}
            <path d="M34 78H66V86H34V78Z" fill="#60a5fa" />
            {/* Roof / AC Unit */}
            <rect x="42" y="38" width="16" height="24" rx="4" fill="#1e40af" fillOpacity="0.3" />
            {/* Headlights */}
            <circle cx="36" cy="12" r="3" fill="#fcd34d" />
            <circle cx="64" cy="12" r="3" fill="#fcd34d" />
            {/* Side Mirrors */}
            <path d="M26 24H30V32H26C24 32 24 24 26 24Z" fill="#1e3a8a" />
            <path d="M70 24H74C76 24 76 32 74 32H70V24Z" fill="#1e3a8a" />
          </svg>
        </div>
      </div>
    </Marker>
  );
}, (prev, next) => {
  return prev.bus.lng === next.bus.lng &&
    prev.bus.lat === next.bus.lat &&
    prev.bus.bearing === next.bus.bearing;
});


// Memoized Details Panel
const BusDetailsPanel = memo(({ bus, onClose, selectedBusNo }) => {
  if (!bus) {
    return (
      <div className="bus-details-panel">
        <div style={{ padding: "20px", textAlign: "center", color: "#aaa" }}>
          Connecting to bus...
          <div className="spinner-small" style={{ margin: "10px auto" }}></div>
        </div>
      </div>
    )
  }

  return (
    <div className="bus-details-panel">
      <div className="panel-decor-line"></div>
      <div className="panel-close-btn" onClick={(e) => { e.stopPropagation(); onClose(); }} title="Close Panel">×</div>

      <div className="panel-header">
        <div className="bus-icon-circle">🚌</div>
        <div className="bus-info">
          <h3>Bus {selectedBusNo}</h3>
          <div className="live-indicator">
            <span className="live-dot"></span>
            Live Tracking
            {bus.info?.status === "WAITING" && <span className="status-badge waiting">WAITING</span>}
          </div>
        </div>
      </div>

      <div className="panel-grid">
        <div className="stat-card">
          <div className="stat-label">Next Stop</div>
          <div className="stat-value" title={bus.info?.nextStop}>{bus.info?.nextStop || "---"}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">ETA</div>
          <div className="stat-value highlight">
            {(bus.info?.eta !== null && bus.info?.eta !== undefined)
              ? (bus.info.eta === 0 ? "Arriving" : `${bus.info.eta} min`)
              : 'Calculating...'}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Speed</div>
          <div className="stat-value speed">{bus.info?.speed || 0} km/h</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Crowding</div>
          <div className={`stat-value crowding-${(bus.info?.crowding || 'High').toLowerCase()}`}>
            {bus.info?.crowding || 'Low'}
          </div>
        </div>
      </div>
    </div>
  );
});

/* ================= MAP VIEW ================= */
function MapView({ routeStops = [], selectedBus }) {
  if (!hasMapboxToken) {
    return (
      <div className="map-fallback">
        <div className="map-fallback-card">
          <div className="map-fallback-icon">🗺️</div>
          <h2>Map unavailable</h2>
          <p>
            We could not load the map because the Mapbox token is missing.
            Add <strong>VITE_MAPBOX_TOKEN</strong> to your environment and reload.
          </p>
        </div>
      </div>
    );
  }
  const [viewState, setViewState] = useState({
    longitude: 84.80,
    latitude: 20.95,
    zoom: 7,
    pitch: 0,
    bearing: 0,
  });

  const [buses, setBuses] = useState([]);
  const [selectedBusPopup, setSelectedBusPopup] = useState(null);
  const [selectedStop, setSelectedStop] = useState(null);

  const mapRef = useRef(null);
  const isMovingRef = useRef(false);
  const fittedRef = useRef(false);
  const [mapLoaded, setMapLoaded] = useState(false);
  const previousBusPositions = useRef({});
  const currentBusPositions = useRef({});

  // Store route legs for snapping: { "startStopIndex": [coords...] }
  const routeLegs = useRef({});

  // Fit bounds - Memoized logic
  useEffect(() => {
    if (routeStops.length > 0 && mapRef.current && mapLoaded && !fittedRef.current) {
      const map = mapRef.current.getMap();
      if (map) {
        const bounds = new mapboxgl.LngLatBounds();
        routeStops.forEach((stop) => bounds.extend([stop.lng, stop.lat]));
        map.fitBounds(bounds, { padding: 100, duration: 1000 });
        fittedRef.current = true;
      }
    }
  }, [routeStops, mapLoaded]);

  useEffect(() => { fittedRef.current = false; }, [routeStops, selectedBus]);

  // Bearing calc
  const calculateBearing = (start, end) => {
    const startLat = (start.lat * Math.PI) / 180;
    const startLng = (start.lng * Math.PI) / 180;
    const endLat = (end.lat * Math.PI) / 180;
    const endLng = (end.lng * Math.PI) / 180;
    const dLng = endLng - startLng;
    const y = Math.sin(dLng) * Math.cos(endLat);
    const x = Math.cos(startLat) * Math.sin(endLat) - Math.sin(startLat) * Math.cos(endLat) * Math.cos(dLng);
    return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
  };

  // Helper: Get point on path at progress (0-1)
  const getPointOnPath = (path, progress) => {
    if (!path || path.length < 2) return null;
    if (progress <= 0) return { lng: path[0][0], lat: path[0][1] };
    if (progress >= 1) return { lng: path[path.length - 1][0], lat: path[path.length - 1][1] };

    // Calculate total length (Euclidean approx for short segments is fine)
    let totalLen = 0;
    const dists = [];
    for (let i = 0; i < path.length - 1; i++) {
      const d = Math.sqrt(Math.pow(path[i + 1][0] - path[i][0], 2) + Math.pow(path[i + 1][1] - path[i][1], 2));
      dists.push(d);
      totalLen += d;
    }

    const targetDist = totalLen * progress;
    let currentDist = 0;

    for (let i = 0; i < dists.length; i++) {
      if (currentDist + dists[i] >= targetDist) {
        const segProgress = (targetDist - currentDist) / dists[i];
        const p1 = path[i];
        const p2 = path[i + 1];
        return {
          lng: p1[0] + (p2[0] - p1[0]) * segProgress,
          lat: p1[1] + (p2[1] - p1[1]) * segProgress
        };
      }
      currentDist += dists[i];
    }
    return { lng: path[path.length - 1][0], lat: path[path.length - 1][1] };
  };

  // Bus Tracking Logic
  useEffect(() => {
    // 1. CLEAR PREVIOUS STATE IMMEDIATELY ON BUS CHANGE
    previousBusPositions.current = {};
    setBuses([]);

    if (!selectedBus) {
      return;
    }

    let animationFrameId;
    const animationState = {};

    const animate = () => {
      const now = Date.now();
      const updatedBuses = [];
      const busIds = Object.keys(previousBusPositions.current);

      if (busIds.length === 0) {
        animationFrameId = requestAnimationFrame(animate);
        return;
      }

      busIds.forEach(id => {
        const target = previousBusPositions.current[id];
        const anim = animationState[id];

        if (!target) return;
        if (!anim) {
          updatedBuses.push({ id: Number(id), ...target });
          return;
        }

        const duration = 2500; // Increased duration for smoother interpolation
        const elapsed = now - anim.startTime;
        const progress = Math.min(elapsed / duration, 1);

        // Linear interpolation
        const currentLng = anim.startPos.lng + (target.lng - anim.startPos.lng) * progress;
        const currentLat = anim.startPos.lat + (target.lat - anim.startPos.lat) * progress;

        updatedBuses.push({
          id: Number(id),
          lng: currentLng,
          lat: currentLat,
          bearing: target.bearing,
          info: target.info
        });
        currentBusPositions.current[id] = { lng: currentLng, lat: currentLat };
      });

      if (updatedBuses.length > 0) {
        // Optimization: Only update state if position changed significantly? 
        // For smooth animation, we must update frame-by-frame. 
        // Rely on React.memo of markers to save cost.
        setBuses(updatedBuses);
      }
      animationFrameId = requestAnimationFrame(animate);
    };

    const fetchBusLocation = async () => {
      if (isMovingRef.current) return;
      isMovingRef.current = true;
      try {
        const [moveRes, etaRes] = await Promise.allSettled([
          moveBus(selectedBus),
          getBusETA(selectedBus)
        ]);

        let busDataList = [], etaList = [];
        if (moveRes.status === "fulfilled" && moveRes.value?.data) {
          busDataList = Array.isArray(moveRes.value.data) ? moveRes.value.data : [moveRes.value.data];
        }
        if (etaRes.status === "fulfilled" && etaRes.value?.data) {
          etaList = Array.isArray(etaRes.value.data) ? etaRes.value.data : [etaRes.value.data];
        }

        busDataList = busDataList.filter(b => b.latitude && b.longitude);
        if (busDataList.length === 0) return;

        busDataList.forEach((busData, i) => {
          let targetPos = { lng: Number(busData.longitude), lat: Number(busData.latitude) };

          // --- SNAP TO ROUTE LOGIC REMOVED ---
          // Just move simply to the target (which is already interpolated somewhat by backend between stops)
          // or we can just rely on the linear interpolation in the animation loop below.
          targetPos = { lng: Number(busData.longitude), lat: Number(busData.latitude) };
          // ---------------------------

          const busId = busData.bus_id || busData.id || i;
          const lastTarget = previousBusPositions.current[busId];
          const currentPos = currentBusPositions.current[busId];
          const startPos = currentPos
            ? { lng: currentPos.lng, lat: currentPos.lat }
            : (lastTarget || targetPos);

          let bearing = 0;
          if (lastTarget) {
            const dist = Math.abs(targetPos.lng - lastTarget.lng) + Math.abs(targetPos.lat - lastTarget.lat);
            bearing = dist > 0.00001 ? calculateBearing(lastTarget, targetPos) : (lastTarget.bearing || 0);
          }

          const etaData = etaList.find(e => e.bus_id === busId) || etaList[i] || {};
          const info = {
            currentStop: busData.stop_name || etaData.stop_name || "Unknown Stop",
            nextStop: etaData.next_stop || "---",
            eta: (etaData.eta_minutes !== undefined && etaData.eta_minutes !== null) ? etaData.eta_minutes : null,
            speed: busData.speed ?? etaData.speed ?? 0,
            crowding: busData.crowding || etaData.crowding || "Medium",
            status: busData.status || "MOVING"
          };

          previousBusPositions.current[busId] = { ...targetPos, bearing, info, bus_number: busData.bus_no };
          animationState[busId] = { startTime: Date.now(), startPos };
        });

      } catch (err) {
        console.error("Tracking Error:", err);
      } finally {
        isMovingRef.current = false;
      }
    };

    fetchBusLocation();
    animationFrameId = requestAnimationFrame(animate);
    const interval = setInterval(fetchBusLocation, 5000); // Poll every 5s (reduced from 3s for better performance)

    return () => { clearInterval(interval); cancelAnimationFrame(animationFrameId); };
  }, [selectedBus]);

  // Store accurate route path
  const [routeCoordinates, setRouteCoordinates] = useState([]);

  // Fetch actual road path from Mapbox Directions API
  // Use simple straight lines connecting stops as per user request
  useEffect(() => {
    if (routeStops.length < 2) {
      setRouteCoordinates([]);
      return;
    }
    // Simply connect the stops in order
    setRouteCoordinates(routeStops.map(s => [s.lng, s.lat]));
  }, [routeStops]);

  // Create route line GeoJSON
  const routeGeoJson = {
    type: "Feature",
    geometry: {
      type: "LineString",
      // Use fetched road coordinates if available, else fallback to straight lines
      coordinates: routeCoordinates.length > 0 ? routeCoordinates : routeStops.map((stop) => [stop.lng, stop.lat]),
    },
  };

  const handleStopClick = useCallback((stop, index) => {
    setSelectedStop({ ...stop, index });
  }, []);

  const handleBusPopupClick = useCallback((id) => {
    setSelectedBusPopup(id);
  }, []);

  const handleClosePanel = useCallback(() => {
    setSelectedBusPopup(null);
  }, []);

  const handleMove = useCallback((evt) => setViewState(evt.viewState), []);

  // Find selected bus object safely
  const selectedBusObj = buses[selectedBusPopup] || (buses.length > 0 ? buses[0] : null);

  return (
    <>
      <Map
        ref={mapRef}
        {...viewState}
        onMove={handleMove}
        onLoad={() => setMapLoaded(true)}
        mapboxAccessToken={MAPBOX_TOKEN}
        style={{ width: "100%", height: "100%" }}
        mapStyle="mapbox://styles/mapbox/streets-v12"
        minZoom={3} maxZoom={20}
        reuseMaps={true} // Enable Map Reuse for performance!
      >
        {routeStops.length > 0 && (
          <Source id="route" type="geojson" data={routeGeoJson}>
            <Layer id="route-line-shadow" type="line" layout={{ "line-join": "round", "line-cap": "round" }} paint={{ "line-color": "rgba(0, 0, 0, 0.3)", "line-width": 8, "line-opacity": 0.4 }} />
            <Layer id="route-line" type="line" layout={{ "line-join": "round", "line-cap": "round" }} paint={{ "line-color": "#2563eb", "line-width": 5, "line-opacity": 0.9 }} />
            <Layer id="route-line-glow" type="line" layout={{ "line-join": "round", "line-cap": "round" }} paint={{ "line-color": "#60a5fa", "line-width": 3, "line-opacity": 0.6 }} />
          </Source>
        )}

        {routeStops.map((stop, i) => (
          <StopMarker key={i} index={i} stop={stop} onClick={handleStopClick} />
        ))}

        {selectedStop && (
          <Popup longitude={selectedStop.lng} latitude={selectedStop.lat} anchor="bottom" onClose={() => setSelectedStop(null)} closeButton={true} closeOnClick={false} className="stop-popup">
            <div className="stop-popup-wrapper">
              <div className="popup-content">
                <div className="popup-header">📍 {selectedStop.name}</div>
                <div className="popup-row"><span className="popup-label">Stop #</span><span className="popup-value">{selectedStop.index + 1}</span></div>
              </div>
            </div>
          </Popup>
        )}

        {buses.map((bus) => (
          <BusMarker key={bus.id} bus={bus} onPopupClick={handleBusPopupClick} busNoDisplay={selectedBus} />
        ))}

        <div className="custom-zoom-controls">
          <button className="zoom-btn zoom-in" onClick={() => mapRef.current?.flyTo({ zoom: viewState.zoom + 1.5, duration: 1000 })}>+</button>
          <button className="zoom-btn zoom-out" onClick={() => mapRef.current?.flyTo({ zoom: viewState.zoom - 1.5, duration: 1000 })}>−</button>
        </div>
      </Map>

      {
        selectedBusPopup !== null && (
          <BusDetailsPanel
            bus={buses.find(b => b.id === selectedBusPopup)}
            selectedBusNo={selectedBus}
            onClose={handleClosePanel}
          />
        )
      }
    </>
  );
}

export default MapView;
