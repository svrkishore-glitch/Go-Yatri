export default function InputField({ type = "text", value, onChange, placeholder, disabled, icon: Icon, error }) {
  return (
    <div className="relative flex items-center w-full">
      {Icon && (
        <div className="absolute left-4 text-gray-400">
          <Icon size={18} />
        </div>
      )}
      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        className={`w-full text-sm font-medium text-gray-900 border rounded-xl py-3 focus:outline-none focus:ring-2 transition-all shadow-sm ${
          Icon ? "pl-11 pr-4" : "px-4"
        } ${
          disabled 
            ? "bg-gray-100 border-gray-200 text-gray-500 cursor-not-allowed" 
            : error
              ? "bg-red-50 border-red-300 focus:border-red-500 focus:ring-red-500/20"
              : "bg-gray-50/50 border-gray-200 focus:bg-white focus:border-primary focus:ring-primary/20 hover:border-gray-300"
        }`}
      />
    </div>
  );
}
