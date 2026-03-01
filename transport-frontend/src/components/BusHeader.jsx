import { useState, useEffect } from "react";
import "./BusHeader.css";
import busIcon from "../assets/bus.svg";
import { getBusRoute } from "../api/tracking";
import { getBuses } from "../api/buses";

function BusHeader({ setRouteStops, setSelectedBus, setShowHeader }) {
  const [input, setInput] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [availableBuses, setAvailableBuses] = useState([]);

  // Fetch available buses from backend
  useEffect(() => {
    const fetchBuses = async () => {
      try {
        const buses = await getBuses();
        const busList = Array.isArray(buses) ? buses : (buses.buses || buses.data || []);
        setAvailableBuses(busList);
      } catch (err) {
        console.error("Failed to fetch buses:", err);
        setAvailableBuses([{ bus_number: 300 }, { bus_number: 301 }]);
      }
    };
    fetchBuses();
  }, []);

  const handleSearch = async () => {
    const busNo = Number(input);

    if (!busNo || isNaN(busNo)) {
      setError("❌ Please enter a valid bus number");
      return;
    }

    // Check if bus exists in available buses (handle both string and number types)
    const busExists = availableBuses.some(bus => {
      const busNum = bus.bus_number || bus.bus_no || bus.id;
      return Number(busNum) === busNo || String(busNum) === String(busNo);
    });

    // If buses list is empty or still loading, allow search anyway (let backend handle validation)
    if (!busExists && availableBuses.length > 0) {
      setError("❌ Bus not available");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const res = await getBusRoute(busNo);
      
      console.log("✅ Response received:", res.data);

      // Handle both direct and wrapped responses
      const stopsData = res.data.stops || res.data?.data?.stops || [];
      
      if (!stopsData || stopsData.length === 0) {
        setError("❌ No stops found");
        setLoading(false);
        return;
      }

      const stops = stopsData.map((stop) => ({
        lat: Number(stop.latitude),
        lng: Number(stop.longitude),
        name: stop.stop_name || stop.name || "UNKNOWN STOP",
      }));

      setRouteStops(stops);
      setSelectedBus(busNo);
      setError("");
      setLoading(false);
      
      // Delay header hide for smooth transition
      setTimeout(() => setShowHeader(false), 300);
    } catch (err) {
      console.error("❌ Full error:", err);
      const errorMsg = err.response?.data?.message || err.message || "Network error";
      setError(`❌ ${errorMsg}`);
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  return (
    <div className="bus-header">
      <div className="bus-header-inner">
        <div className="title-row">
          <img src={busIcon} alt="Bus" className="bus-logo" />
          <h1>
            City Bus <span>LIVE</span>
          </h1>
        </div>

        <div className="buses-list">
          {availableBuses.length > 0 ? (
            availableBuses.map((bus) => {
              const busNo = bus.bus_number || bus.bus_no || bus.id;
              const routeName = bus.route_name || bus.route || `${bus.from || "Start"} → ${bus.to || "End"}`;
              return (
                <div 
                  key={busNo}
                  className={`bus-card ${input === String(busNo) ? "active" : ""}`}
                  onClick={() => setInput(String(busNo))}
                >
                  <div className="bus-no">{busNo}</div>
                  <div className="bus-route">
                    {routeName}
                  </div>
                </div>
              );
            })
          ) : (
            <div className="bus-card">
              <div className="bus-no">Loading...</div>
              <div className="bus-route">Fetching buses...</div>
            </div>
          )}
        </div>

        <div className="search-box">
          <input
            type="text"
            placeholder={availableBuses.length > 0 
              ? `Enter bus no (${availableBuses.map(b => b.bus_number || b.bus_no || b.id).join(" / ")})`
              : "Enter bus no"}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            disabled={loading}
          />
          <button 
            onClick={handleSearch}
            disabled={loading}
            className={loading ? "loading" : ""}
          >
            {loading ? "⏳ Searching..." : "🔍 Search"}
          </button>
        </div>

        {error && (
          <p className="error-message">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}

export default BusHeader;
