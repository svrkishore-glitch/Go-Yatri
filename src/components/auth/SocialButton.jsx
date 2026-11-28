export default function SocialButton({ icon, label, onClick, variant = "outline" }) {
  const baseStyles =
    "w-full flex items-center justify-center gap-3 py-3.5 rounded-xl text-sm font-semibold transition-all duration-200 cursor-pointer";

  const variants = {
    outline:
      "bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 hover:border-gray-300 hover:shadow-sm",
    dark:
      "bg-gray-900 text-white hover:bg-gray-800 hover:shadow-md",
  };

  return (
    <button
      type="button"
      onClick={onClick}
      className={`${baseStyles} ${variants[variant]}`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}
