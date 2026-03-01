import { useState, useEffect } from "react";
import { planTrip, searchSuggestions } from "../api/routes";
import toast from "../utils/toast";
import LoadingSpinner from "../components/LoadingSpinner";
import { Link } from "react-router-dom";
import "./TripPlanner.css";

// Helper Component for Suggestions
const AutosuggestionList = ({ id, query, type }) => {
    const [suggestions, setSuggestions] = useState([]);

    useEffect(() => {
        if (query.length < 2) {
            setSuggestions([]);
            return;
        }

        const fetchSuggestions = async () => {
            try {
                const results = await searchSuggestions(query, type);
                setSuggestions(results);
            } catch (error) {
                console.error("Failed to fetch suggestions", error);
            }
        };

        const timeoutId = setTimeout(fetchSuggestions, 300); // Debounce
        return () => clearTimeout(timeoutId);
    }, [query, type]);

    return (
        <datalist id={id}>
            {suggestions.map((item, index) => (
                <option key={index} value={item.value}>
                    {item.label}
                </option>
            ))}
        </datalist>
    );
};


const TripPlanner = () => {
    const [fromStop, setFromStop] = useState("");
    const [toStop, setToStop] = useState("");
    const [routes, setRoutes] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searched, setSearched] = useState(false);

    const handleSearch = async (e) => {
        e.preventDefault();
        if (!fromStop.trim() || !toStop.trim()) {
            toast.error("Please enter both start and end locations");
            return;
        }

        setLoading(true);
        setSearched(false);
        setRoutes([]);

        try {
            const data = await planTrip(fromStop, toStop);
            if (data.results) {
                setRoutes(data.results);
            } else {
                setRoutes([]);
            }
        } catch (err) {
            toast.error("Failed to plan trip. Please try again.");
            console.error(err);
        } finally {
            setLoading(false);
            setSearched(true);
        }
    };

    return (
        <div className="planner-container">
            <div className="planner-header">
                <h1>🗺️ Trip Planner</h1>
                <p>Find the best bus route from Point A to Point B</p>
            </div>

            <div className="search-box">
                <form onSubmit={handleSearch} className="planner-form">
                    <div className="input-group">
                        <span className="icon">🟢</span>
                        <input
                            type="text"
                            placeholder="From (e.g. Master Canteen)"
                            value={fromStop}
                            onChange={(e) => {
                                setFromStop(e.target.value);
                                // could fetch dynamically here, but lets use a shared suggestion list for now or just rely on user knowledge + partial matching backend
                            }}
                            list="from-stops-list"
                        />
                        <AutosuggestionList id="from-stops-list" query={fromStop} type="stop" />
                    </div>
                    <div className="connector-line"></div>
                    <div className="input-group">
                        <span className="icon">🔴</span>
                        <input
                            type="text"
                            placeholder="To (e.g. Patia)"
                            value={toStop}
                            onChange={(e) => {
                                setToStop(e.target.value);
                            }}
                            list="to-stops-list"
                        />
                        <AutosuggestionList id="to-stops-list" query={toStop} type="stop" />
                    </div>
                    <button type="submit" className="plan-btn" disabled={loading}>
                        {loading ? "Calculating..." : "Find Route"}
                    </button>
                </form>
            </div>

            <div className="results-area">
                {loading && <LoadingSpinner message="Finding best routes..." />}

                {!loading && searched && routes.length === 0 && (
                    <div className="no-routes">
                        <h3>No routes found 😕</h3>
                        <p>We couldn't find any direct or transfer routes between these locations.</p>
                    </div>
                )}

                {routes.map((route, index) => (
                    <div key={index} className={`route-card ${route.type === 'Transfer' ? 'transfer-card' : ''}`}>

                        {/* HEADER */}
                        <div className="route-header">
                            {route.type === 'Direct' ? (
                                <>
                                    <span className="route-name">🚌 {route.route_name}</span>
                                    <div style={{ display: 'flex', gap: '8px' }}>
                                        {route.fare_estimate && <span className="fare-badge">₹{route.fare_estimate}</span>}
                                        <span className="stop-count badge-direct">{route.stops_count} Stops</span>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <span className="route-name">🔀 Transfer Route</span>
                                    <div style={{ display: 'flex', gap: '8px' }}>
                                        {route.fare_estimate && <span className="fare-badge">₹{route.fare_estimate}</span>}
                                        <span className="stop-count badge-transfer">{route.total_stops} Total Stops</span>
                                    </div>
                                </>
                            )}
                        </div>

                        {/* BODY */}
                        <div className="route-details">

                            {/* DIRECT ROUTE UI */}
                            {route.type === 'Direct' && (
                                <>
                                    <div className="detail-row">
                                        <span className="label">Board at:</span>
                                        <span className="value">{route.start_stop}</span>
                                    </div>
                                    <div className="detail-row">
                                        <span className="label">Get off at:</span>
                                        <span className="value">{route.end_stop}</span>
                                    </div>
                                    <div className="bus-list">
                                        <span className="label">Available Buses:</span>
                                        <div className="bus-chips">
                                            {route.bus_numbers.map((num, i) => (
                                                <Link key={`${num}-${i}`} to={`/dashboard?bus=${num}`} className="bus-chip">
                                                    {num}
                                                </Link>
                                            ))}
                                        </div>
                                    </div>
                                </>
                            )}

                            {/* TRANSFER ROUTE UI */}
                            {route.type === 'Transfer' && (
                                <div className="transfer-legs">
                                    {/* LEG 1 */}
                                    <div className="leg">
                                        <div className="leg-header">
                                            <span className="leg-badge">1</span>
                                            <span className="leg-route">{route.legs[0].route_name}</span>
                                        </div>
                                        <div className="leg-detail">
                                            <span>{route.legs[0].from}</span>
                                            <span className="arrow">➔</span>
                                            <span>{route.legs[0].to}</span>
                                        </div>
                                        <div className="bus-chips small">
                                            {route.legs[0].bus_numbers.map((num, i) => (
                                                <Link key={`${num}-${i}`} to={`/dashboard?bus=${num}`} className="bus-chip small">{num}</Link>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="transfer-point">
                                        <span>🔄 Transfer at <strong>{route.transfer_at}</strong></span>
                                    </div>

                                    {/* LEG 2 */}
                                    <div className="leg">
                                        <div className="leg-header">
                                            <span className="leg-badge">2</span>
                                            <span className="leg-route">{route.legs[1].route_name}</span>
                                        </div>
                                        <div className="leg-detail">
                                            <span>{route.legs[1].from}</span>
                                            <span className="arrow">➔</span>
                                            <span>{route.legs[1].to}</span>
                                        </div>
                                        <div className="bus-chips small">
                                            {route.legs[1].bus_numbers.map((num, i) => (
                                                <Link key={`${num}-${i}`} to={`/dashboard?bus=${num}`} className="bus-chip small">{num}</Link>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default TripPlanner;
