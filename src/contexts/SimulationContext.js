import React, {
  createContext,
  useState,
  useContext,
  useRef,
  useEffect,
} from "react";
import api from "../api";

const SimulationContext = createContext();

export const useSimulation = () => useContext(SimulationContext);

export const SimulationProvider = ({ children }) => {
  const [isSimulating, setIsSimulating] = useState(false);
  const intervalRef = useRef(null);

  const fetchSlots = async () => {
    try {
      const res = await api.get("/api/warehouse/slots");
      return res.data;
    } catch (err) {
      console.error("Failed to fetch slots for simulation", err);
      return null;
    }
  };

  const updateRandomSlot = async () => {
    // Always fetch fresh slots to avoid stale occupancy/temperature
    const slots = await fetchSlots();
    if (!slots) return;
    const slotIds = Object.keys(slots);
    if (slotIds.length === 0) return;
    const randomSlot = slotIds[Math.floor(Math.random() * slotIds.length)];
    // Random temperature between -25°C and 5°C
    const randomTemp = (Math.random() * 30 - 25).toFixed(1);
    const tempNum = parseFloat(randomTemp);
    try {
      await api.post(`/api/warehouse/slot/${randomSlot}`, null, {
        params: {
          occupied: slots[randomSlot].occupied, // fresh value
          temperature: tempNum,
        },
      });
    } catch (err) {
      console.error("Auto‑simulation update failed", err);
    }
  };

  const startSimulation = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    // Optional: fetch once to warm up, but not needed for correctness
    intervalRef.current = setInterval(() => {
      updateRandomSlot();
    }, 10000); // every 10 seconds
    setIsSimulating(true);
  };

  const stopSimulation = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setIsSimulating(false);
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  return (
    <SimulationContext.Provider
      value={{ isSimulating, startSimulation, stopSimulation }}
    >
      {children}
    </SimulationContext.Provider>
  );
};
