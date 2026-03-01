import api from "../config/api";

export const getBusSchedule = async (busNo) => {
    try {
        const res = await api.get(`/buses/${busNo}/schedule/`);
        return res.data;
    } catch (err) {
        console.error(`Error fetching schedule for bus ${busNo}:`, err);
        throw err;
    }
};
