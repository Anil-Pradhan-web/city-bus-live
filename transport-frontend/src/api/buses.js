import api from "../config/api";

export const getBuses = async () => {
  const res = await api.get("/buses/");
  return res.data;   // 👈 ONLY JSON
};
