import React, { useState, useRef, useEffect } from "react";
import Navbar from "./Navbar";
import api from "../api";
import * as XLSX from "xlsx"; // for Excel export

function FruitQC() {
  const [selectedFiles, setSelectedFiles] = useState([]);
  // eslint-disable-next-line no-unused-vars
  const [previews, setPreviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [batchResults, setBatchResults] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [error, setError] = useState("");
  const [history, setHistory] = useState([]);
  const fileInputRef = useRef(null);
  const [batches, setBatches] = useState([]);

  // Fetch recent QC history from audit log
  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await api.get("/api/audit");
        const qcActions = res.data
          .filter((entry) => entry.action === "fruit_qc")
          .slice(-5)
          .reverse();
        setHistory(qcActions);
      } catch (err) {
        console.error("Failed to fetch history", err);
      }
    };
    fetchHistory();
  }, []);

  // Fetch existing batches on load
  useEffect(() => {
    const fetchBatches = async () => {
      try {
        const res = await api.get("/api/batches");
        setBatches(res.data);
      } catch (err) {
        console.error("Failed to fetch batches", err);
      }
    };
    fetchBatches();
  }, []);

  const handleFileSelect = (files) => {
    if (!files || files.length === 0) return;
    const fileArray = Array.from(files);
    setSelectedFiles(fileArray);
    const previewUrls = fileArray.map((file) => URL.createObjectURL(file));
    setPreviews(previewUrls);
    setBatchResults([]);
    setError("");
    setCurrentIndex(0);
  };

  const analyzeAll = async () => {
    if (selectedFiles.length === 0) {
      setError("Please select at least one image");
      return;
    }
    setLoading(true);
    setError("");
    const results = [];
    for (let i = 0; i < selectedFiles.length; i++) {
      setCurrentIndex(i + 1);
      const file = selectedFiles[i];
      const formData = new FormData();
      formData.append("file", file);
      try {
        const response = await api.post("/api/qc/fruit", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        const result = {
          filename: file.name,
          defect_probability: response.data.defect_probability,
          verdict: response.data.verdict,
          explanation:
            response.data.explanation ||
            (response.data.verdict === "PASS"
              ? "Acceptable quality"
              : "Defects detected"),
        };
        results.push(result);
      } catch (err) {
        console.error(`Error analyzing ${file.name}`, err);
        results.push({
          filename: file.name,
          defect_probability: null,
          verdict: "ERROR",
          explanation: "Analysis failed",
        });
      }
    }
    setBatchResults(results);

    // Save this batch to backend (batches table)
    try {
      await api.post("/api/save-batch", { results });
      // Refresh batch list
      const batchesRes = await api.get("/api/batches");
      setBatches(batchesRes.data);
    } catch (err) {
      console.error("Failed to save batch", err);
    }

    setLoading(false);
    // Refresh history after batch
    const res = await api.get("/api/audit");
    const qcActions = res.data
      .filter((entry) => entry.action === "fruit_qc")
      .slice(-5)
      .reverse();
    setHistory(qcActions);
  };

  // Export current batch results to Excel
  const exportToExcel = () => {
    if (batchResults.length === 0) {
      setError("No results to export");
      return;
    }
    const worksheet = XLSX.utils.json_to_sheet(
      batchResults.map((r) => ({
        Filename: r.filename,
        "Defect Probability (%)": r.defect_probability
          ? (r.defect_probability * 100).toFixed(1)
          : "N/A",
        Verdict: r.verdict,
        Explanation: r.explanation,
      })),
    );
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "QC Results");
    XLSX.writeFile(
      workbook,
      `qc_results_${new Date().toISOString().slice(0, 19)}.xlsx`,
    );
  };

  // Export a previously saved batch
  const exportBatchToExcel = (batch) => {
    const worksheet = XLSX.utils.json_to_sheet(
      batch.results.map((r) => ({
        Filename: r.filename,
        "Defect Probability (%)": r.defect_probability
          ? (r.defect_probability * 100).toFixed(1)
          : "N/A",
        Verdict: r.verdict,
        Explanation: r.explanation,
      })),
    );
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, `Batch_${batch.id}`);
    XLSX.writeFile(
      workbook,
      `batch_${batch.id}_${new Date(batch.timestamp).toISOString().slice(0, 19)}.xlsx`,
    );
  };

  const clearBatch = () => {
    setSelectedFiles([]);
    setPreviews([]);
    setBatchResults([]);
    setCurrentIndex(0);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const getVerdictStyle = (verdict) => {
    if (verdict === "PASS")
      return "bg-[#e8f5e9] text-[#1b5e20] border border-[#c8e6c9]";
    if (verdict === "REJECT")
      return "bg-[#ffebee] text-[#b71c1c] border border-[#ffcdd2]";
    return "bg-gray-100 text-gray-600 border border-gray-300";
  };

  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins} min ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24)
      return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="bg-background text-on-background min-h-screen font-body-md flex flex-col">
      <Navbar />
      <main className="flex-grow p-margin-mobile md:p-margin-desktop w-full max-w-7xl mx-auto pt-24 flex flex-col gap-lg">
        <header className="mb-sm">
          <h1 className="font-headline-lg text-headline-lg text-on-background mb-xs">
            AI Fruit Raw Material QC
          </h1>
          <p className="font-body-md text-body-md text-on-surface-variant">
            Upload multiple fruit images for automated defect analysis. Results
            can be exported to Excel.
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-lg">
          {/* Left Column: Upload & Batch */}
          <div className="lg:col-span-2 flex flex-col gap-lg">
            {/* Upload Area */}
            <div
              className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-lg flex flex-col items-center justify-center text-center hover:border-primary transition-colors cursor-pointer"
              onClick={() => fileInputRef.current?.click()}
              style={{ minHeight: "200px" }}
            >
              <span className="material-symbols-outlined text-[48px] text-primary mb-md">
                cloud_upload
              </span>
              <h3 className="font-headline-sm text-headline-sm text-on-surface mb-xs">
                Drag & drop or select multiple images
              </h3>
              <p className="font-body-md text-body-md text-on-surface-variant mb-lg">
                JPG, PNG – up to 20 files at once
              </p>
              <button
                type="button"
                className="bg-primary text-on-primary font-label-md px-lg h-[48px] rounded flex items-center justify-center hover:bg-surface-tint transition-colors shadow-sm"
              >
                <span className="material-symbols-outlined mr-xs">image</span>
                Pick Files
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(e) => handleFileSelect(e.target.files)}
              />
            </div>

            {selectedFiles.length > 0 &&
              !loading &&
              batchResults.length === 0 && (
                <div className="flex gap-4 justify-center">
                  <button
                    onClick={analyzeAll}
                    className="bg-primary text-on-primary font-label-md px-6 py-2 rounded hover:bg-primary/80 transition-colors"
                  >
                    Analyze All ({selectedFiles.length} images)
                  </button>
                  <button
                    onClick={clearBatch}
                    className="border border-outline text-secondary font-label-md px-6 py-2 rounded hover:bg-surface-container transition-colors"
                  >
                    Clear
                  </button>
                </div>
              )}

            {loading && (
              <div className="bg-surface-container-lowest rounded-xl border p-lg text-center">
                <span className="material-symbols-outlined animate-spin text-primary text-3xl">
                  progress_activity
                </span>
                <p className="mt-2">
                  Analyzing image {currentIndex} of {selectedFiles.length}...
                </p>
              </div>
            )}

            {batchResults.length > 0 && (
              <div className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm overflow-hidden">
                <div className="p-lg border-b border-surface-container flex justify-between items-center flex-wrap gap-2">
                  <h2 className="font-headline-md text-headline-md text-on-surface">
                    Batch Results
                  </h2>
                  <button
                    onClick={exportToExcel}
                    className="bg-green-600 text-white font-label-md px-4 py-1 rounded flex items-center gap-1 hover:bg-green-700 transition-colors"
                  >
                    <span className="material-symbols-outlined text-sm">
                      table_view
                    </span>
                    Export to Excel
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-surface-container-low border-b">
                      <tr>
                        <th className="py-2 px-3">Filename</th>
                        <th className="py-2 px-3">Defect %</th>
                        <th className="py-2 px-3">Verdict</th>
                        <th className="py-2 px-3">Explanation</th>
                      </tr>
                    </thead>
                    <tbody>
                      {batchResults.map((res, idx) => (
                        <tr
                          key={idx}
                          className="border-b hover:bg-surface-container/50"
                        >
                          <td className="py-2 px-3 text-sm break-all">
                            {res.filename}
                          </td>
                          <td className="py-2 px-3">
                            {res.defect_probability !== null
                              ? `${(res.defect_probability * 100).toFixed(1)}%`
                              : "N/A"}
                          </td>
                          <td className="py-2 px-3">
                            <span
                              className={`inline-block px-2 py-0.5 rounded-full text-xs font-bold ${getVerdictStyle(res.verdict)}`}
                            >
                              {res.verdict}
                            </span>
                          </td>
                          <td className="py-2 px-3 text-sm">
                            {res.explanation}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="p-3 text-right border-t">
                  <button
                    onClick={clearBatch}
                    className="text-primary text-sm hover:underline"
                  >
                    Clear batch
                  </button>
                </div>
              </div>
            )}

            {error && <div className="text-error text-center">{error}</div>}
          </div>

          {/* Right Column: History + Batches */}
          <div className="lg:col-span-1 flex flex-col gap-6">
            {/* Recent QC History */}
            <div className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm">
              <div className="p-md border-b border-surface-container flex justify-between items-center bg-surface-bright rounded-t-xl">
                <h3 className="font-headline-sm text-headline-sm text-on-surface flex items-center">
                  <span className="material-symbols-outlined mr-sm text-secondary">
                    history
                  </span>
                  Recent QC History
                </h3>
              </div>
              <div className="flex-grow overflow-y-auto max-h-96">
                {history.length === 0 ? (
                  <div className="p-md text-center text-on-surface-variant">
                    No QC history yet.
                  </div>
                ) : (
                  <ul className="flex flex-col divide-y divide-surface-container">
                    {history.map((item, idx) => {
                      const defectScore = item.result?.defect_probability
                        ? (item.result.defect_probability * 100).toFixed(0)
                        : "?";
                      const verdict = item.result?.verdict || "UNKNOWN";
                      const thumbnail = item.thumbnail
                        ? `data:image/jpeg;base64,${item.thumbnail}`
                        : null;
                      return (
                        <li
                          key={idx}
                          className="p-md hover:bg-surface-container-lowest transition-colors flex gap-3 items-center"
                        >
                          {thumbnail && (
                            <img
                              src={thumbnail}
                              alt="thumbnail"
                              className="w-10 h-10 rounded object-cover"
                            />
                          )}
                          <div className="flex-1">
                            <div className="flex justify-between items-start mb-xs">
                              <span className="font-label-md text-on-surface">
                                Image #{idx}
                              </span>
                              <span className="text-xs text-on-surface-variant">
                                {formatTimestamp(item.timestamp)}
                              </span>
                            </div>
                            <div className="flex justify-between items-center">
                              <span className="text-sm text-secondary">
                                by {item.user}
                              </span>
                              <span
                                className={`text-[10px] px-2 py-0.5 rounded-full border font-bold ${getVerdictStyle(verdict)}`}
                              >
                                {verdict}{" "}
                                {defectScore !== "?" && `(${defectScore}%)`}
                              </span>
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </div>

            {/* Batch History */}
            <div className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm">
              <div className="p-md border-b border-surface-container">
                <h3 className="font-headline-sm text-headline-sm text-on-surface flex items-center">
                  <span className="material-symbols-outlined mr-sm text-secondary">
                    folder
                  </span>
                  Batch History
                </h3>
              </div>
              <div className="max-h-96 overflow-y-auto">
                {batches.length === 0 ? (
                  <div className="p-md text-center text-on-surface-variant">
                    No batches yet. Upload multiple images to save a batch.
                  </div>
                ) : (
                  <ul className="divide-y divide-surface-container">
                    {batches.map((batch) => (
                      <li
                        key={batch.id}
                        className="p-md hover:bg-surface-container-lowest"
                      >
                        <div className="flex justify-between items-center">
                          <div>
                            <span className="font-label-md text-on-surface">
                              Batch #{batch.id}
                            </span>
                            <span className="text-xs text-secondary ml-2">
                              {new Date(batch.timestamp).toLocaleString()}
                            </span>
                            <div className="text-xs text-on-surface-variant">
                              {batch.results.length} images
                            </div>
                          </div>
                          <button
                            onClick={() => exportBatchToExcel(batch)}
                            className="bg-green-600 text-white text-xs px-2 py-1 rounded hover:bg-green-700"
                          >
                            Export Excel
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default FruitQC;
