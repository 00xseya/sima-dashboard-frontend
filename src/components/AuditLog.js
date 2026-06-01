import React, { useState, useEffect } from "react";
import api from "../api";
import Navbar from "./Navbar";

function AuditLog() {
  const [logs, setLogs] = useState([]);
  const [filteredLogs, setFilteredLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Filter states
  const [dateRange, setDateRange] = useState({ start: "", end: "" });
  const [userFilter, setUserFilter] = useState("");
  const [actionFilter, setActionFilter] = useState("");

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Sorting
  const [sortField, setSortField] = useState("timestamp");
  const [sortDirection, setSortDirection] = useState("desc");

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    try {
      const res = await api.get("/api/audit");
      setLogs(res.data);
      setFilteredLogs(res.data);
      setLoading(false);
    } catch (err) {
      setError("Failed to load audit logs");
      setLoading(false);
      console.error(err);
    }
  };

  // Apply filters and sorting whenever dependencies change
  useEffect(() => {
    let result = [...logs];

    // Date range filter (simple string comparison, works with ISO format)
    if (dateRange.start) {
      result = result.filter((log) => log.timestamp >= dateRange.start);
    }
    if (dateRange.end) {
      result = result.filter((log) => log.timestamp <= dateRange.end);
    }

    // User filter
    if (userFilter) {
      result = result.filter((log) => log.user === userFilter);
    }

    // Action filter
    if (actionFilter) {
      result = result.filter((log) => log.action === actionFilter);
    }

    // Sorting
    result.sort((a, b) => {
      let aVal = a[sortField];
      let bVal = b[sortField];
      if (sortField === "timestamp") {
        aVal = new Date(aVal);
        bVal = new Date(bVal);
      }
      if (aVal < bVal) return sortDirection === "asc" ? -1 : 1;
      if (aVal > bVal) return sortDirection === "asc" ? 1 : -1;
      return 0;
    });

    setFilteredLogs(result);
    setCurrentPage(1);
  }, [
    logs,
    dateRange.start,
    dateRange.end,
    userFilter,
    actionFilter,
    sortField,
    sortDirection,
  ]);

  // Get unique users and actions for filter dropdowns
  const uniqueUsers = [...new Set(logs.map((log) => log.user))];
  const uniqueActions = [...new Set(logs.map((log) => log.action))];

  // Pagination
  const totalPages = Math.ceil(filteredLogs.length / itemsPerPage);
  const paginatedLogs = filteredLogs.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const clearFilters = () => {
    setDateRange({ start: "", end: "" });
    setUserFilter("");
    setActionFilter("");
  };

  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleString();
  };

  const getActionDisplay = (action) => {
    if (action === "fruit_qc") return "QC Scan";
    if (action.startsWith("warehouse_update_")) return "Warehouse Update";
    return action;
  };

  const getResultDisplay = (log) => {
    if (log.action === "fruit_qc") {
      const verdict = log.result?.verdict;
      const prob = log.result?.defect_probability;
      return (
        <span className="inline-flex items-center gap-xs px-xs py-1 rounded bg-[#e6f4ea] text-[#137333] font-label-md text-[10px]">
          <span className="material-symbols-outlined text-[14px]">
            check_circle
          </span>
          {verdict} {(prob * 100).toFixed(0)}%
        </span>
      );
    }
    if (log.action.startsWith("warehouse_update_")) {
      const oldTemp = log.result?.old?.temperature;
      const newTemp = log.result?.new?.temperature;
      const slot = log.action.replace("warehouse_update_", "");
      return (
        <span>
          Slot {slot}: {oldTemp}°C → {newTemp}°C
        </span>
      );
    }
    return JSON.stringify(log.result);
  };

  if (loading) {
    return (
      <div className="bg-background text-on-background min-h-screen flex justify-center items-center">
        Loading audit logs...
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-background text-on-background min-h-screen flex justify-center items-center text-error">
        {error}
      </div>
    );
  }

  return (
    <div className="bg-background text-on-background min-h-screen pt-16">
      <Navbar />
      <main className="flex-grow px-margin-mobile md:px-margin-desktop py-lg max-w-7xl mx-auto w-full flex flex-col gap-lg">
        {/* Header */}
        <header className="flex flex-col md:flex-row md:justify-between md:items-end gap-sm border-b border-outline-variant pb-sm">
          <div>
            <h1 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg text-on-surface">
              System Audit Log
            </h1>
            <p className="font-body-md text-body-md text-on-surface-variant mt-xs">
              Comprehensive tracking of system operations and user actions.
            </p>
          </div>
          <div className="flex gap-sm">
            <button
              onClick={() => alert("Export feature coming soon")}
              className="flex items-center gap-xs px-sm py-sm rounded border border-outline text-secondary hover:bg-surface-container-low transition-colors h-12"
            >
              <span className="material-symbols-outlined">download</span>
              <span className="font-label-md text-label-md">Export</span>
            </button>
          </div>
        </header>

        {/* Filters */}
        <section className="bg-surface-container-lowest rounded-xl shadow-[0_4px_12px_rgba(0,0,0,0.05)] border border-outline-variant p-md md:p-lg">
          <h2 className="font-headline-sm text-headline-sm text-on-surface mb-md">
            Filter Records
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-md">
            <div className="flex flex-col gap-xs">
              <label className="font-label-md text-label-md text-on-surface-variant">
                Date Range
              </label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-sm top-1/2 transform -translate-y-1/2 text-outline">
                  calendar_today
                </span>
                <input
                  type="date"
                  value={dateRange.start}
                  onChange={(e) =>
                    setDateRange({ ...dateRange, start: e.target.value })
                  }
                  className="w-full pl-xl pr-sm py-sm bg-surface-bright border border-outline-variant rounded focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none font-body-md text-body-md text-on-surface h-12 transition-all"
                  placeholder="Start date"
                />
              </div>
              <div className="relative mt-2">
                <span className="material-symbols-outlined absolute left-sm top-1/2 transform -translate-y-1/2 text-outline">
                  calendar_today
                </span>
                <input
                  type="date"
                  value={dateRange.end}
                  onChange={(e) =>
                    setDateRange({ ...dateRange, end: e.target.value })
                  }
                  className="w-full pl-xl pr-sm py-sm bg-surface-bright border border-outline-variant rounded focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none font-body-md text-body-md text-on-surface h-12 transition-all"
                  placeholder="End date"
                />
              </div>
            </div>

            <div className="flex flex-col gap-xs">
              <label className="font-label-md text-label-md text-on-surface-variant">
                User
              </label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-sm top-1/2 transform -translate-y-1/2 text-outline">
                  person
                </span>
                <select
                  value={userFilter}
                  onChange={(e) => setUserFilter(e.target.value)}
                  className="w-full pl-xl pr-sm py-sm bg-surface-bright border border-outline-variant rounded focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none font-body-md text-body-md text-on-surface appearance-none h-12 transition-all cursor-pointer"
                >
                  <option value="">All Users</option>
                  {uniqueUsers.map((user) => (
                    <option key={user} value={user}>
                      {user}
                    </option>
                  ))}
                </select>
                <span className="material-symbols-outlined absolute right-sm top-1/2 transform -translate-y-1/2 text-outline pointer-events-none">
                  expand_more
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-xs">
              <label className="font-label-md text-label-md text-on-surface-variant">
                Action Type
              </label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-sm top-1/2 transform -translate-y-1/2 text-outline">
                  category
                </span>
                <select
                  value={actionFilter}
                  onChange={(e) => setActionFilter(e.target.value)}
                  className="w-full pl-xl pr-sm py-sm bg-surface-bright border border-outline-variant rounded focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none font-body-md text-body-md text-on-surface appearance-none h-12 transition-all cursor-pointer"
                >
                  <option value="">All Actions</option>
                  {uniqueActions.map((action) => (
                    <option key={action} value={action}>
                      {getActionDisplay(action)}
                    </option>
                  ))}
                </select>
                <span className="material-symbols-outlined absolute right-sm top-1/2 transform -translate-y-1/2 text-outline pointer-events-none">
                  expand_more
                </span>
              </div>
            </div>
          </div>
          <div className="mt-md flex justify-end gap-sm">
            <button
              onClick={clearFilters}
              className="px-md py-sm font-label-md text-label-md text-secondary hover:text-on-surface transition-colors"
              type="button"
            >
              Clear Filters
            </button>
            <button
              onClick={() => {}} // Already reactive, but keep for UX
              className="px-md py-sm bg-primary text-on-primary rounded font-label-md text-label-md hover:bg-primary-container hover:text-on-primary-container transition-colors min-h-[48px]"
              type="button"
            >
              Apply Filters
            </button>
          </div>
        </section>

        {/* Data Table */}
        <section className="bg-surface-container-lowest rounded-xl shadow-[0_4px_12px_rgba(0,0,0,0.05)] border border-outline-variant overflow-hidden flex flex-col flex-grow">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-surface-container-low border-b border-outline-variant">
                <tr>
                  <th
                    className="py-sm px-md font-label-md text-label-md text-on-surface-variant cursor-pointer hover:bg-surface-container transition-colors group"
                    onClick={() => handleSort("timestamp")}
                  >
                    <div className="flex items-center gap-xs">
                      Timestamp
                      <span className="material-symbols-outlined text-[16px] opacity-0 group-hover:opacity-100 transition-opacity">
                        {sortField === "timestamp"
                          ? sortDirection === "asc"
                            ? "arrow_upward"
                            : "arrow_downward"
                          : "unfold_more"}
                      </span>
                    </div>
                  </th>
                  <th
                    className="py-sm px-md font-label-md text-label-md text-on-surface-variant cursor-pointer hover:bg-surface-container transition-colors group"
                    onClick={() => handleSort("user")}
                  >
                    <div className="flex items-center gap-xs">
                      User
                      <span className="material-symbols-outlined text-[16px] opacity-0 group-hover:opacity-100 transition-opacity">
                        {sortField === "user"
                          ? sortDirection === "asc"
                            ? "arrow_upward"
                            : "arrow_downward"
                          : "unfold_more"}
                      </span>
                    </div>
                  </th>
                  <th
                    className="py-sm px-md font-label-md text-label-md text-on-surface-variant cursor-pointer hover:bg-surface-container transition-colors group"
                    onClick={() => handleSort("action")}
                  >
                    <div className="flex items-center gap-xs">
                      Action
                      <span className="material-symbols-outlined text-[16px] opacity-0 group-hover:opacity-100 transition-opacity">
                        {sortField === "action"
                          ? sortDirection === "asc"
                            ? "arrow_upward"
                            : "arrow_downward"
                          : "unfold_more"}
                      </span>
                    </div>
                  </th>
                  <th className="py-sm px-md font-label-md text-label-md text-on-surface-variant">
                    Result / Details
                  </th>
                </tr>
              </thead>
              <tbody className="font-body-md text-body-md text-on-surface divide-y divide-outline-variant">
                {paginatedLogs.length === 0 ? (
                  <tr>
                    <td
                      colSpan="4"
                      className="py-sm px-md text-center text-secondary"
                    >
                      No logs found.
                    </td>
                  </tr>
                ) : (
                  paginatedLogs.map((log, idx) => (
                    <tr
                      key={idx}
                      className="hover:bg-primary-container hover:bg-opacity-10 transition-colors"
                    >
                      <td className="py-sm px-md font-mono text-sm text-secondary">
                        {formatTimestamp(log.timestamp)}
                      </td>
                      <td className="py-sm px-md">
                        <div className="flex items-center gap-xs">
                          <span className="material-symbols-outlined text-outline text-[18px]">
                            account_circle
                          </span>
                          {log.user}
                        </div>
                      </td>
                      <td className="py-sm px-md">
                        {getActionDisplay(log.action)}
                      </td>
                      <td className="py-sm px-md">{getResultDisplay(log)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {filteredLogs.length > 0 && (
            <div className="p-sm border-t border-outline-variant bg-surface-container-lowest flex items-center justify-between flex-wrap gap-sm">
              <span className="font-body-md text-body-md text-secondary">
                Showing {(currentPage - 1) * itemsPerPage + 1} to{" "}
                {Math.min(currentPage * itemsPerPage, filteredLogs.length)} of{" "}
                {filteredLogs.length} entries
              </span>
              <div className="flex gap-xs">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="p-xs rounded hover:bg-surface-container-low text-secondary transition-colors disabled:opacity-50"
                >
                  <span className="material-symbols-outlined">
                    chevron_left
                  </span>
                </button>
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNum;
                  if (totalPages <= 5) pageNum = i + 1;
                  else if (currentPage <= 3) pageNum = i + 1;
                  else if (currentPage >= totalPages - 2)
                    pageNum = totalPages - 4 + i;
                  else pageNum = currentPage - 2 + i;
                  if (pageNum < 1 || pageNum > totalPages) return null;
                  return (
                    <button
                      key={pageNum}
                      onClick={() => setCurrentPage(pageNum)}
                      className={`w-8 h-8 rounded font-label-md text-label-md flex items-center justify-center transition-colors ${
                        currentPage === pageNum
                          ? "bg-primary text-on-primary"
                          : "hover:bg-surface-container-low text-secondary"
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
                <button
                  onClick={() =>
                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                  }
                  disabled={currentPage === totalPages}
                  className="p-xs rounded hover:bg-surface-container-low text-secondary transition-colors disabled:opacity-50"
                >
                  <span className="material-symbols-outlined">
                    chevron_right
                  </span>
                </button>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default AuditLog;
