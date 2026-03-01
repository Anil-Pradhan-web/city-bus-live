import api from "../config/api";

export const getBusRoute = async (busNo) => {
  const res = await api.get(`/routes/${busNo}/`);
  return res;
};

const normalizeStops = (data) => {
  if (!data) {
    return [];
  }

  if (Array.isArray(data)) {
    return data;
  }

  if (typeof data === "object") {
    const derivedStops = data.stops ||
      data.data?.stops ||
      data.route?.stops ||
      data.results ||
      Object.keys(data)
        .filter((key) => !Number.isNaN(Number(key)))
        .sort((a, b) => Number(a) - Number(b))
        .map((key) => data[key]) ||
      Object.values(data).find(Array.isArray) ||
      [];

    return Array.isArray(derivedStops) ? derivedStops : [];
  }

  return [];
};

export const getBusRouteStops = async (busNo) => {
  const res = await getBusRoute(busNo);
  return normalizeStops(res.data).map((stop) => {
    const lat = Number(stop.latitude || stop.lat || 0);
    const lng = Number(stop.longitude || stop.lng || 0);

    return {
      lat,
      lng,
      name: stop.stop_name || stop.name || stop.location_name || "UNKNOWN STOP",
    };
  }).filter((stop) => stop.lat !== 0 && stop.lng !== 0);
};

// POST request to move bus - Response: { bus_no, latitude, longitude, stop_name }
export const moveBus = (busNo) => api.post(`/tracking/move-bus/${busNo}/`, {});

// GET request to fetch current location - Response: { latitude, longitude }
export const getLocation = (busNo) => api.get(`/tracking/location/${busNo}/`);

export const getBusETA = (busNo) => api.get(`/tracking/eta/${busNo}/`);
