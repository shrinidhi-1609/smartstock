import { useState, useRef } from "react";
import { Upload, FileSpreadsheet, X, CheckCircle, AlertCircle, Loader } from "lucide-react";
import { getUserId } from "../utils/businessType";

export default function BulkUpload({ onClose, onSuccess }) {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const fileInputRef = useRef(null);

  const handleFileSelect = (e) => {
    const selected = e.target.files[0];
    if (!selected) return;

    const validTypes = [".csv", ".xlsx", ".xls"];
    const isValid = validTypes.some(ext => selected.name.toLowerCase().endsWith(ext));

    if (!isValid) {
      setError("Please select a CSV or Excel (.xlsx/.xls) file");
      return;
    }

    setFile(selected);
    setError("");
    setResult(null);
  };

  const handleUpload = async () => {
    if (!file) {
      setError("Please select a file first");
      return;
    }

    try {
      setUploading(true);
      setError("");

      const ownerId = getUserId();
      const formData = new FormData();
      formData.append("file", file);
      formData.append("ownerId", ownerId);

      const res = await fetch(`${process.env.REACT_APP_API_URL || 'http://localhost:8080'}/api/products/bulk-upload`, {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (res.ok) {
        setResult(data);
        if (data.successCount > 0 && onSuccess) {
          onSuccess();
        }
      } else {
        setError(data.message || "Upload failed");
      }
    } catch (err) {
      console.error("Bulk upload error:", err);
      setError("Server error. Make sure backend is running on port 8080.");
    } finally {
      setUploading(false);
    }
  };

  const resetUpload = () => {
    setFile(null);
    setResult(null);
    setError("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50" style={{ background: "rgba(0,0,0,0.4)" }}>
      <div className="bg-white rounded-2xl p-6 w-full max-w-lg mx-4 max-h-[36rem] overflow-y-auto"
        style={{ boxShadow: "0 25px 60px rgba(0,0,0,0.15)" }}>

        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: "linear-gradient(135deg, #3b82f6, #8b5cf6)" }}>
              <FileSpreadsheet size={20} className="text-white" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-800">Bulk Upload Products</h2>
              <p className="text-xs text-gray-500">Upload CSV or Excel file</p>
            </div>
          </div>
          <button onClick={onClose}>
            <X size={20} className="text-gray-400" />
          </button>
        </div>

        {/* Expected format info */}
        <div className="mb-4 p-3 rounded-xl" style={{ background: "#eff6ff", border: "1px solid #bfdbfe" }}>
          <p className="text-xs font-semibold text-blue-700 mb-1">Expected column order (first row = header):</p>
          <p className="text-xs text-blue-600 leading-relaxed">
            productName, description, price, currentStock, reorderLevel, businessType, categoryName, supplierName, branchName
          </p>
          <p className="text-xs text-blue-500 mt-1">
            categoryName must match an existing category exactly (case-insensitive).
          </p>
        </div>

        {/* File picker */}
        {!result && (
          <>
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors hover:bg-gray-50"
              style={{ borderColor: file ? "#3b82f6" : "#e5e7eb" }}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,.xlsx,.xls"
                onChange={handleFileSelect}
                style={{ display: "none" }}
              />
              {file ? (
                <>
                  <FileSpreadsheet size={32} className="mx-auto mb-2 text-blue-500" />
                  <p className="text-sm font-semibold text-gray-700">{file.name}</p>
                  <p className="text-xs text-gray-400 mt-1">{(file.size / 1024).toFixed(1)} KB — click to change</p>
                </>
              ) : (
                <>
                  <Upload size={32} className="mx-auto mb-2 text-gray-400" />
                  <p className="text-sm font-semibold text-gray-600">Click to select a file</p>
                  <p className="text-xs text-gray-400 mt-1">.csv, .xlsx, or .xls</p>
                </>
              )}
            </div>

            {error && (
              <div className="mt-4 p-3 rounded-xl flex items-start gap-2" style={{ background: "#fef2f2", border: "1px solid #fecaca" }}>
                <AlertCircle size={16} className="text-red-500 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            <div className="flex gap-3 mt-6">
              <button onClick={onClose}
                className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 transition-colors">
                Cancel
              </button>
              <button onClick={handleUpload} disabled={uploading || !file}
                className="flex-1 px-4 py-2.5 rounded-xl text-white text-sm font-semibold transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                style={{ background: "linear-gradient(135deg, #3b82f6, #8b5cf6)" }}>
                {uploading ? (
                  <>
                    <Loader size={16} className="animate-spin" /> Uploading...
                  </>
                ) : (
                  "Upload"
                )}
              </button>
            </div>
          </>
        )}

        {/* Result report */}
        {result && (
          <>
            <div className="grid grid-cols-3 gap-3 mb-4">
              <div className="text-center p-3 rounded-xl" style={{ background: "#f8fafc" }}>
                <p className="text-xl font-bold text-gray-700">{result.totalRows}</p>
                <p className="text-xs text-gray-500">Total Rows</p>
              </div>
              <div className="text-center p-3 rounded-xl" style={{ background: "#f0fdf4" }}>
                <p className="text-xl font-bold text-green-600">{result.successCount}</p>
                <p className="text-xs text-gray-500">Added</p>
              </div>
              <div className="text-center p-3 rounded-xl" style={{ background: "#fef2f2" }}>
                <p className="text-xl font-bold text-red-500">{result.failedCount}</p>
                <p className="text-xs text-gray-500">Failed</p>
              </div>
            </div>

            {result.successCount > 0 && (
              <div className="flex items-center gap-2 mb-4 p-3 rounded-xl" style={{ background: "#f0fdf4" }}>
                <CheckCircle size={16} className="text-green-600 flex-shrink-0" />
                <p className="text-sm text-green-700">{result.successCount} products added successfully!</p>
              </div>
            )}

            {result.errors && result.errors.length > 0 && (
              <div className="mb-4">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                  Errors ({result.errors.length})
                </p>
                <div className="max-h-48 overflow-y-auto rounded-xl border border-gray-100">
                  {result.errors.map((err, idx) => (
                    <div key={idx} className="px-3 py-2 text-xs border-b border-gray-50 last:border-0 flex gap-2">
                      <span className="font-semibold text-gray-500">Row {err.row}:</span>
                      <span className="text-red-500">{err.reason}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex gap-3">
              <button onClick={resetUpload}
                className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 transition-colors">
                Upload Another
              </button>
              <button onClick={onClose}
                className="flex-1 px-4 py-2.5 rounded-xl text-white text-sm font-semibold"
                style={{ background: "linear-gradient(135deg, #3b82f6, #8b5cf6)" }}>
                Done
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}