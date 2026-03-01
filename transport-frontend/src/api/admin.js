import api from "../config/api";

// ===== BUSES MANAGEMENT =====
export const createBus = async (busData) => {
  const res = await api.post("/buses/", busData);
  return res.data;
};

export const updateBus = async (busId, busData) => {
  try {
    // Try PUT first
    const res = await api.put(`/buses/${busId}/`, busData);
    return res.data;
  } catch (err) {
    // If PUT fails, try PATCH
    if (err.response?.status === 405) {
      const res = await api.patch(`/buses/${busId}/`, busData);
      return res.data;
    }
    throw err;
  }
};

export const deleteBus = async (busId) => {
  try {
    // Try DELETE method first
    const res = await api.delete(`/buses/${busId}/`);
    return res.data;
  } catch (err) {
    // If DELETE fails with 405, try POST with _method=DELETE (some backends use this)
    if (err.response?.status === 405) {
      try {
        const res = await api.post(`/buses/${busId}/delete/`, {});
        return res.data;
      } catch (postErr) {
        // If that also fails, throw original error with better message
        throw new Error(
          `DELETE method not allowed. Backend me DELETE method enable karein ya /buses/${busId}/delete/ endpoint add karein. ` +
          `Original error: ${err.response?.data?.message || err.message}`
        );
      }
    }
    throw err;
  }
};

// ===== STOPS MANAGEMENT =====
export const createStop = async (stopData) => {
  const res = await api.post("/stops/", stopData);
  return res.data;
};

export const updateStop = async (stopId, stopData) => {
  try {
    // Try PUT first
    const res = await api.put(`/stops/${stopId}/`, stopData);
    return res.data;
  } catch (err) {
    // If PUT fails, try PATCH
    if (err.response?.status === 405) {
      const res = await api.patch(`/stops/${stopId}/`, stopData);
      return res.data;
    }
    throw err;
  }
};

export const deleteStop = async (stopId) => {
  try {
    // Try DELETE method first
    const res = await api.delete(`/stops/${stopId}/`);
    return res.data;
  } catch (err) {
    // If DELETE fails with 405, try POST with delete endpoint
    if (err.response?.status === 405) {
      try {
        const res = await api.post(`/stops/${stopId}/delete/`, {});
        return res.data;
      } catch (postErr) {
        throw new Error(
          `DELETE method not allowed. Backend me DELETE method enable karein ya /stops/${stopId}/delete/ endpoint add karein. ` +
          `Original error: ${err.response?.data?.message || err.message}`
        );
      }
    }
    throw err;
  }
};

export const getStops = async () => {
  const res = await api.get("/stops/");
  return res.data;
};

// ===== ROUTES MANAGEMENT =====
export const createRoute = async (routeData) => {
  const res = await api.post("/routes/", routeData);
  return res.data;
};

export const updateRoute = async (routeId, routeData) => {
  try {
    // Try PUT first
    const res = await api.put(`/routes/${routeId}/`, routeData);
    return res.data;
  } catch (err) {
    // If PUT fails, try PATCH
    if (err.response?.status === 405) {
      const res = await api.patch(`/routes/${routeId}/`, routeData);
      return res.data;
    }
    throw err;
  }
};

export const deleteRoute = async (routeId) => {
  try {
    // Try DELETE method first
    const res = await api.delete(`/routes/${routeId}/`);
    return res.data;
  } catch (err) {
    // If DELETE fails with 405, try POST with delete endpoint
    if (err.response?.status === 405) {
      try {
        const res = await api.post(`/routes/${routeId}/delete/`, {});
        return res.data;
      } catch (postErr) {
        throw new Error(
          `DELETE method not allowed. Backend me DELETE method enable karein ya /routes/${routeId}/delete/ endpoint add karein. ` +
          `Original error: ${err.response?.data?.message || err.message}`
        );
      }
    }
    throw err;
  }
};

// ===== ADMIN AUTH (if needed) =====
export const adminLogin = async (credentials) => {
  const res = await api.post("/admin/login/", credentials);
  return res.data;
};


