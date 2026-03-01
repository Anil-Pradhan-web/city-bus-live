import { useState, useEffect } from "react";
import "./Schedules.css";
import { getBuses } from "../api/buses";
import { getBusSchedule } from "../api/schedules";

function SchedulesPage() {
  const [selectedBus, setSelectedBus] = useState(null);
  const [availableBuses, setAvailableBuses] = useState([]);
  const [schedules, setSchedules] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadingSchedule, setLoadingSchedule] = useState(false);

  // Fetch unique buses on mount
  useEffect(() => {
    const fetchBuses = async () => {
      try {
        const buses = await getBuses();
        const busList = Array.isArray(buses) ? buses : (buses.buses || buses.data || []);

        // Deduplicate bus list by bus_number
        const seen = new Set();
        const uniqueBusList = busList.filter(bus => {
          const busNo = bus.bus_number || bus.bus_no || bus.id || bus.bus_id;
          if (!busNo || seen.has(String(busNo))) return false;
          seen.add(String(busNo));
          return true;
        });

        if (uniqueBusList.length > 0) {
          setAvailableBuses(uniqueBusList);
          const firstBusNo = uniqueBusList[0].bus_number || uniqueBusList[0].bus_no || uniqueBusList[0].id;
          setSelectedBus(String(firstBusNo));
        } else {
          // Safety fallback if no buses from API
          const busNumbers = ["100", "300", "301"];
          setAvailableBuses(busNumbers.map(id => ({ id, bus_no: id })));
          setSelectedBus("100");
        }
      } catch (err) {
        console.error("Failed to fetch buses:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchBuses();
  }, []);

  // Fetch schedule whenever selectedBus changes
  useEffect(() => {
    if (!selectedBus) return;

    const fetchScheduleData = async () => {
      // Don't refetch if we already have it
      if (schedules[selectedBus]) return;

      setLoadingSchedule(true);
      try {
        console.log(`⏰ Fetching schedule for Bus ${selectedBus}...`);
        const data = await getBusSchedule(selectedBus);

        // Handle different response formats (direct array or {schedule: [...]})
        const scheduleList = Array.isArray(data) ? data : (data.schedule || data.data || []);

        setSchedules(prev => ({
          ...prev,
          [selectedBus]: scheduleList
        }));
      } catch (err) {
        console.error(`❌ Failed to fetch schedule for bus ${selectedBus}:`, err);
        // Fill with empty array so we don't keep trying or show error state if preferred
        setSchedules(prev => ({
          ...prev,
          [selectedBus]: []
        }));
      } finally {
        setLoadingSchedule(false);
      }
    };

    fetchScheduleData();
  }, [selectedBus]);

  return (
    <div className="schedules-page">
      <div className="schedules-container">
        <div className="page-header">
          <h1>⏰ Bus Schedules</h1>
          <p>Check bus timings and schedules</p>
        </div>

        <div className="schedules-content">
          <div className="bus-selector">
            <h3>Select Bus</h3>
            <div className="bus-buttons">
              {availableBuses.map((bus) => {
                const busNo = bus.bus_number || bus.bus_no || bus.id;
                return (
                  <button
                    key={busNo}
                    className={`bus-btn ${selectedBus === busNo ? "active" : ""}`}
                    onClick={() => setSelectedBus(busNo)}
                  >
                    Bus {busNo}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="schedule-table">
            <h3>Schedule for Bus {selectedBus}</h3>
            {loading || loadingSchedule ? (
              <div className="loading">Loading schedule...</div>
            ) : schedules[selectedBus] && schedules[selectedBus].length > 0 ? (
              <div className="timeline">
                {schedules[selectedBus].map((item, index) => (
                  <div key={index} className="timeline-item">
                    <div className="timeline-marker">
                      <span className={`marker ${item.type.toLowerCase()}`}></span>
                    </div>
                    <div className="timeline-content">
                      <div className="time-badge">{item.time}</div>
                      <div className="stop-info">
                        <p className="stop-name">{item.stop}</p>
                        <p className="stop-type">{item.type}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="no-schedule">
                <p>No schedule available for this bus.</p>
                <p className="hint">Schedule data will be loaded from backend when available.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default SchedulesPage;
