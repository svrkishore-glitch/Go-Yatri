import { AlertCircle } from "lucide-react";

export default function FormField({ label, error, children, required }) {
  return (
    <div className="flex flex-col space-y-1.5 w-full">
      <label className="text-xs font-bold text-gray-500 uppercase tracking-wide flex items-center justify-between">
        <span>{label} {required && <span className="text-red-500">*</span>}</span>
      </label>
      {children}
      {error && (
        <p className="text-xs font-semibold text-red-500 flex items-center gap-1 mt-1 animate-in fade-in slide-in-from-top-1">
          <AlertCircle size={12} /> {error}
        </p>
      )}
    </div>
  );
}
