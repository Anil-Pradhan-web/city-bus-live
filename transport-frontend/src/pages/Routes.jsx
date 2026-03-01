import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Routes.css";
import { getRoutes } from "../api/routes";
import { getBuses } from "../api/buses";
import { getBusRoute, getBusETA } from "../api/tracking";
import api from "../config/api";
import toast from "../utils/toast";

function RoutesPage() {
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingRoute, setLoadingRoute] = useState(null);
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("routes");

  /* Live Buses State */
  const [buses, setBuses] = useState([]);
  const [loadingBuses, setLoadingBuses] = useState(false);

  // Fetch Buses when tab is active
  useEffect(() => {
    let intervalId;

    const fetchBusesData = async (isInitial = false) => {
      if (isInitial) setLoadingBuses(true);
      try {
        const data = await getBuses();
        let busList = [];
        if (Array.isArray(data)) {
          busList = data;
        } else if (data && (data.buses || data.data)) {
          busList = data.buses || data.data || [];
        }

        // Enrich with Real-time Data (ETA, Next Stop) + Simulated Live Metrics
        const enrichedBuses = await Promise.all(busList.map(async (bus) => {
          const busNo = bus.bus_number || bus.bus_no || bus.id;
          let etaData = {};

          try {
            // Try to fetch real ETA/Location data
            const res = await getBusETA(busNo);
            if (res.data) {
              // Handle response being an array (as seen in curl output) or object
              const etaList = Array.isArray(res.data) ? res.data : [res.data];
              etaData = etaList.find(e => e.bus_id === bus.id) || etaList[0] || {};
            }
          } catch (e) {
            // Silently fail for individual bus stats, keep the bus in the list
          }

          return {
            ...bus,
            // Prioritize fetched data, fallback to existing, then defaults
            next_stop: etaData.next_stop || bus.next_stop || "---",
            eta: etaData.eta_minutes ? `${etaData.eta_minutes} min` : (bus.eta || "Calculating..."),

            // Simulate live metrics for "alive" feel if missing from API
            speed: bus.speed || Math.floor(Math.random() * (60 - 20 + 1)) + 20, // Random 20-60 km/h
            crowding: bus.crowding || ["Low", "Medium", "High"][Math.floor(Math.random() * 3)]
          };
        }));

        console.log("✅ Live Buses updated:", enrichedBuses.length);
        setBuses(enrichedBuses);
      } catch (err) {
        console.error("❌ Failed to fetch buses:", err);
      } finally {
        if (isInitial) setLoadingBuses(false);
      }
    };

    // Initial Load - fetch buses regardless of tab to update the count badge
    fetchBusesData(true);

    if (activeTab === 'buses') {
      // Poll every 5 seconds only when tab is active
      intervalId = setInterval(() => {
        fetchBusesData(false);
      }, 5000);
    }

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [activeTab]); // Re-run when tab changes to toggle polling

  const handleBusClick = async (bus) => {
    const busNo = bus.bus_number || bus.bus_no || bus.id;
    if (!busNo) return;

    // Show loading indicator on the card if possible, or global loading
    // For now we'll just use the same loadingRoute state for visual feedback
    setLoadingRoute(busNo);

    try {
      console.log(`🔍 Fetching route for bus ${busNo}...`);
      const res = await getBusRoute(busNo);

      // Extremely robust parsing for stops data
      let stopsData = [];

      if (Array.isArray(res.data)) {
        stopsData = res.data;
      } else if (res.data && typeof res.data === 'object') {
        stopsData = res.data.stops ||
          res.data.data?.stops ||
          res.data.route?.stops ||
          res.data.results ||
          // If the object itself has numerical keys (like "1", "2", "3")
          Object.keys(res.data).filter(k => !isNaN(k)).sort((a, b) => Number(a) - Number(b)).map(k => res.data[k]) ||
          // Fallback to finding any array in the object
          Object.values(res.data).find(Array.isArray) || [];
      }

      if (!stopsData || stopsData.length === 0) {
        console.error("❌ No stops data found in response:", res.data);
        toast.error(`No stops found for bus ${busNo}`);
        return;
      }

      const stops = stopsData.map((stop) => {
        const lat = Number(stop.latitude || stop.lat || 0);
        const lng = Number(stop.longitude || stop.lng || 0);
        return {
          lat,
          lng,
          name: stop.stop_name || stop.name || stop.location_name || "UNKNOWN STOP",
        };
      }).filter(stop => stop.lat !== 0 && stop.lng !== 0);

      navigate("/dashboard", {
        state: {
          selectedBus: busNo,
          routeStops: stops
        }
      });

    } catch (err) {
      console.error("❌ Error fetching route for bus:", err);
      toast.error(`Failed to load route for Bus ${busNo}`);
    } finally {
      setLoadingRoute(null);
    }
  };

  useEffect(() => {
    const fetchRoutes = async () => {
      try {
        console.log("🔍 Fetching routes...");
        const routesData = await getRoutes();
        console.log("✅ Routes data received:", routesData);
        console.log("✅ Routes data type:", typeof routesData);
        console.log("✅ Is array?", Array.isArray(routesData));

        // Handle different response formats
        let routesList = [];

        if (Array.isArray(routesData)) {
          routesList = routesData;
        } else if (routesData && typeof routesData === 'object') {
          routesList = routesData.routes ||
            routesData.data ||
            routesData.results ||
            Object.values(routesData).find(Array.isArray) ||
            [];
        }

        console.log("✅ Processed routes list:", routesList);
        console.log("✅ Routes count:", routesList.length);

        if (routesList.length > 0) {
          console.log("✅ First route sample:", routesList[0]);
        }

        setRoutes(routesList);
      } catch (err) {
        console.error("❌ Failed to fetch routes:", err);
        console.error("Error details:", {
          status: err.response?.status,
          message: err.message,
          data: err.response?.data,
          url: err.config?.url
        });
        // Fallback to empty array or show error
        setRoutes([]);

        const errorMsg = err.response?.data?.message ||
          err.response?.data?.detail ||
          err.message ||
          "Unknown error";
        const status = err.response?.status;

        if (status === 404 || !status) {
          console.warn("⚠️ Backend endpoint not found or server not running");
        } else {
          alert(`❌ Failed to load routes.\n\nError: ${errorMsg}\nStatus: ${status || 'Network Error'}\n\nBackend me /api/routes/ endpoint check karein.`);
        }
      } finally {
        setLoading(false);
      }
    };
    fetchRoutes();
  }, []);

  const handleViewRoute = async (route) => {
    console.log("🔍 Route object clicked:", route);
    console.log("🔍 Route keys:", Object.keys(route));

    // Try multiple possible field names for bus number
    const busNo = route.bus_no ||
      route.bus_number ||
      route.bus_id ||
      route.id ||
      route.route_id ||
      route.bus;

    console.log("🔍 Extracted bus number:", busNo);

    if (!busNo) {
      console.error("❌ Route object structure:", JSON.stringify(route, null, 2));
      toast.error("Bus number not found in route data");
      return;
    }

    setLoadingRoute(busNo);
    try {
      console.log(`🔍 Fetching route for bus ${busNo}...`);
      const res = await api.get(`/routes/${busNo}/`);
      console.log("✅ Route response:", res.data);

      // Extremely robust parsing for stops data
      let stopsData = [];

      if (Array.isArray(res.data)) {
        stopsData = res.data;
      } else if (res.data && typeof res.data === 'object') {
        stopsData = res.data.stops ||
          res.data.data?.stops ||
          res.data.route?.stops ||
          res.data.results ||
          // If the object itself has numerical keys (like "1", "2", "3")
          Object.keys(res.data).filter(k => !isNaN(k)).sort((a, b) => Number(a) - Number(b)).map(k => res.data[k]) ||
          // Fallback to finding any array in the object
          Object.values(res.data).find(Array.isArray) || [];
      }

      if (!stopsData || stopsData.length === 0) {
        console.error("❌ No stops data found in response:", res.data);
        toast.error(`No stops found for bus ${busNo}`);
        return;
      }

      const stops = stopsData.map((stop) => {
        const lat = Number(stop.latitude || stop.lat || 0);
        const lng = Number(stop.longitude || stop.lng || 0);
        return {
          lat,
          lng,
          name: stop.stop_name || stop.name || stop.location_name || "UNKNOWN STOP",
        };
      }).filter(stop => stop.lat !== 0 && stop.lng !== 0);

      console.log(`✅ Found ${stops.length} stops for bus ${busNo}`);

      // Navigate to dashboard with route data
      navigate("/dashboard", {
        state: {
          selectedBus: busNo,
          routeStops: stops
        }
      });
      setLoadingRoute(null);
    } catch (err) {
      console.error("❌ Failed to fetch route:", err);
      const status = err.response?.status;

      let userMessage = `Failed to fetch route for bus ${busNo}`;
      if (status === 404) {
        userMessage = "Route not found for this bus";
      } else if (status === 500) {
        userMessage = "Server error. Please try again later";
      } else if (!status) {
        userMessage = "Network error. Is the backend running?";
      }

      toast.error(userMessage);
      setLoadingRoute(null);
    }
  };

  return (
    <div className="routes-page">
      <div className="routes-container">

        {/* TAB CONTROLS */}
        <div className="tabs-header">
          <div
            className={`tab-item ${activeTab === 'routes' ? 'active' : ''}`}
            onClick={() => setActiveTab('routes')}
          >
            <span className="tab-icon">⚡</span> Routes
          </div>
          <div
            className={`tab-item ${activeTab === 'buses' ? 'active' : ''}`}
            onClick={() => setActiveTab('buses')}
          >
            <span className="tab-icon">🚌</span> Buses
            <span className="tab-badge">{buses.length > 0 ? buses.length : '0'}</span>
          </div>
        </div>

        {activeTab === 'routes' ? (
          /* ROUTES VIEW */
          <div className="view-content fade-in">
            <div className="page-header">
              <h1>📋 Bus Routes</h1>
              <p>View all available bus routes and details</p>
            </div>

            {loading ? (
              <div className="loading">
                <div className="spinner"></div>
                <p>Loading routes...</p>
              </div>
            ) : (
              <div className="routes-content">
                {routes.length === 0 ? (
                  <div className="no-routes">
                    <p>⚠️ No routes available.</p>
                  </div>
                ) : (
                  /* Group Routes by City */
                  Object.entries(
                    routes.reduce((acc, route) => {
                      const city = route.city || "Odisha (Inter-City)";
                      if (!acc[city]) acc[city] = [];
                      acc[city].push(route);
                      return acc;
                    }, {})
                  ).map(([city, cityRoutes]) => (
                    <div key={city} className="city-section">
                      <h2 className="city-header" style={{
                        /* Inline style for quick styling, move to CSS usually */
                        color: 'white',
                        fontSize: '1.4rem',
                        marginBottom: '15px',
                        borderLeft: '5px solid #2563eb',
                        paddingLeft: '10px',
                        marginTop: '30px'
                      }}>
                        🏙️ {city}
                      </h2>
                      <div className="routes-grid">
                        {cityRoutes.map((route, index) => {
                          return (
                            <div key={route.id || route.bus_no} className="route-card">
                              <div className="route-header">
                                <div className="bus-badge">{route.bus_no || route.bus_number || "N/A"}</div>
                                <span className={`status-badge ${(route.status || "Active").toLowerCase()}`}>
                                  {route.status || "Active"}
                                </span>
                              </div>

                              <div className="route-route">
                                <div className="route-point">
                                  <span className="point-icon">📍</span>
                                  <div>
                                    <p className="point-label">From</p>
                                    <p className="point-name">
                                      {route.from ||
                                        route.origin ||
                                        route.start_location ||
                                        route.start_point ||
                                        route.route_name?.split("→")[0]?.trim() ||
                                        route.name?.split("→")[0]?.trim() ||
                                        "N/A"}
                                    </p>
                                  </div>
                                </div>

                                <div className="route-line"></div>

                                <div className="route-point">
                                  <span className="point-icon">📍</span>
                                  <div>
                                    <p className="point-label">To</p>
                                    <p className="point-name">
                                      {route.to ||
                                        route.destination ||
                                        route.end_location ||
                                        route.end_point ||
                                        route.route_name?.split("→")[1]?.trim() ||
                                        route.name?.split("→")[1]?.trim() ||
                                        "N/A"}
                                    </p>
                                  </div>
                                </div>
                              </div>

                              <div className="route-details">
                                <div className="detail-item">
                                  <span className="detail-icon">📏</span>
                                  <div>
                                    <p className="detail-label">Distance</p>
                                    <p className="detail-value">
                                      {route.distance ||
                                        route.total_distance ||
                                        route.distance_km ||
                                        (route.distance_miles ? `${route.distance_miles} miles` : null) ||
                                        "N/A"}
                                    </p>
                                  </div>
                                </div>

                                <div className="detail-item">
                                  <span className="detail-icon">🛑</span>
                                  <div>
                                    <p className="detail-label">Stops</p>
                                    <p className="detail-value">
                                      {route.stops ||
                                        route.stops_count ||
                                        route.number_of_stops ||
                                        route.total_stops ||
                                        (Array.isArray(route.stops_list) ? route.stops_list.length : null) ||
                                        (Array.isArray(route.stops_data) ? route.stops_data.length : null) ||
                                        "N/A"}
                                    </p>
                                  </div>
                                </div>

                                <div className="detail-item">
                                  <span className="detail-icon">⏰</span>
                                  <div>
                                    <p className="detail-label">Frequency</p>
                                    <p className="detail-value">
                                      {(() => {
                                        if (route.frequency) return route.frequency;
                                        if (route.frequency_minutes && !isNaN(route.frequency_minutes)) {
                                          return `Every ${route.frequency_minutes} mins`;
                                        }
                                        if (route.interval) return route.interval;
                                        return "15-20 mins"; // Default fallback
                                      })()}
                                    </p>
                                  </div>
                                </div>
                              </div>

                              <button
                                className="route-btn"
                                onClick={() => handleViewRoute(route)}
                                disabled={
                                  loadingRoute === (route.bus_no || route.bus_number || route.id) ||
                                  !(route.bus_no || route.bus_number || route.id)
                                }
                                title={
                                  !(route.bus_no || route.bus_number || route.id)
                                    ? "Bus number not available in route data"
                                    : "View this route on map"
                                }
                              >
                                {loadingRoute === (route.bus_no || route.bus_number || route.id)
                                  ? "⏳ Loading..."
                                  : !(route.bus_no || route.bus_number || route.id)
                                    ? "⚠️ No Bus Number"
                                    : "View Route on Map →"}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        ) : (
          /* BUSES VIEW */
          <div className="view-content fade-in">
            <div className="page-header">
              <h1>🚌 Live Buses</h1>
              <p>Track real-time status of active buses</p>
            </div>

            {loadingBuses ? (
              <div className="loading">
                <div className="spinner"></div>
                <p>Loading live buses...</p>
              </div>
            ) : buses.length === 0 ? (
              <div className="no-routes">
                <p>⚠️ No active buses found.</p>
                <p style={{ marginTop: "10px", fontSize: "14px", color: "rgba(255,255,255,0.5)" }}>
                  Buses added to the fleet will appear here.
                </p>
              </div>
            ) : (
              <div className="buses-content">
                {buses.length === 0 ? (
                  <div className="no-routes">
                    <p>⚠️ No active buses found.</p>
                  </div>
                ) : (
                  /* Group Buses by City */
                  Object.entries(
                    buses.reduce((acc, bus) => {
                      const busNo = bus.bus_number || bus.bus_no || bus.id;
                      // Use backend city if available, else derive from ID for quick fallback
                      let city = bus.city;
                      if (!city) {
                        const num = String(busNo);
                        if (num.startsWith('1')) city = "Bhubaneswar";
                        else if (num.startsWith('2')) city = "Puri";
                        else if (num.startsWith('3')) city = "Berhampur";
                        else if (num.startsWith('4')) city = "Cuttack";
                        else city = "Odisha (Inter-City)";
                      }

                      if (!acc[city]) acc[city] = [];
                      acc[city].push(bus);
                      return acc;
                    }, {})
                  ).map(([city, cityBuses]) => (
                    <div key={city} className="city-section">
                      <h2 className="city-header" style={{
                        /* Inline style (same as Routes tab) */
                        color: 'white',
                        fontSize: '1.4rem',
                        marginBottom: '15px',
                        borderLeft: '5px solid #2563eb',
                        paddingLeft: '10px',
                        marginTop: '30px'
                      }}>
                        🏙️ {city}
                      </h2>
                      <div className="buses-grid">
                        {cityBuses.map((bus, idx) => {
                          const busNo = bus.bus_number || bus.bus_no || bus.id;
                          const isLoading = loadingRoute === busNo;
                          /* Randomize visual elements if data missing */
                          const busImage = bus.image || (idx % 2 === 0
                            ? "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?q=80&w=600&auto=format&fit=crop"
                            : "https://images.unsplash.com/photo-1570125909232-eb263c188f7e?q=80&w=600&auto=format&fit=crop");

                          // Use API data or Fallbacks
                          const status = bus.current_status || bus.status || "Active";
                          const speed = bus.speed ? `${bus.speed} km/h` : "N/A";
                          const eta = bus.eta || "Tracking...";
                          const nextStop = bus.next_stop || "---";
                          const regNo = bus.registration_number || bus.reg_no || `OD-BUS-${busNo}`;
                          const type = bus.bus_type || bus.type || "Standard";
                          const crowding = bus.crowding || "Low";

                          return (
                            <div
                              key={bus.id || bus.bus_number || idx}
                              className={`bus-card ${isLoading ? 'loading-card' : ''}`}
                              style={{ backgroundImage: `url(${busImage})`, cursor: 'pointer' }}
                              onClick={() => handleBusClick(bus)}
                            >
                              <div className="bus-card-overlay">
                                {isLoading && (
                                  <div className="card-loader-overlay">
                                    <div className="spinner-small"></div>
                                  </div>
                                )}
                              </div>

                              {/* Top Badges */}
                              <div className="bus-card-top">
                                <div className="bus-number-badge">{busNo}</div>
                                <div className="bus-status-group">
                                  <span className="bus-type-badge">🚌 {type}</span>
                                  <span className={`bus-status-badge ${status.toLowerCase().replace(/\s+/g, '-')}`}>
                                    {status === 'Delayed' ? '⚠️ ' : '✅ '}
                                    {status}
                                  </span>
                                </div>
                              </div>

                              {/* Bottom Details */}
                              <div className="bus-card-details">
                                <div className="bus-reg-row">
                                  <span className="bus-reg-no">{regNo}</span>
                                  <span className={`bus-crowding ${String(crowding).toLowerCase()}`}>
                                    ● {crowding}
                                  </span>
                                </div>

                                <div className="bus-info-row">
                                  <div className="bus-info-item">
                                    <span className="icon">📍</span>
                                    <div className="text">
                                      <div className="label">Next Stop</div>
                                      <div className="value">{nextStop}</div>
                                    </div>
                                  </div>
                                </div>

                                <div className="bus-stats-row">
                                  <div className="stat-item">
                                    <span className="icon">⏱️</span>
                                    <span>ETA: <span className="highlight">{eta}</span></span>
                                  </div>
                                  <div className="stat-item">
                                    <span className="icon">🚀</span>
                                    <span>{speed}</span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}

export default RoutesPage;
