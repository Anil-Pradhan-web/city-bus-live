import api from "../config/api";

export const getStops = async () => {
  const res = await api.get("/stops/");
  return res.data;
};
