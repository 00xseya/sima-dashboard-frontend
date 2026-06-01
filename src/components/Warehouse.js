import React, { useState, useEffect } from "react";
import Navbar from "./Navbar";
import api from "../api";
import { useSimulation } from "../contexts/SimulationContext";

function Warehouse() {
  const { isSimulating, startSimulation, stopSimulation } = useSimulation();
  const [slots, setSlots] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editOccupied, setEditOccupied] = useState(false);
  const [editTemperature, setEditTemperature] = useState("");

  // Fetch warehouse slots from backend
  const fetchSlots = async () => {
    try {
      const res = await api.get("/api/warehouse/slots");
      setSlots(res.data);
      setLoading(false);
    } catch (err) {
      setError("Failed to load warehouse data");
      setLoading(false);
      console.error(err);
    }
  };

  useEffect(() => {
    fetchSlots();
  }, []);

  // Find ALL out-of-range temperatures for alert banner
  const getAlertSlots = () => {
    const alerts = [];
    for (const [id, data] of Object.entries(slots)) {
      const temp = data.temperature;
      if (temp !== null && temp !== undefined && (temp < -20 || temp > -4)) {
        alerts.push({ id, temp });
      }
    }
    return alerts;
  };

  const alertSlots = getAlertSlots();

  // Helper to check if a specific slot is in alert
  const isSlotAlert = (slotId) => {
    return alertSlots.some((alert) => alert.id === slotId);
  };

  // Open modal for manual editing
  const openModal = (slotId) => {
    const slot = slots[slotId];
    setSelectedSlot(slotId);
    setEditOccupied(slot.occupied);
    setEditTemperature(
      slot.temperature !== null ? slot.temperature.toString() : "",
    );
    setModalOpen(true);
  };

  // Save changes from modal
  const handleSave = async () => {
    if (!selectedSlot) return;
    const tempNum = editTemperature === "" ? null : parseFloat(editTemperature);
    try {
      await api.post(`/api/warehouse/slot/${selectedSlot}`, null, {
        params: {
          occupied: editOccupied,
          temperature: tempNum,
        },
      });
      await fetchSlots();
      setModalOpen(false);
    } catch (err) {
      console.error("Update failed", err);
      setError("Could not update slot");
    }
  };

  const formatTemp = (temp) => {
    if (temp === null || temp === undefined) return "--";
    return `${temp}°C`;
  };

  const getCardClasses = (slotId, slot) => {
    const isAlert = isSlotAlert(slotId);
    let base =
      "relative border rounded-lg p-sm flex flex-col justify-between aspect-square transition-all duration-200 cursor-pointer hover:shadow-md hover:-translate-y-0.5";
    if (isAlert) {
      base +=
        " bg-error-container border-error shadow-[0_0_12px_rgba(186,26,26,0.15)] ring-1 ring-error";
    } else if (slot.occupied) {
      base +=
        " bg-primary/5 border-primary shadow-[0_4px_12px_rgba(0,101,101,0.05)]";
    } else {
      base += " bg-surface border-outline-variant opacity-80 hover:opacity-100";
    }
    return base;
  };

  const getIcon = (slotId, slot) => {
    if (isSlotAlert(slotId)) return "warning";
    if (slot.occupied) return "check_circle";
    return "close";
  };

  const getIconColor = (slotId, slot) => {
    if (isSlotAlert(slotId)) return "text-error";
    if (slot.occupied) return "text-primary";
    return "text-outline";
  };

  const getTempColor = (slotId, slot) => {
    if (isSlotAlert(slotId)) return "text-error font-bold";
    return "text-on-surface";
  };

  if (loading) {
    return (
      <div className="bg-background text-on-background min-h-screen pt-16">
        <Navbar />
        <div className="flex justify-center items-center h-64">
          Loading warehouse...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-background text-on-background min-h-screen pt-16">
        <Navbar />
        <div className="p-margin-desktop text-error">{error}</div>
      </div>
    );
  }

  const sortedSlotIds = Object.keys(slots).sort((a, b) => {
    const rowA = a[0],
      rowB = b[0];
    const numA = parseInt(a.slice(1)),
      numB = parseInt(b.slice(1));
    if (rowA === rowB) return numA - numB;
    return rowA.localeCompare(rowB);
  });

  return (
    <div className="bg-background text-on-background font-body-md text-body-md min-h-screen pt-16">
      <Navbar />
      <main className="max-w-[1200px] mx-auto px-margin-desktop py-xl flex flex-col gap-lg">
        <header className="flex flex-col gap-xs">
          <h1 className="font-headline-lg text-headline-lg text-on-surface">
            Warehouse Cold Chain Management
          </h1>
          <p className="font-body-md text-body-md text-secondary">
            Real-time telemetry and occupancy tracking for Cold Storage Unit A.
          </p>
        </header>

        {/* Auto‑Simulate Toggle Button */}
        <div className="flex justify-end">
          <button
            onClick={() =>
              isSimulating ? stopSimulation() : startSimulation()
            }
            className={`px-4 py-2 rounded font-semibold transition-colors ${
              isSimulating
                ? "bg-error text-on-error hover:bg-error/80"
                : "bg-primary text-on-primary hover:bg-primary/80"
            }`}
          >
            {isSimulating ? "Stop Simulation" : "Start Auto‑Simulation"}
          </button>
        </div>

        {/* Alert Banner – shows ALL out-of-range slots */}
        {alertSlots.length > 0 && (
          <div
            className="bg-error-container border border-error/20 rounded-lg p-md flex flex-col gap-2 shadow-sm"
            role="alert"
          >
            <div className="flex items-start gap-sm">
              <span
                className="material-symbols-outlined text-error mt-xs"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                warning
              </span>
              <div className="flex flex-col">
                <span className="font-headline-sm text-headline-sm text-on-error-container">
                  {alertSlots.length} Alert(s): Temperature out of range
                </span>
                <ul className="list-disc list-inside mt-1 text-on-error-container/80 text-sm">
                  {alertSlots.map((alert) => (
                    <li key={alert.id}>
                      Slot {alert.id}: {alert.temp}°C
                    </li>
                  ))}
                </ul>
                <span className="font-body-md text-body-md text-on-error-container/80 mt-2">
                  Immediate inspection required. Critical threshold breached.
                </span>
              </div>
            </div>
          </div>
        )}

        <div className="flex justify-between items-center flex-wrap gap-md">
          <div className="flex gap-md bg-surface-container rounded-lg p-xs border border-outline-variant">
            <div className="flex items-center gap-xs px-sm py-xs">
              <span className="material-symbols-outlined text-primary text-sm">
                check_circle
              </span>
              <span className="font-label-md text-label-md text-on-surface">
                Occupied
              </span>
            </div>
            <div className="flex items-center gap-xs px-sm py-xs">
              <span className="material-symbols-outlined text-outline text-sm">
                close
              </span>
              <span className="font-label-md text-label-md text-on-surface">
                Free
              </span>
            </div>
            <div className="flex items-center gap-xs px-sm py-xs bg-error-container/50 rounded-md">
              <span className="material-symbols-outlined text-error text-sm">
                thermostat
              </span>
              <span className="font-label-md text-label-md text-error">
                Warning
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-md">
          {sortedSlotIds.map((slotId) => {
            const slot = slots[slotId];
            return (
              <div
                key={slotId}
                className={getCardClasses(slotId, slot)}
                onClick={() => openModal(slotId)}
              >
                <div className="flex justify-between items-start w-full">
                  <span className="font-headline-md text-headline-md text-on-surface">
                    {slotId}
                  </span>
                  <span
                    className={`material-symbols-outlined ${getIconColor(slotId, slot)}`}
                    style={
                      slot.occupied && !isSlotAlert(slotId)
                        ? { fontVariationSettings: "'FILL' 1" }
                        : {}
                    }
                  >
                    {getIcon(slotId, slot)}
                  </span>
                </div>
                <div className="flex flex-col mt-auto">
                  <span className="font-label-md text-label-md text-secondary">
                    Temperature
                  </span>
                  <span
                    className={`font-headline-sm text-headline-sm ${getTempColor(slotId, slot)}`}
                  >
                    {formatTemp(slot.temperature)}
                  </span>
                </div>
                {isSlotAlert(slotId) && (
                  <div className="absolute inset-0 border-2 border-error rounded-lg animate-pulse pointer-events-none"></div>
                )}
              </div>
            );
          })}
        </div>
      </main>

      {modalOpen && selectedSlot && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-surface-container-lowest rounded-xl shadow-xl max-w-md w-full p-lg border border-outline-variant">
            <h2 className="font-headline-md text-headline-md text-on-surface mb-md">
              Edit Slot {selectedSlot}
            </h2>
            <div className="flex flex-col gap-md">
              <div className="flex items-center gap-sm">
                <span className="font-label-md text-label-md text-on-surface-variant w-24">
                  Occupied:
                </span>
                <button
                  onClick={() => setEditOccupied(!editOccupied)}
                  className={`px-md py-sm rounded border ${editOccupied ? "bg-primary text-on-primary" : "bg-surface text-on-surface"} transition-colors`}
                >
                  {editOccupied ? "Yes" : "No"}
                </button>
              </div>
              <div className="flex items-center gap-sm">
                <span className="font-label-md text-label-md text-on-surface-variant w-24">
                  Temperature (°C):
                </span>
                <input
                  type="number"
                  step="0.1"
                  value={editTemperature}
                  onChange={(e) => setEditTemperature(e.target.value)}
                  placeholder="e.g., -15"
                  className="w-32 px-sm py-sm border border-outline-variant rounded bg-surface text-on-surface"
                />
              </div>
              <div className="flex justify-end gap-sm mt-md">
                <button
                  onClick={() => setModalOpen(false)}
                  className="px-md py-sm border border-outline text-secondary rounded hover:bg-surface-container"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  className="px-md py-sm bg-primary text-on-primary rounded hover:bg-primary-container"
                >
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Warehouse;
