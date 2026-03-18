import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Navigation.css";
import { getBusRouteStops } from "../api/tracking";
import { getBuses } from "../api/buses";
import toast from "../utils/toast";
import createLogger from "../utils/logger";

const logger = createLogger("Navigation");

function Navigation() {
  const [searchInput, setSearchInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [availableBuses, setAvailableBuses] = useState([]);
  const navigate = useNavigate();

  // Fetch available buses from backend
  useEffect(() => {
    const fetchBuses = async () => {
      try {
        const buses = await getBuses();
        // Handle different response formats
        let busList = [];
        if (Array.isArray(buses)) {
          busList = buses;
        } else if (buses && typeof buses === 'object') {
          busList = buses.buses || buses.data || buses.results || Object.values(buses).find(Array.isArray) || [];
        }

        // Deduplicate bus list by bus_number
        const seen = new Set();
        const uniqueBusList = busList.filter(bus => {
          const busNo = bus.bus_number || bus.bus_no || bus.id || bus.bus_id;
          if (!busNo || seen.has(String(busNo))) return false;
          seen.add(String(busNo));
          return true;
        });

        logger.info("Processed unique buses", uniqueBusList);
        setAvailableBuses(uniqueBusList);
      } catch (err) {
        logger.error("Failed to fetch buses", err);
        // If API fails, allow any bus number (let backend handle validation)
        setAvailableBuses([]);
      }
    };
    fetchBuses();
  }, []);

  const handleSearch = async () => {
    const busNo = Number(searchInput);

    if (!busNo || isNaN(busNo)) {
      toast.error("Please enter a valid bus number");
      return;
    }

    // Get unique bus numbers for checking and display
    const uniqueBusNumbers = [...new Set(availableBuses.map(bus =>
      String(bus.bus_number || bus.bus_no || bus.id)
    ))].filter(Boolean);

    const busExists = uniqueBusNumbers.some(num => num === String(busNo));

    // If bus not in list but list has data, we still TRY to search 
    // in case the backend was recently updated but our list is stale.
    // We only alert if the search itself fails later.
    if (!busExists && availableBuses.length > 0) {
      logger.warn(
        `Bus ${busNo} not in available list: ${uniqueBusNumbers.join(", ")}. Trying search anyway...`
      );
    }

    setLoading(true);

    try {
      logger.info(`Fetching route for bus ${busNo}`);
      const stops = await getBusRouteStops(busNo);

      if (!stops.length) {
        logger.error("No stops data found for bus", busNo);
        toast.error(`No stops found for bus ${busNo}`);
        setLoading(false);
        return;
      }

      logger.info(`Found ${stops.length} stops for bus ${busNo}`);

      // Navigate to dashboard with route data
      navigate(`/dashboard?bus=${busNo}`, {
        state: {
          selectedBus: busNo,
          routeStops: stops
        }
      });

      toast.success(`Bus ${busNo} route loaded successfully!`);
      setSearchInput("");
      setLoading(false);
      setIsMenuOpen(false); // Close mobile menu on success
    } catch (err) {
      logger.error("Search error", err);
      const status = err.response?.status;
      const errorMsg = err.response?.data?.message ||
        err.response?.data?.detail ||
        err.message ||
        "Unknown error";

      let userMessage = `Failed to fetch route for bus ${busNo}`;

      if (status === 404) {
        userMessage = "Route not found for this bus";
      } else if (status === 400) {
        userMessage = "Invalid bus number";
      } else if (status === 500) {
        userMessage = "Server error. Please try again later";
      } else if (!status) {
        userMessage = "Network error. Is the backend running?";
      } else {
        userMessage = `Error: ${errorMsg}`;
      }

      toast.error(userMessage);
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !loading) {
      handleSearch();
    }
  };

  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Close menu when clicking a link
  const closeMenu = () => setIsMenuOpen(false);

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo" onClick={closeMenu}>
          <div className="navbar-icon-new">🚌</div>
          <span className="logo-text">
            <span className="logo-city">City</span>
            <span className="logo-bus">Bus</span>
            <span className="logo-live">LIVE</span>
            <div className="live-indicator-dot"></div>
          </span>
        </Link>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          className="mobile-menu-toggle"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          aria-controls="primary-navigation"
          aria-expanded={isMenuOpen}
          aria-label="Toggle navigation menu"
        >
          <span className={`bar ${isMenuOpen ? 'open' : ''}`}></span>
          <span className={`bar ${isMenuOpen ? 'open' : ''}`}></span>
          <span className={`bar ${isMenuOpen ? 'open' : ''}`}></span>
        </button>

        <ul id="primary-navigation" className={`nav-menu ${isMenuOpen ? 'active' : ''}`}>
          <li className="nav-item">
            <Link to="/dashboard" className="nav-link" onClick={closeMenu}>
              🗺️ Dashboard
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/routes" className="nav-link" onClick={closeMenu}>
              📋 Routes
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/schedules" className="nav-link" onClick={closeMenu}>
              ⏰ Schedule
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/plan" className="nav-link" onClick={closeMenu}>
              🚀 Plan Trip
            </Link>
          </li>
          <li className="nav-item">
            <Link to="/contact" className="nav-link" onClick={closeMenu}>
              💬 Feedback
            </Link>
          </li>
          {localStorage.getItem("accessToken") && (
            <li className="nav-item">
              <button className="nav-link logout-btn" onClick={() => {
                localStorage.clear();
                window.location.href = "/";
              }}>
                🚪 Logout
              </button>
            </li>
          )}


          {/* Search Item inside Menu for better Mobile Responsiveness */}
          <li className="nav-item search-item">
            <form
              className="search-container"
              onSubmit={(event) => {
                event.preventDefault();
                if (!loading) {
                  handleSearch();
                }
              }}
            >
              <input
                type="text"
                placeholder="Enter bus no"
                value={searchInput}
                onChange={(e) => {
                  setSearchInput(e.target.value);
                  // Quick fetch for suggestions could go here if we debounced it, 
                  // but standard datalist with pre-fetched availableBuses is safer/faster for "bus numbers".
                  // The user asked for "suggestions" when typing.
                  // Since we already have `availableBuses` fetched on mount, we can just use that!
                  // But the user also mentioned "stops" and "route no". 
                  // `availableBuses` only has bus numbers.
                }}
                list="bus-suggestions"
                onKeyDown={handleKeyDown}
                className="navbar-search"
                disabled={loading}
              />
              <datalist id="bus-suggestions">
                {availableBuses.map((bus) => (
                  <option key={bus.id || bus.bus_number} value={bus.bus_number || bus.bus_no} />
                ))}
              </datalist>
              <button
                type="submit"
                className="search-btn"
                disabled={loading}
              >
                {loading ? "⏳" : "🔍"}
              </button>
            </form>
          </li>
        </ul>
      </div>
    </nav>
  );
}

export default Navigation;
