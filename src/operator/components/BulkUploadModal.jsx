import { useState, useRef } from "react";
import { X, Upload, FileText, CheckCircle2, AlertCircle, Loader2, Download } from "lucide-react";
import toast from "react-hot-toast";

export default function BulkUploadModal({ 
  isOpen, 
  onClose, 
  onUpload, 
  type, // "buses" or "routes"
  templateData 
}) {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState(null);
  const fileInputRef = useRef(null);

  if (!isOpen) return null;

  const downloadTemplate = () => {
    const headers = templateData.headers.join(",");
    const example = templateData.example.join(",");
    const csvContent = "data:text/csv;charset=utf-8," + headers + "\n" + example;
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${type}_template.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile && selectedFile.type === "text/csv") {
      setFile(selectedFile);
      parsePreview(selectedFile);
    } else {
      toast.error("Please upload a valid CSV file");
    }
  };

  const parsePreview = (file) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target.result;
      const lines = text.split("\n").filter(line => line.trim());
      const rows = lines.slice(1, 4).map(line => line.split(",")); // Preview first 3 rows
      setPreview(rows);
    };
    reader.readAsText(file);
  };

  const handleSubmit = async () => {
    if (!file) return toast.error("No file selected");
    
    setLoading(true);
    const reader = new FileReader();
    reader.onload = async (e) => {
      try {
        const text = e.target.result;
        const lines = text.split("\n").filter(line => line.trim());
        const headers = lines[0].split(",").map(h => h.trim());
        
        const data = lines.slice(1).map(line => {
          const values = line.split(",").map(v => v.trim());
          const obj = {};
          headers.forEach((header, i) => {
            let value = values[i];
            // Basic data normalization
            if (header.toLowerCase().includes("seats") || 
                header.toLowerCase().includes("distance") ||
                header.toLowerCase().includes("rating") ||
                header.toLowerCase().includes("price")) {
              value = Number(value) || 0;
            }
            if (header.toLowerCase().includes("amenities") || header.toLowerCase().includes("stops")) {
              value = value ? value.split(";").map(v => v.trim()) : [];
            }
            obj[header] = value;
          });
          return obj;
        });

        await onUpload(data);
        toast.success(`Successfully uploaded ${data.length} ${type}`);
        onClose();
      } catch (err) {
        console.error(err);
        toast.error("Failed to process file. Check format.");
      } finally {
        setLoading(false);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-[110] flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="bg-white rounded-[2rem] w-full max-w-xl shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="px-8 py-6 border-b border-gray-100 flex items-center justify-between">
          <div>
            <h3 className="text-xl font-black text-gray-900">Bulk Upload {type.charAt(0).toUpperCase() + type.slice(1)}</h3>
            <p className="text-xs text-gray-500 font-medium">Upload a CSV file to add items in bulk</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-900 bg-gray-50 hover:bg-gray-100 p-2 rounded-full transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="p-8">
          {/* Instructions */}
          <div className="bg-blue-50 border border-blue-100 p-4 rounded-2xl mb-8 flex gap-4">
            <InfoIcon className="text-blue-600 shrink-0 mt-0.5" size={20} />
            <div>
              <p className="text-sm font-bold text-blue-900 mb-1">Upload Requirements</p>
              <ul className="text-xs text-blue-700 space-y-1 font-medium list-disc ml-4">
                <li>File must be in CSV format</li>
                <li>Ensure headers match the template exactly</li>
                <li>Separate multiple amenities or stops with a semicolon (;)</li>
              </ul>
            </div>
          </div>

          {/* Upload Area */}
          <div 
            onClick={() => fileInputRef.current.click()}
            className={`border-2 border-dashed rounded-[2rem] p-10 flex flex-col items-center justify-center cursor-pointer transition-all ${
              file ? "border-green-200 bg-green-50" : "border-gray-200 hover:border-primary/40 hover:bg-gray-50"
            }`}
          >
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept=".csv" 
              onChange={handleFileChange} 
            />
            {file ? (
              <>
                <CheckCircle2 className="text-green-500 mb-4" size={40} />
                <p className="text-sm font-bold text-gray-900">{file.name}</p>
                <p className="text-xs text-gray-500 mt-1">{(file.size / 1024).toFixed(1)} KB • Click to change</p>
              </>
            ) : (
              <>
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center text-gray-400 mb-4 group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                  <Upload size={32} />
                </div>
                <p className="text-sm font-bold text-gray-900">Click to upload or drag and drop</p>
                <p className="text-xs text-gray-500 mt-1">CSV files only (Max 5MB)</p>
              </>
            )}
          </div>

          {/* Template Download */}
          <button 
            onClick={downloadTemplate}
            className="w-full mt-6 py-3 border border-gray-100 rounded-xl flex items-center justify-center gap-2 text-xs font-bold text-gray-600 hover:bg-gray-50 transition-all"
          >
            <Download size={14} /> Download Sample Template
          </button>

          {/* Preview */}
          {preview && (
            <div className="mt-8 space-y-3">
              <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest px-1">File Preview (First 3 rows)</p>
              <div className="bg-gray-50 border border-gray-100 rounded-xl overflow-hidden">
                <table className="w-full text-left text-[10px] border-collapse">
                  <tbody>
                    {preview.map((row, i) => (
                      <tr key={i} className="border-b border-gray-100 last:border-0">
                        {row.map((cell, j) => (
                          <td key={j} className="px-3 py-2 text-gray-600 font-medium whitespace-nowrap">{cell}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="mt-10 flex gap-4">
            <button 
              onClick={onClose}
              className="flex-1 py-4 bg-gray-50 text-gray-600 font-bold rounded-2xl hover:bg-gray-100 transition-all"
            >
              Cancel
            </button>
            <button 
              onClick={handleSubmit}
              disabled={!file || loading}
              className="flex-1 py-4 bg-primary text-white font-black rounded-2xl hover:shadow-xl hover:shadow-primary/20 disabled:opacity-50 disabled:shadow-none transition-all flex items-center justify-center gap-2"
            >
              {loading ? <Loader2 className="animate-spin" size={20} /> : "Process & Save"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function InfoIcon({ size, className }) {
  return (
    <svg 
      className={className} 
      width={size} 
      height={size} 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="16" x2="12" y2="12" />
      <line x1="12" y1="8" x2="12.01" y2="8" />
    </svg>
  );
}
