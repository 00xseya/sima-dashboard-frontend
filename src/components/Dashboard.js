import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "./Navbar";
import api from "../api";

function Dashboard() {
  const [username, setUsername] = useState("Operator");
  const [totalLots, setTotalLots] = useState(0);
  const [activeAlerts, setActiveAlerts] = useState(0);
  const [loadingMetrics, setLoadingMetrics] = useState(true);

  useEffect(() => {
    // Extract username from JWT token
    const token = localStorage.getItem("token");
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split(".")[1]));
        setUsername(payload.sub || "Operator");
      } catch (e) {
        console.error("Could not decode token", e);
      }
    }
  }, []);

  // Function to fetch both metrics
  const fetchMetrics = async () => {
    try {
      // Fetch audit logs to count fruit_qc actions
      const auditRes = await api.get("/api/audit");
      const qcActions = auditRes.data.filter(
        (entry) => entry.action === "fruit_qc",
      );
      setTotalLots(qcActions.length);

      // Fetch warehouse slots to count out-of-range temperatures
      const slotsRes = await api.get("/api/warehouse/slots");
      const slots = Object.values(slotsRes.data);
      const outOfRangeCount = slots.filter(
        (slot) =>
          slot.temperature !== null &&
          (slot.temperature < -20 || slot.temperature > -4),
      ).length;
      setActiveAlerts(outOfRangeCount);
    } catch (err) {
      console.error("Failed to fetch metrics", err);
    } finally {
      setLoadingMetrics(false);
    }
  };

  useEffect(() => {
    // Fetch immediately
    fetchMetrics();
    // Then set up polling every 5 seconds
    const interval = setInterval(fetchMetrics, 5000);
    // Cleanup on unmount
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-background text-on-background min-h-screen pt-16">
      <Navbar />

      <main className="max-w-[1440px] mx-auto px-margin-mobile md:px-margin-desktop py-lg md:py-xl">
        <header className="mb-xl">
          <h1 className="font-semibold text-lg md:text-lg text-on-surface mb-xs">
            Welcome back, {username}
          </h1>
          <p className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl">
            Facility operating parameters are nominal. Here is your operational
            overview for current shift.
          </p>
        </header>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-lg mb-xl">
          {/* Stat Card 1: Total Lots Processed */}
          <div className="bg-surface-container-lowest p-lg rounded-xl shadow-[0_4px_12px_rgba(0,0,0,0.05)] border border-surface-container flex items-center gap-lg">
            <div className="h-12 w-12 rounded-full bg-surface-container flex items-center justify-center shrink-0">
              <span
                className="material-symbols-outlined text-primary text-[28px]"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                inventory_2
              </span>
            </div>
            <div>
              <h2 className="font-label-md text-label-md text-secondary uppercase tracking-wider mb-xs">
                Total Lots Processed
              </h2>
              <div className="font-headline-lg text-headline-lg text-on-surface leading-none">
                {loadingMetrics ? "..." : totalLots}
              </div>
            </div>
          </div>

          {/* Stat Card 2: Active Alerts */}
          <div className="bg-surface-container-lowest p-lg rounded-xl shadow-[0_4px_12px_rgba(0,0,0,0.05)] border border-surface-container flex items-center gap-lg">
            <div className="h-12 w-12 rounded-full bg-surface-container-high flex items-center justify-center shrink-0">
              <span
                className="material-symbols-outlined text-secondary text-[28px]"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                notifications
              </span>
            </div>
            <div>
              <h2 className="font-label-md text-label-md text-secondary uppercase tracking-wider mb-xs">
                Active Alerts
              </h2>
              <div className="font-headline-lg text-headline-lg text-on-surface leading-none flex items-baseline gap-sm">
                {loadingMetrics ? "..." : activeAlerts}
                {!loadingMetrics && (
                  <span
                    className={`font-body-md text-body-md px-2 py-0.5 rounded-full ${
                      activeAlerts === 0
                        ? "bg-primary-fixed-dim/20 text-primary"
                        : "bg-error-container text-error"
                    }`}
                  >
                    {activeAlerts === 0 ? "All Clear" : "Needs Attention"}
                  </span>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Feature Grid – unchanged */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-lg">
          {/* Feature Card 1: AI Fruit QC */}
          <Link
            to="/fruit-qc"
            className="group relative bg-surface-container-lowest rounded-xl shadow-[0_4px_12px_rgba(0,0,0,0.05)] border border-surface-container overflow-hidden hover:shadow-[0_8px_24px_rgba(0,101,101,0.1)] transition-all duration-300 flex flex-col h-full min-h-[280px]"
          >
            {/* ... (same as before) ... */}
            <div className="absolute inset-0 bg-gradient-to-br from-primary-fixed/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <div className="absolute top-0 right-0 p-lg opacity-20 group-hover:opacity-10 transition-opacity duration-300">
              <span className="material-symbols-outlined text-[120px] text-primary">
                view_in_ar
              </span>
            </div>
            <div className="p-lg flex-grow flex flex-col relative z-10">
              <div className="h-10 w-10 rounded-lg bg-primary flex items-center justify-center mb-md shadow-sm">
                <span
                  className="material-symbols-outlined text-on-primary text-[20px]"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  center_focus_strong
                </span>
              </div>
              <h3 className="font-headline-md text-headline-md text-on-surface mb-sm">
                AI Fruit QC
              </h3>
              <p className="font-body-md text-body-md text-on-surface-variant flex-grow">
                Access real-time computer vision analysis for incoming fruit
                lots. Review quality grading, defect detection, and automated
                sorting parameters.
              </p>
              <div className="mt-lg flex items-center gap-xs font-label-md text-label-md text-primary uppercase group-hover:gap-sm transition-all duration-300">
                Launch System
                <span className="material-symbols-outlined text-[16px]">
                  arrow_forward
                </span>
              </div>
            </div>
          </Link>

          {/* Feature Card 2: Warehouse Mgmt */}
          <Link
            to="/warehouse"
            className="group relative bg-surface-container-lowest rounded-xl shadow-[0_4px_12px_rgba(0,0,0,0.05)] border border-surface-container overflow-hidden hover:shadow-[0_8px_24px_rgba(0,101,101,0.1)] transition-all duration-300 flex flex-col h-full min-h-[280px]"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-secondary-fixed/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <div className="absolute top-0 right-0 p-lg opacity-10 group-hover:opacity-5 transition-opacity duration-300">
              <span className="material-symbols-outlined text-[120px] text-secondary">
                warehouse
              </span>
            </div>
            <div className="p-lg flex-grow flex flex-col relative z-10">
              <div className="h-10 w-10 rounded-lg bg-surface-container-highest border border-outline-variant flex items-center justify-center mb-md">
                <span
                  className="material-symbols-outlined text-secondary text-[20px]"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  pallet
                </span>
              </div>
              <h3 className="font-headline-md text-headline-md text-on-surface mb-sm">
                Warehouse Management
              </h3>
              <p className="font-body-md text-body-md text-on-surface-variant flex-grow">
                Monitor bin locations, optimize storage density, and track
                internal logistics flow across all temperature-controlled zones.
              </p>
              <div className="mt-lg flex items-center gap-xs font-label-md text-label-md text-primary uppercase group-hover:gap-sm transition-all duration-300">
                View Inventory
                <span className="material-symbols-outlined text-[16px]">
                  arrow_forward
                </span>
              </div>
            </div>
          </Link>

          {/* Feature Card 3: Audit Log */}
          <Link
            to="/audit"
            className="group relative bg-surface-container-lowest rounded-xl shadow-[0_4px_12px_rgba(0,0,0,0.05)] border border-surface-container overflow-hidden hover:shadow-[0_8px_24px_rgba(0,101,101,0.1)] transition-all duration-300 flex flex-col h-full min-h-[280px]"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-on-primary-container/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <div className="absolute top-0 right-0 p-lg opacity-10 group-hover:opacity-5 transition-opacity duration-300">
              <span className="material-symbols-outlined text-[120px] text-primary">
                history
              </span>
            </div>
            <div className="p-lg flex-grow flex flex-col relative z-10">
              <div className="h-10 w-10 rounded-lg bg-surface-container-highest border border-outline-variant flex items-center justify-center mb-md">
                <span
                  className="material-symbols-outlined text-secondary text-[20px]"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  receipt_long
                </span>
              </div>
              <h3 className="font-headline-md text-headline-md text-on-surface mb-sm">
                Audit Log
              </h3>
              <p className="font-body-md text-body-md text-on-surface-variant flex-grow">
                View complete system audit trail – user actions, QC results,
                warehouse changes, and security events.
              </p>
              <div className="mt-lg flex items-center gap-xs font-label-md text-label-md text-primary uppercase group-hover:gap-sm transition-all duration-300">
                View Logs
                <span className="material-symbols-outlined text-[16px]">
                  arrow_forward
                </span>
              </div>
            </div>
          </Link>
        </section>
      </main>
    </div>
  );
}

export default Dashboard;
