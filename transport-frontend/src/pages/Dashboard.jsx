import { useState, useEffect } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import MapView from "../components/MapView";
import "./Dashboard.css";
import { getBusRouteStops } from "../api/tracking";
import toast from "../utils/toast";
import createLogger from "../utils/logger";

const logger = createLogger("Dashboard");

function Dashboard() {
  const [routeStops, setRouteStops] = useState([]);
  const [selectedBus, setSelectedBus] = useState(null);
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const busParam = searchParams.get("bus");

  // Handle bus selection from navbar search
  useEffect(() => {
    if (location.state?.selectedBus && location.state?.routeStops) {
      const busNo = location.state.selectedBus;
      const newRouteStops = location.state.routeStops;

      setSelectedBus(busNo);
      setRouteStops(newRouteStops);

      logger.info("Dashboard received bus", busNo);
      logger.info("Dashboard received stops", newRouteStops.length);
      return;
    }

    const parsedBusParam = Number(busParam);
    if (!parsedBusParam || Number.isNaN(parsedBusParam)) {
      return;
    }

    let isActive = true;

    const fetchStops = async () => {
      try {
        const stops = await getBusRouteStops(parsedBusParam);
        if (!stops.length) {
          toast.error(`No stops found for bus ${parsedBusParam}`);
          return;
        }
        if (isActive) {
          setSelectedBus(parsedBusParam);
          setRouteStops(stops);
        }
      } catch (error) {
        logger.error("Failed to load bus route", error);
        toast.error("Failed to load bus route. Please try again.");
      }
    };

    fetchStops();

    return () => {
      isActive = false;
    };
  }, [location.state, busParam]);

  return (
    <div className="dashboard">
      <MapView
        routeStops={routeStops}
        selectedBus={selectedBus}
      />
    </div>
  );
}

export default Dashboard;
