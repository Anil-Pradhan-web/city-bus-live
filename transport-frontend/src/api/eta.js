import api from "../config/api";

export const getETA = async (busId) => {
  const res = await api.get(`/tracking/eta/${busId}/`);
  return res.data;   // 👈 ONLY JSON
};
