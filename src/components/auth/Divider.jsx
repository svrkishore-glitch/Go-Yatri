export default function Divider({ text = "OR" }) {
  return (
    <div className="flex items-center gap-4 my-6">
      <div className="flex-1 h-px bg-gray-200" />
      <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">
        {text}
      </span>
      <div className="flex-1 h-px bg-gray-200" />
    </div>
  );
}
